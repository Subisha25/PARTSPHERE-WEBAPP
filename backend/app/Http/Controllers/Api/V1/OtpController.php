<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SendOtpRequest;
use App\Http\Requests\Auth\VerifyOtpRequest;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\SmsOtpService;
use Illuminate\Http\JsonResponse;

class OtpController extends Controller
{
    public function __construct(private readonly SmsOtpService $otpService) {}

    public function send(SendOtpRequest $request): JsonResponse
    {
        if (! $this->otpService->isVerificationRequired()) {
            return response()->json([
                'success' => false,
                'message' => 'Mobile OTP verification is temporarily disabled. You can continue registration without OTP.',
                'data' => ['mobile_verification_mode' => 'DEFERRED'],
            ], 409);
        }

        $purpose = $request->validated('purpose') ?: SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION;
        $mobile = $this->otpService->normalizeMobile($request->validated('mobile'));

        // Prevent sending registration OTP for an already-registered mobile number.
        if (
            $purpose === SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION
            && User::query()->where('mobile', $mobile)->exists()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'This mobile number is already registered. Please sign in instead.',
                'errors' => [
                    'mobile' => ['An account with this mobile number already exists.'],
                ],
            ], 422);
        }

        $result = $this->otpService->sendOtp($mobile, $purpose, $request->ip());

        return response()->json([
            'success' => $result['ok'],
            'message' => $result['message'],
            'data' => $result['data'] ?? null,
        ], $result['status']);
    }

    public function verify(VerifyOtpRequest $request): JsonResponse
    {
        $purpose = $request->validated('purpose') ?: SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION;
        $mobile = $this->otpService->normalizeMobile($request->validated('mobile'));

        $result = $this->otpService->verifyOtp($mobile, $request->validated('otp'), $purpose);

        AuditLogger::log(
            action: $result['ok'] ? 'OTP_VERIFIED' : 'OTP_VERIFY_FAILED',
            module: 'auth',
            description: $result['ok']
                ? "Mobile OTP verified for {$mobile}."
                : "Mobile OTP verification failed for {$mobile}.",
            metadata: ['mobile' => $mobile, 'purpose' => $purpose],
            request: $request,
        );

        return response()->json([
            'success' => $result['ok'],
            'message' => $result['message'],
            'data' => $result['data'] ?? null,
        ], $result['status']);
    }
}
