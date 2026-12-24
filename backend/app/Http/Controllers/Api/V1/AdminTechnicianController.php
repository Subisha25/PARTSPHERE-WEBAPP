<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\DocumentReviewStatus;
use App\Enums\DocumentType;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReviewTechnicianDocumentRequest;
use App\Http\Requests\Admin\UpdateTechnicianStatusRequest;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Models\TechnicianVerification;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\DocumentStorageService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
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

    /**
     * Super Admin creates a verified Technician directly and sends a secure account activation link email.
     */
    public function store(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'mobile' => ['required', 'string', 'min:8', 'max:20', 'unique:users,mobile'],
            'workshop_name' => ['required', 'string', 'min:2', 'max:180'],
            'workshop_address' => ['required', 'string', 'min:5', 'max:1000'],
            'city' => ['required', 'string', 'min:2', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'state' => ['required', 'string', 'min:2', 'max:100'],
            'pincode' => ['required', 'string', 'regex:/^[1-9]\d{5}$/'],
            'years_of_experience' => ['nullable', 'integer', 'min:0', 'max:70'],
            'business_details' => ['nullable', 'string', 'max:2000'],
        ]);

        $plainToken = Str::random(64);
        $expiresAt = now()->addHours(72);

        $created = DB::transaction(function () use ($v, $plainToken, $expiresAt, $request) {
            // Random unusable password until technician activates via secure link
            $user = User::query()->create([
                'name' => trim($v['name']),
                'email' => strtolower(trim($v['email'])),
                'mobile' => trim($v['mobile']),
                'password' => Hash::make(Str::random(40)),
                'role' => UserRole::TECHNICIAN,
                'is_active' => true,
                'must_change_password' => false,
                'mobile_verification_status' => 'VERIFIED',
                'activation_token_hash' => hash('sha256', $plainToken),
                'activation_token_expires_at' => $expiresAt,
            ]);

            $profile = TechnicianProfile::query()->create([
                'user_id' => $user->id,
                'workshop_name' => trim($v['workshop_name']),
                'workshop_address' => trim($v['workshop_address']),
                'city' => trim($v['city']),
                'district' => trim($v['district'] ?? $v['city']),
                'state' => trim($v['state']),
                'pincode' => $v['pincode'],
                'years_of_experience' => (int) ($v['years_of_experience'] ?? 0),
                'business_details' => $v['business_details'] ?? null,
                'verification_status' => VerificationStatus::VERIFIED,
                'verified_at' => now(),
                'verified_by' => $request->user()->id,
            ]);

            TechnicianVerification::query()->create([
                'technician_profile_id' => $profile->id,
                'from_status' => null,
                'to_status' => VerificationStatus::VERIFIED->value,
                'notes' => 'Created and verified directly by Super Admin. Activation link emailed.',
                'acted_by' => $request->user()->id,
            ]);

            AuditLogger::log('TECHNICIAN_CREATED_BY_ADMIN', 'technicians', "Created verified technician {$user->name} ({$user->email}). Activation link emailed.", $request->user(), TechnicianProfile::class, $profile->id, null, $request);

            return ['user' => $user, 'profile' => $profile];
        });

        $frontendBase = rtrim((string) config('services.partsphere.frontend_url', 'http://localhost:5173'), '/');
        $activationUrl = "{$frontendBase}/activate-account?token={$plainToken}";
        $emailResult = NotificationService::sendBrandedEmailSafely(
            toEmail: $created['user']->email,
            recipientName: $created['user']->name,
            eventTitle: 'Activate Your PARTSPHERE Account',
            eventMessage: "Your workshop account ({$created['profile']->workshop_name}) has been created and approved by PARTSPHERE Super Admin. Click the secure button below to set your password and activate your account.",
            eventType: 'TECHNICIAN_APPROVED',
            severity: 'success',
            ctaUrl: $activationUrl,
            ctaLabel: 'Activate Account',
            details: [
                'Registered Email' => $created['user']->email,
                'Link Expires' => $expiresAt->format('d M Y, h:i A'),
            ],
        );

        return response()->json([
            'success' => true,
            'message' => 'Technician created and activation link email processed.',
            'data' => [
                'id' => $created['profile']->id,
                'email' => $created['user']->email,
                'email_status' => $emailResult['status'],
            ],
        ], 201);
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
                actionUrl: null,
                sendEmail: ! in_array($targetStatus, [VerificationStatus::VERIFIED, VerificationStatus::REJECTED], true),
            );
        });

        $emailStatus = null;
        $emailError = null;

        // Issue secure, time-limited (72h) account activation link on approval (NO dashboard button, NO auto-password!)
        if ($targetStatus === VerificationStatus::VERIFIED) {
            $user = $profile->user()->first();
            if ($user) {
                $plainToken = Str::random(64);
                $expiresAt = now()->addHours(72);
                $user->forceFill([
                    'activation_token_hash' => hash('sha256', $plainToken),
                    'activation_token_expires_at' => $expiresAt,
                ])->save();

                $frontendBase = rtrim((string) config('services.partsphere.frontend_url', 'http://localhost:5173'), '/');
                $activationUrl = "{$frontendBase}/activate-account?token={$plainToken}";
                $emailResult = NotificationService::sendBrandedEmailSafely(
                    toEmail: $user->email,
                    recipientName: $user->name,
                    eventTitle: 'Your Technician Account is Approved',
                    eventMessage: "Congratulations! Your PARTSPHERE Technician application ({$profile->workshop_name}) has been approved by Super Admin. Please click the button below to create your own password and activate your account. This secure activation link expires in 72 hours.",
                    eventType: 'TECHNICIAN_APPROVED',
                    severity: 'success',
                    ctaUrl: $activationUrl,
                    ctaLabel: 'Activate Your Account',
                    details: [
                        'Registered Email' => $user->email,
                        'Link Expires' => $expiresAt->format('d M Y, h:i A').' (72 hours)',
                    ],
                    exactSubject: 'Your PARTSPHERE Technician Account is Approved',
                );
                $emailStatus = $emailResult['status'];
                $emailError = $emailResult['error'];

                // Record honest delivery status on the latest approval notification row (no token logged!)
                \App\Models\AppNotification::query()
                    ->where('user_id', $user->id)
                    ->where('event_type', 'TECHNICIAN_APPROVED')
                    ->latest('id')
                    ->first()
                    ?->forceFill([
                        'email_delivery_status' => $emailStatus,
                        'email_sent_at' => in_array($emailStatus, ['SENT', 'LOGGED'], true) ? now() : null,
                        'email_error' => $emailError,
                    ])->save();
            }
        } elseif ($targetStatus === VerificationStatus::REJECTED) {
            $user = $profile->user()->first();
            if ($user) {
                $emailResult = NotificationService::sendBrandedEmailSafely(
                    toEmail: $user->email,
                    recipientName: $user->name,
                    eventTitle: 'Technician Application Not Approved',
                    eventMessage: "Thank you for applying to PARTSPHERE. Your technician registration ({$profile->workshop_name}) could not be approved at this time. Reason: {$reason}. You may review the issue and contact our team if you believe this was a mistake.",
                    eventType: 'TECHNICIAN_REJECTED',
                    severity: 'danger',
                    ctaUrl: null,
                    ctaLabel: null,
                    details: [
                        'Workshop' => $profile->workshop_name,
                        'Status' => 'Rejected',
                        'Reason' => (string) $reason,
                    ],
                    exactSubject: 'PARTSPHERE – Technician Application Update',
                );
                $emailStatus = $emailResult['status'];
                $emailError = $emailResult['error'];

                \App\Models\AppNotification::query()
                    ->where('user_id', $user->id)
                    ->where('event_type', 'TECHNICIAN_REJECTED')
                    ->latest('id')
                    ->first()
                    ?->forceFill([
                        'email_delivery_status' => $emailStatus,
                        'email_sent_at' => in_array($emailStatus, ['SENT', 'LOGGED'], true) ? now() : null,
                        'email_error' => $emailError,
                    ])->save();
            }
        }

        $msg = "Technician status updated to {$targetStatus->value}.";
        if ($emailStatus === 'FAILED') {
            $msg .= ' Warning: Email notification failed to send. Check mail settings/logs.';
        }

        return response()->json([
            'success' => true,
            'message' => $msg,
            'data' => [
                'id' => $profile->id,
                'verification_status' => $targetStatus->value,
                'rejection_reason' => $profile->fresh()->rejection_reason,
                'verified_at' => $profile->fresh()->verified_at?->toIso8601String(),
                'email_status' => $emailStatus,
            ],
        ]);
    }
}
