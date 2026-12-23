<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\DocumentReviewStatus;
use App\Enums\DocumentType;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReviewTechnicianDocumentRequest;
use App\Http\Requests\Admin\UpdateTechnicianStatusRequest;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Models\TechnicianVerification;
use App\Services\AuditLogger;
use App\Services\DocumentStorageService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminTechnicianController extends Controller
{
    public function __construct(private readonly DocumentStorageService $storageService) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('per_page', 15), 5), 100);
        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));
        $state = trim((string) $request->query('state', ''));

        $query = TechnicianProfile::query()
            ->with(['user:id,name,email,mobile,is_active,mobile_verified_at,created_at', 'documents:id,technician_profile_id,document_type,review_status'])
            ->latest('id');

        if ($status === 'PENDING_QUEUE') {
            $query->whereIn('verification_status', [
                VerificationStatus::PENDING->value,
                VerificationStatus::UNDER_REVIEW->value,
                VerificationStatus::MORE_INFO_REQUIRED->value,
            ]);
        } elseif ($status !== '') {
            $query->where('verification_status', $status);
        }

        if ($state !== '') {
            $query->where('state', $state);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('workshop_name', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%")
                    ->orWhere('state', 'like', "%{$search}%")
                    ->orWhere('pincode', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('mobile', 'like', "%{$search}%");
                    });
            });
        }

        $paginator = $query->paginate($perPage);

        $statusCounts = DB::table('technician_profiles')
            ->whereNull('deleted_at')
            ->select('verification_status', DB::raw('COUNT(*) as aggregate'))
            ->groupBy('verification_status')
            ->pluck('aggregate', 'verification_status');

        return response()->json([
            'success' => true,
            'message' => 'Technicians retrieved.',
            'data' => collect($paginator->items())->map(fn (TechnicianProfile $p) => [
                'id' => $p->id,
                'user_id' => $p->user_id,
                'name' => $p->user?->name,
                'email' => $p->user?->email,
                'mobile' => $p->user?->mobile,
                'mobile_verified' => $p->user?->mobile_verified_at !== null,
                'is_active' => $p->user?->is_active ?? false,
                'workshop_name' => $p->workshop_name,
                'city' => $p->city,
                'district' => $p->district,
                'state' => $p->state,
                'pincode' => $p->pincode,
                'years_of_experience' => $p->years_of_experience,
                'verification_status' => $p->verification_status->value,
                'documents_uploaded_count' => $p->documents->count(),
                'documents_required_count' => count(DocumentType::cases()),
                'documents_approved_count' => $p->documents->where('review_status', DocumentReviewStatus::APPROVED)->count(),
                'submitted_at' => $p->submitted_at?->toIso8601String(),
                'verified_at' => $p->verified_at?->toIso8601String(),
                'created_at' => $p->created_at?->toIso8601String(),
            ])->values(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
            'summary' => [
                'ALL' => array_sum(array_map('intval', $statusCounts->all())),
                'PENDING' => (int) ($statusCounts['PENDING'] ?? 0),
                'UNDER_REVIEW' => (int) ($statusCounts['UNDER_REVIEW'] ?? 0),
                'MORE_INFO_REQUIRED' => (int) ($statusCounts['MORE_INFO_REQUIRED'] ?? 0),
                'VERIFIED' => (int) ($statusCounts['VERIFIED'] ?? 0),
                'REJECTED' => (int) ($statusCounts['REJECTED'] ?? 0),
                'SUSPENDED' => (int) ($statusCounts['SUSPENDED'] ?? 0),
            ],
        ]);
    }

    public function pending(Request $request): JsonResponse
    {
        $request->merge(['status' => 'PENDING_QUEUE']);

        return $this->index($request);
    }

    public function show(TechnicianProfile $profile): JsonResponse
    {
        $profile->load([
            'user:id,name,email,mobile,is_active,mobile_verified_at,last_login_at,created_at',
            'verifier:id,name,email',
            'documents.reviewer:id,name',
            'verifications.actor:id,name,role',
        ]);

        $uploadedByType = $profile->documents->keyBy(fn (TechnicianDocument $doc) => $doc->document_type->value);

        $checklist = collect(DocumentType::cases())->map(function (DocumentType $type) use ($uploadedByType) {
            /** @var TechnicianDocument|null $doc */
            $doc = $uploadedByType->get($type->value);

            return [
                'document_type' => $type->value,
                'label' => $type->label(),
                'uploaded' => $doc !== null,
                'document' => $doc ? [
                    'id' => $doc->id,
                    'document_type' => $doc->document_type->value,
                    'label' => $doc->document_type->label(),
                    'original_name' => $doc->original_name,
                    'mime_type' => $doc->mime_type,
                    'file_size' => $doc->file_size,
                    'sha256_hash' => $doc->sha256_hash,
                    'capture_source' => $doc->capture_source,
                    'metadata' => $doc->metadata,
                    'review_status' => $doc->review_status->value,
                    'review_notes' => $doc->review_notes,
                    'reviewer_name' => $doc->reviewer?->name,
                    'reviewed_at' => $doc->reviewed_at?->toIso8601String(),
                    'created_at' => $doc->created_at?->toIso8601String(),
                ] : null,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Technician details retrieved.',
            'data' => [
                'id' => $profile->id,
                'user' => [
                    'id' => $profile->user->id,
                    'name' => $profile->user->name,
                    'email' => $profile->user->email,
                    'mobile' => $profile->user->mobile,
                    'mobile_verified_at' => $profile->user->mobile_verified_at?->toIso8601String(),
                    'is_active' => $profile->user->is_active,
                    'last_login_at' => $profile->user->last_login_at?->toIso8601String(),
                    'created_at' => $profile->user->created_at?->toIso8601String(),
                ],
                'workshop_name' => $profile->workshop_name,
                'workshop_address' => $profile->workshop_address,
                'city' => $profile->city,
                'district' => $profile->district,
                'state' => $profile->state,
                'pincode' => $profile->pincode,
                'years_of_experience' => $profile->years_of_experience,
                'business_details' => $profile->business_details,
                'gstin' => $profile->gstin,
                'verification_status' => $profile->verification_status->value,
                'allowed_next_statuses' => array_map(
                    fn (VerificationStatus $s) => $s->value,
                    $profile->verification_status->allowedAdminTransitions(),
                ),
                'rejection_reason' => $profile->rejection_reason,
                'admin_notes' => $profile->admin_notes,
                'submitted_at' => $profile->submitted_at?->toIso8601String(),
                'verified_at' => $profile->verified_at?->toIso8601String(),
                'verifier_name' => $profile->verifier?->name,
                'checklist' => $checklist,
                'history' => $profile->verifications->map(fn (TechnicianVerification $h) => [
                    'id' => $h->id,
                    'from_status' => $h->from_status,
                    'to_status' => $h->to_status,
                    'notes' => $h->notes,
                    'acted_by_name' => $h->actor?->name,
                    'acted_by_role' => $h->actor?->role?->value,
                    'created_at' => $h->created_at?->toIso8601String(),
                ])->values(),
            ],
        ]);
    }

    public function streamDocument(Request $request, TechnicianProfile $profile, TechnicianDocument $document): StreamedResponse
    {
        $this->authorize('viewDocument', $document);
        abort_unless($document->technician_profile_id === $profile->id, 404);

        return $this->storageService->streamDocument(
            $document,
            download: $request->boolean('download'),
        );
    }

    public function reviewDocument(
        ReviewTechnicianDocumentRequest $request,
        TechnicianProfile $profile,
        TechnicianDocument $document,
    ): JsonResponse {
        abort_unless($document->technician_profile_id === $profile->id, 404);

        $actor = $request->user();
        $newStatus = DocumentReviewStatus::from($request->validated('review_status'));
        $notes = $request->validated('review_notes');

        $document->forceFill([
            'review_status' => $newStatus,
            'review_notes' => $notes,
            'reviewed_by' => $actor->id,
            'reviewed_at' => now(),
        ])->save();

        AuditLogger::log(
            action: 'TECHNICIAN_DOCUMENT_REVIEWED',
            module: 'technicians',
            description: "Reviewed {$document->document_type->label()} for {$profile->workshop_name}: {$newStatus->value}.",
            actor: $actor,
            entityType: TechnicianDocument::class,
            entityId: $document->id,
            metadata: ['technician_profile_id' => $profile->id, 'review_status' => $newStatus->value],
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => "Document marked as {$newStatus->value}.",
            'data' => [
                'id' => $document->id,
                'review_status' => $document->review_status->value,
                'review_notes' => $document->review_notes,
                'reviewer_name' => $actor->name,
                'reviewed_at' => $document->reviewed_at?->toIso8601String(),
            ],
        ]);
    }

    public function updateStatus(UpdateTechnicianStatusRequest $request, TechnicianProfile $profile): JsonResponse
    {
        $actor = $request->user();
        $currentStatus = $profile->verification_status;
        $targetStatus = VerificationStatus::from($request->validated('status'));
        $reason = $request->validated('reason');
        $adminNotes = $request->validated('admin_notes');

        if (! $currentStatus->canAdminTransitionTo($targetStatus)) {
            return response()->json([
                'success' => false,
                'message' => "Invalid status transition from {$currentStatus->value} to {$targetStatus->value}.",
            ], 422);
        }

        if ($targetStatus === VerificationStatus::VERIFIED) {
            $uploadedCount = $profile->documents()->count();
            if ($uploadedCount < count(DocumentType::cases())) {
                return response()->json([
                    'success' => false,
                    'message' => 'All 5 mandatory documents must be uploaded before approving a technician.',
                ], 422);
            }
        }

        DB::transaction(function () use ($profile, $actor, $currentStatus, $targetStatus, $reason, $adminNotes, $request) {
            $updates = [
                'verification_status' => $targetStatus,
            ];

            if ($adminNotes !== null) {
                $updates['admin_notes'] = $adminNotes;
            }

            if ($targetStatus === VerificationStatus::VERIFIED) {
                $updates['verified_at'] = now();
                $updates['verified_by'] = $actor->id;
                $updates['rejection_reason'] = null;
            } elseif ($targetStatus->requiresReason()) {
                $updates['rejection_reason'] = $reason;
            }

            $profile->forceFill($updates)->save();

            TechnicianVerification::query()->create([
                'technician_profile_id' => $profile->id,
                'from_status' => $currentStatus->value,
                'to_status' => $targetStatus->value,
                'notes' => $reason ?: $adminNotes ?: "Status updated to {$targetStatus->value}.",
                'acted_by' => $actor->id,
            ]);

            $eventMeta = match ($targetStatus) {
                VerificationStatus::VERIFIED => ['action' => 'TECHNICIAN_APPROVED', 'event' => 'TECHNICIAN_APPROVED', 'title' => 'Account Verified', 'severity' => 'success', 'message' => 'Congratulations! Your workshop account has been verified. You can now submit spare parts requests.'],
                VerificationStatus::REJECTED => ['action' => 'TECHNICIAN_REJECTED', 'event' => 'TECHNICIAN_REJECTED', 'title' => 'Verification Rejected', 'severity' => 'danger', 'message' => "Your verification was rejected. Reason: {$reason}"],
                VerificationStatus::MORE_INFO_REQUIRED => ['action' => 'TECHNICIAN_MORE_INFO_REQUESTED', 'event' => 'MORE_INFO_REQUESTED', 'title' => 'More Information Required', 'severity' => 'warning', 'message' => "Please review and update your verification details: {$reason}"],
                VerificationStatus::SUSPENDED => ['action' => 'TECHNICIAN_SUSPENDED', 'event' => 'TECHNICIAN_SUSPENDED', 'title' => 'Account Suspended', 'severity' => 'danger', 'message' => "Your verified technician access has been suspended. Reason: {$reason}"],
                default => ['action' => 'TECHNICIAN_STATUS_UPDATED', 'event' => 'TECHNICIAN_STATUS_UPDATED', 'title' => 'Verification Status Updated', 'severity' => 'info', 'message' => "Your verification status is now {$targetStatus->value}."],
            };

            AuditLogger::log(
                action: $eventMeta['action'],
                module: 'technicians',
                description: "{$profile->workshop_name} transitioned from {$currentStatus->value} to {$targetStatus->value}.",
                actor: $actor,
                entityType: TechnicianProfile::class,
                entityId: $profile->id,
                metadata: [
                    'from_status' => $currentStatus->value,
                    'to_status' => $targetStatus->value,
                    'reason' => $reason,
                ],
                request: $request,
            );

            NotificationService::notifyUser(
                userId: $profile->user_id,
                eventType: $eventMeta['event'],
                title: $eventMeta['title'],
                message: $eventMeta['message'],
                severity: $eventMeta['severity'],
                actionUrl: '/technician/verification',
            );
        });

        return response()->json([
            'success' => true,
            'message' => "Technician status updated to {$targetStatus->value}.",
            'data' => [
                'id' => $profile->id,
                'verification_status' => $targetStatus->value,
                'rejection_reason' => $profile->fresh()->rejection_reason,
                'verified_at' => $profile->fresh()->verified_at?->toIso8601String(),
            ],
        ]);
    }
}
