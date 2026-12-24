<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterTechnicianRequest;
use App\Models\TechnicianProfile;
use App\Models\TechnicianVerification;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use App\Services\SmsOtpService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TechnicianRegistrationController extends Controller
{
    public function __construct(private readonly SmsOtpService $otpService) {}

    public function registrationConfig(): JsonResponse
    {
        $policy = $this->otpService->getRegistrationPolicy();

        return response()->json([
            'success' => true,
            'message' => 'Registration configuration loaded.',
            'data' => $policy,
        ]);
    }

    public function register(RegisterTechnicianRequest $request): JsonResponse
    {
        $policy = $this->otpService->getRegistrationPolicy();
        if (! $policy['registration_allowed']) {
            return response()->json([
                'success' => false,
                'message' => $policy['message'],
            ], 503);
        }

        $validated = $request->validated();
        $otpRequired = $policy['otp_required'];

        try {
            $result = DB::transaction(function () use ($validated, $otpRequired, $request) {
            $mobileVerifiedAt = null;
            $mobileVerificationStatus = 'DEFERRED';

            if ($otpRequired) {
                $consumedOtp = $this->otpService->consumeRegistrationToken(
                    $validated['mobile'],
                    (string) ($validated['otp_verification_token'] ?? ''),
                    SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION,
                );

                if (! $consumedOtp) {
                    return null;
                }

                $mobileVerifiedAt = $consumedOtp->verified_at ?? now();
                $mobileVerificationStatus = 'VERIFIED';
            }

            $user = User::query()->create([
                'name' => trim($validated['name']),
                'email' => strtolower(trim($validated['email'])),
                'mobile' => $validated['mobile'],
                'mobile_verified_at' => $mobileVerifiedAt,
                'mobile_verification_status' => $mobileVerificationStatus,
                'role' => UserRole::TECHNICIAN,
                'is_active' => true,
                'password' => Hash::make($validated['password']),
            ]);

            $profile = TechnicianProfile::query()->create([
                'user_id' => $user->id,
                'workshop_name' => trim($validated['workshop_name']),
                'workshop_address' => trim($validated['workshop_address']),
                'city' => trim($validated['city']),
                'district' => trim($validated['district']),
                'state' => trim($validated['state']),
                'pincode' => $validated['pincode'],
                'latitude' => isset($validated['latitude']) && $validated['latitude'] !== '' ? (float) $validated['latitude'] : null,
                'longitude' => isset($validated['longitude']) && $validated['longitude'] !== '' ? (float) $validated['longitude'] : null,
                'selected_address' => $validated['selected_address'] ?? null,
                'years_of_experience' => (int) $validated['years_of_experience'],
                'business_details' => $validated['business_details'] ?? null,
                'gstin' => $validated['gstin'] ?? null,
                'verification_status' => VerificationStatus::PENDING,
            ]);

            $note = $otpRequired
                ? 'Technician registered with OTP-verified mobile number. Awaiting mandatory documents and live selfie upload.'
                : 'Technician registered with mobile OTP verification DEFERRED (feature disabled). Awaiting mandatory documents and manual Super Admin approval.';

            TechnicianVerification::query()->create([
                'technician_profile_id' => $profile->id,
                'from_status' => null,
                'to_status' => VerificationStatus::PENDING->value,
                'notes' => $note,
                'acted_by' => $user->id,
            ]);

            $token = $user->createToken('partsphere-web', ['technician:*'])->plainTextToken;

            AuditLogger::log(
                action: 'TECHNICIAN_REGISTERED',
                module: 'technicians',
                description: "Technician {$user->name} ({$profile->workshop_name}) registered (mobile verification: {$mobileVerificationStatus}).",
                actor: $user,
                entityType: TechnicianProfile::class,
                entityId: $profile->id,
                metadata: [
                    'city' => $profile->city,
                    'state' => $profile->state,
                    'mobile_verification_status' => $mobileVerificationStatus,
                ],
                request: $request,
            );

            NotificationService::notifyUser(
                userId: $user->id,
                eventType: 'TECHNICIAN_REGISTERED',
                title: 'Registration Created',
                message: 'Your registration application has been received and is pending Super Admin verification.',
                severity: 'info',
                actionUrl: null,
                sendEmail: false,
            );

            NotificationService::notifySuperAdmins(
                eventType: 'TECHNICIAN_REGISTERED',
                title: 'New Technician Registration',
                message: "Technician: {$user->name} ({$profile->workshop_name}, {$profile->city}) registered (mobile OTP: {$mobileVerificationStatus}).",
                severity: 'info',
                actionUrl: "/admin/technician-verifications?highlight={$profile->id}",
                metadata: ['technician_profile_id' => $profile->id],
            );

            return ['user' => $user->load('technicianProfile'), 'profile' => $profile, 'token' => $token];
        });
        } catch (UniqueConstraintViolationException) {
            return response()->json([
                'success' => false,
                'message' => 'An account with this email address or mobile number already exists.',
                'errors' => ['email' => ['Email or mobile number is already registered.']],
            ], 422);
        }

        if (! $result) {
            return response()->json([
                'success' => false,
                'message' => 'Mobile OTP verification token is invalid, expired, or already used. Please verify your mobile number again.',
                'errors' => [
                    'otp_verification_token' => ['Valid mobile OTP verification is required before registering.'],
                ],
            ], 422);
        }

        /** @var User $user */
        $user = $result['user'];

        // Send clean registration confirmation email with NO dashboard button & NO activation link.
        NotificationService::sendBrandedEmailSafely(
            toEmail: $user->email,
            recipientName: $user->name,
            eventTitle: 'Technician Registration Submitted',
            eventMessage: 'Your Technician registration has been submitted successfully. Your application is currently pending Super Admin verification. You will receive another email with your account activation link once your application is reviewed and approved.',
            eventType: 'TECHNICIAN_REGISTERED',
            severity: 'info',
            ctaUrl: null,
            ctaLabel: null,
            details: [
                'Application Reference' => 'TECH-'.str_pad((string) $result['profile']->id, 5, '0', STR_PAD_LEFT),
                'Workshop' => $result['profile']->workshop_name,
                'Status' => 'Pending Super Admin Verification',
            ],
            exactSubject: 'PARTSPHERE – Technician Registration Received',
        );

        return response()->json([
            'success' => true,
            'message' => 'Registration completed. Please upload mandatory verification documents.',
            'data' => [
                'token' => $result['token'],
                'mobile_verification_status' => $user->mobile_verification_status,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'mobile' => $user->mobile,
                    'mobile_verification_status' => $user->mobile_verification_status,
                    'role' => $user->role->value,
                    'is_active' => $user->is_active,
                    'last_login_at' => null,
                    'created_at' => $user->created_at?->toIso8601String(),
                    'unread_notifications_count' => $user->appNotifications()->whereNull('read_at')->count(),
                    'technician_profile' => [
                        'id' => $result['profile']->id,
                        'workshop_name' => $result['profile']->workshop_name,
                        'city' => $result['profile']->city,
                        'state' => $result['profile']->state,
                        'verification_status' => $result['profile']->verification_status->value,
                        'rejection_reason' => null,
                        'verified_at' => null,
                    ],
                ],
            ],
        ], 201);
    }
}
