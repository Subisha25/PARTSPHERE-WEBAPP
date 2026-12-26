<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\DocumentType;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Technician\UploadTechnicianDocumentRequest;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Models\TechnicianVerification;
use App\Services\AuditLogger;
use App\Services\DocumentStorageService;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TechnicianVerificationController extends Controller
{
    public function __construct(private readonly DocumentStorageService $storageService) {}

    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        /** @var TechnicianProfile|null $profile */
        $profile = TechnicianProfile::query()
            ->with(['documents', 'verifications.actor:id,name,role'])
            ->where('user_id', $user->id)
            ->first();

        if (! $profile) {
            return response()->json([
                'success' => false,
                'message' => 'Technician profile not found.',
            ], 404);
        }

        $uploadedByType = $profile->documents->keyBy(fn (TechnicianDocument $doc) => $doc->document_type->value);

        $checklist = collect(DocumentType::requiredCases())->map(function (DocumentType $type) use ($uploadedByType) {
            /** @var TechnicianDocument|null $doc */
            $doc = $uploadedByType->get($type->value);

            return [
                'document_type' => $type->value,
                'label' => $type->label(),
                'allows_pdf' => $type->allowsPdf(),
                'required' => true,
                'uploaded' => $doc !== null,
                'document' => $doc ? $this->formatDocument($doc) : null,
            ];
        })->values();

        $allUploaded = $checklist->every(fn (array $item) => $item['uploaded'] === true);

        return response()->json([
            'success' => true,
            'message' => 'Verification status retrieved.',
            'data' => [
                'profile' => [
                    'id' => $profile->id,
                    'full_name' => $user->name,
                    'email' => $user->email,
                    'mobile' => $user->mobile,
                    'mobile_verified_at' => $user->mobile_verified_at?->toIso8601String(),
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
                    'rejection_reason' => $profile->rejection_reason,
                    'submitted_at' => $profile->submitted_at?->toIso8601String(),
                    'verified_at' => $profile->verified_at?->toIso8601String(),
                    'can_upload_documents' => $profile->verification_status->allowsDocumentUpload(),
                    'can_request_parts' => $profile->isVerified(),
                ],
                'checklist' => $checklist,
                'all_documents_uploaded' => $allUploaded,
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

    public function uploadDocument(UploadTechnicianDocumentRequest $request): JsonResponse
    {
        $user = $request->user();
        /** @var TechnicianProfile|null $profile */
        $profile = TechnicianProfile::query()->where('user_id', $user->id)->first();

        if (! $profile) {
            return response()->json([
                'success' => false,
                'message' => 'Technician profile not found.',
            ], 404);
        }

        if (! $profile->verification_status->allowsDocumentUpload()) {
            return response()->json([
                'success' => false,
                'message' => "Documents cannot be modified while verification status is {$profile->verification_status->value}.",
            ], 403);
        }

        $type = DocumentType::from($request->validated('document_type'));
        $captureSource = $request->validated('capture_source') ?: 'UPLOAD';

        if ($type === DocumentType::LIVE_SELFIE && $captureSource !== 'CAMERA') {
            return response()->json([
                'success' => false,
                'message' => 'Live selfie must be captured directly using the live camera. File upload is not permitted for selfies.',
                'errors' => ['file' => ['Capture your live selfie using the camera instead of uploading a file.']],
            ], 422);
        }
        $metadata = array_filter([
            'camera_label' => $request->validated('camera_label'),
            'facing_mode' => $request->validated('facing_mode'),
            'uploaded_at_client_ip' => $request->ip(),
        ]);

        try {
            $document = $this->storageService->storeTechnicianDocument(
                profile: $profile,
                type: $type,
                file: $request->file('file'),
                captureSource: $captureSource,
                metadata: $metadata ?: null,
            );
        } catch (InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'errors' => ['file' => [$e->getMessage()]],
            ], 422);
        }

        AuditLogger::log(
            action: 'TECHNICIAN_DOCUMENT_UPLOADED',
            module: 'technicians',
            description: "Uploaded {$type->label()} via {$captureSource}.",
            actor: $user,
            entityType: TechnicianDocument::class,
            entityId: $document->id,
            metadata: ['document_type' => $type->value, 'capture_source' => $captureSource],
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => "{$type->label()} uploaded securely.",
            'data' => $this->formatDocument($document),
        ], 201);
    }

    public function downloadOwnDocument(Request $request, TechnicianDocument $document): StreamedResponse
    {
        $this->authorize('viewDocument', $document);

        return $this->storageService->streamDocument(
            $document,
            download: $request->boolean('download'),
        );
    }

    public function submit(Request $request): JsonResponse
    {
        $user = $request->user();
        /** @var TechnicianProfile|null $profile */
        $profile = TechnicianProfile::query()->with('documents')->where('user_id', $user->id)->first();

        if (! $profile) {
            return response()->json([
                'success' => false,
                'message' => 'Technician profile not found.',
            ], 404);
        }

        if (! $profile->verification_status->allowsDocumentUpload()) {
            return response()->json([
                'success' => false,
                'message' => "Profile cannot be submitted while status is {$profile->verification_status->value}.",
            ], 422);
        }

        $uploadedTypes = $profile->documents
            ->map(fn (TechnicianDocument $doc) => $doc->document_type->value)
            ->unique()
            ->values()
            ->all();

        $missing = array_values(array_diff(DocumentType::requiredValues(), $uploadedTypes));
        if (count($missing) > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Please upload all 4 mandatory documents before submitting for verification.',
                'errors' => [
                    'documents' => ['Missing required documents: '.implode(', ', $missing)],
                ],
            ], 422);
        }

        $isFirstSubmit = $profile->submitted_at === null;
        $fromStatus = $profile->verification_status->value;
        $toStatus = $isFirstSubmit ? VerificationStatus::PENDING : VerificationStatus::UNDER_REVIEW;

        DB::transaction(function () use ($profile, $user, $fromStatus, $toStatus, $isFirstSubmit, $request) {
            $profile->forceFill([
                'verification_status' => $toStatus,
                'submitted_at' => now(),
                'rejection_reason' => null,
            ])->save();

            TechnicianVerification::query()->create([
                'technician_profile_id' => $profile->id,
                'from_status' => $fromStatus,
                'to_status' => $toStatus->value,
                'notes' => $fromStatus === VerificationStatus::MORE_INFO_REQUIRED->value
                    ? 'Technician uploaded updated documents and resubmitted for verification.'
                    : 'Technician completed all 4 registration steps and submitted for Super Admin approval.',
                'acted_by' => $user->id,
            ]);

            AuditLogger::log(
                action: 'TECHNICIAN_VERIFICATION_SUBMITTED',
                module: 'technicians',
                description: "Technician {$user->name} submitted all 4 required documents for verification.",
                actor: $user,
                entityType: TechnicianProfile::class,
                entityId: $profile->id,
                metadata: ['from_status' => $fromStatus, 'to_status' => $toStatus->value],
                request: $request,
            );

            // Send EXACTLY ONE registration email to Super Admin and ONE to Technician ONLY on initial final submission!
            if ($isFirstSubmit) {
                NotificationService::notifyUser(
                    userId: $user->id,
                    eventType: 'TECHNICIAN_REGISTERED',
                    title: 'Registration Completed',
                    message: 'Registration successful. Your account is waiting for Super Admin approval.',
                    severity: 'info',
                    actionUrl: null,
                    sendEmail: false,
                );

                NotificationService::notifySuperAdmins(
                    eventType: 'TECHNICIAN_REGISTERED',
                    title: 'New Technician Registration Completed',
                    message: "Technician {$user->name} ({$profile->workshop_name}, {$profile->city}) completed all 4 registration steps and is awaiting approval.",
                    severity: 'warning',
                    actionUrl: "/admin/technicians/{$profile->id}",
                    metadata: ['technician_profile_id' => $profile->id],
                );
            } else {
                // Resubmission creates an in-app notification only (no duplicate email!)
                NotificationService::notifySuperAdmins(
                    eventType: 'TECHNICIAN_SUBMITTED_FOR_REVIEW',
                    title: 'Technician Resubmitted Documents',
                    message: "{$user->name} ({$profile->workshop_name}) resubmitted updated documents for review.",
                    severity: 'info',
                    actionUrl: "/admin/technicians/{$profile->id}",
                    metadata: ['technician_profile_id' => $profile->id],
                );
            }
        });

        if ($isFirstSubmit) {
            NotificationService::sendBrandedEmailSafely(
                toEmail: $user->email,
                recipientName: $user->name,
                eventTitle: 'Technician Registration Submitted',
                eventMessage: 'Registration successful. Your account is waiting for Super Admin approval. You will receive another email with your login credentials once your application is reviewed and approved.',
                eventType: 'TECHNICIAN_REGISTERED',
                severity: 'info',
                ctaUrl: null,
                ctaLabel: null,
                details: [
                    'Application Reference' => 'TECH-'.str_pad((string) $profile->id, 5, '0', STR_PAD_LEFT),
                    'Workshop' => $profile->workshop_name,
                    'Status' => 'Pending Super Admin Approval',
                ],
                exactSubject: 'PARTSPHERE – Technician Registration Received',
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Registration successful. Your account is waiting for Super Admin approval.',
            'data' => [
                'verification_status' => $toStatus->value,
                'submitted_at' => $profile->fresh()->submitted_at?->toIso8601String(),
            ],
        ]);
    }

    public function partsRequestAccessCheck(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Technician is verified and authorized to create parts requests.',
            'data' => [
                'can_request_parts' => true,
                'verification_status' => $request->user()->technicianProfile->verification_status->value,
            ],
        ]);
    }

    private function formatDocument(TechnicianDocument $doc): array
    {
        return [
            'id' => $doc->id,
            'document_type' => $doc->document_type->value,
            'label' => $doc->document_type->label(),
            'original_name' => $doc->original_name,
            'mime_type' => $doc->mime_type,
            'file_size' => $doc->file_size,
            'capture_source' => $doc->capture_source,
            'review_status' => $doc->review_status->value,
            'review_notes' => $doc->review_notes,
            'reviewed_at' => $doc->reviewed_at?->toIso8601String(),
            'created_at' => $doc->created_at?->toIso8601String(),
            'updated_at' => $doc->updated_at?->toIso8601String(),
        ];
    }
}
