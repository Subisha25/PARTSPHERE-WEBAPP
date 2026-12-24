<?php

namespace App\Services;

use App\Models\OtpVerification;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class SmsOtpService
{
    public const PURPOSE_TECHNICIAN_REGISTRATION = 'TECHNICIAN_REGISTRATION';

    /**
     * Local dev OTP mode: ONLY active when APP_ENV=local AND OTP_VERIFICATION_ENABLED=false.
     */
    public function isLocalDevOtpMode(): bool
    {
        return app()->environment('local') && ! (bool) config('services.otp.enabled', false);
    }

    /**
     * Determine whether mobile OTP verification is active for technician registration.
     */
    public function getRegistrationPolicy(): array
    {
        $enabled = (bool) config('services.otp.enabled', false);
        $allowProdBypass = (bool) config('services.otp.allow_bypass_in_production', false);
        $isProd = app()->isProduction();

        if ($enabled) {
            return [
                'otp_required' => true,
                'registration_allowed' => true,
                'mobile_verification_mode' => 'REQUIRED',
                'dev_otp_visible' => false,
                'message' => 'Mobile OTP verification is required before registration.',
            ];
        }

        if ($isProd && ! $allowProdBypass) {
            return [
                'otp_required' => true,
                'registration_allowed' => false,
                'mobile_verification_mode' => 'BLOCKED_CONFIG_REQUIRED',
                'dev_otp_visible' => false,
                'message' => 'Public registration is paused in production until OTP verification is enabled or explicitly configured.',
            ];
        }

        if ($this->isLocalDevOtpMode()) {
            return [
                'otp_required' => true,
                'registration_allowed' => true,
                'mobile_verification_mode' => 'LOCAL_DEV_OTP',
                'dev_otp_visible' => true,
                'message' => 'Local development OTP mode is active. Generated OTP will be displayed right here on screen for testing.',
            ];
        }

        return [
            'otp_required' => false,
            'registration_allowed' => true,
            'mobile_verification_mode' => 'DEFERRED',
            'dev_otp_visible' => false,
            'message' => 'Mobile OTP verification will be enabled soon. You can continue your registration for now.',
        ];
    }

    public function isVerificationRequired(): bool
    {
        return $this->getRegistrationPolicy()['otp_required'];
    }

    /**
     * Normalize mobile number to digits (supports 10-digit Indian numbers or +91 prefix).
     */
    public function normalizeMobile(string $raw): string
    {
        $digits = preg_replace('/\D+/', '', $raw) ?? '';
        if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
            return substr($digits, 2);
        }

        return $digits;
    }

    /**
     * Generate, hash, persist, and dispatch an OTP.
     * In local dev mode (APP_ENV=local & OTP_VERIFICATION_ENABLED=false), returns dev_otp in response ONLY.
     */
    public function sendOtp(string $rawMobile, string $purpose = self::PURPOSE_TECHNICIAN_REGISTRATION, ?string $ipAddress = null): array
    {
        $mobile = $this->normalizeMobile($rawMobile);
        $localDevMode = $this->isLocalDevOtpMode();
        $driver = $localDevMode ? 'local_dev_ui' : (string) config('services.otp.driver', 'disabled');
        $allowLocalTest = (bool) config('services.otp.allow_local_test', false);
        $expiryMinutes = max(1, (int) config('services.otp.expiry_minutes', 5));
        $maxAttempts = max(1, (int) config('services.otp.max_attempts', 5));
        $cooldownSeconds = $localDevMode
            ? 15
            : max(10, (int) config('services.otp.resend_cooldown_seconds', 60));

        if ($driver === 'local_test' && (! $allowLocalTest || app()->isProduction())) {
            return [
                'ok' => false,
                'status' => 503,
                'message' => 'SMS OTP local test mode is disabled in this environment. Configure a live SMS provider (OTP_SMS_DRIVER=http).',
            ];
        }

        if ($driver === 'disabled') {
            return [
                'ok' => false,
                'status' => 503,
                'message' => 'SMS OTP provider is not configured. Set OTP_SMS_DRIVER and gateway credentials in backend/.env.',
            ];
        }

        // Enforce resend cooldown based on latest active OTP for this mobile & purpose.
        $latest = OtpVerification::query()
            ->where('mobile', $mobile)
            ->where('purpose', $purpose)
            ->latest('id')
            ->first();

        if ($latest && $latest->resend_available_at->isFuture()) {
            $waitSeconds = max(1, (int) now()->diffInSeconds($latest->resend_available_at, false));

            return [
                'ok' => false,
                'status' => 429,
                'message' => "Please wait {$waitSeconds} seconds before requesting another OTP.",
                'data' => ['retry_after_seconds' => $waitSeconds],
            ];
        }

        // Invalidate any older unverified OTPs so ONLY the latest OTP is valid.
        OtpVerification::query()
            ->where('mobile', $mobile)
            ->where('purpose', $purpose)
            ->whereNull('verified_at')
            ->where('expires_at', '>', now())
            ->update(['expires_at' => now()]);

        $plainOtp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $expiresAt = now()->addMinutes($expiryMinutes);
        $resendAt = now()->addSeconds($cooldownSeconds);

        $record = OtpVerification::query()->create([
            'mobile' => $mobile,
            'purpose' => $purpose,
            'otp_hash' => Hash::make($plainOtp),
            'expires_at' => $expiresAt,
            'attempts' => 0,
            'max_attempts' => $maxAttempts,
            'resend_available_at' => $resendAt,
            'provider' => $driver,
            'delivery_status' => 'PENDING',
            'ip_address' => $ipAddress,
        ]);

        try {
            if ($driver === 'http') {
                $this->dispatchViaHttpGateway($mobile, $plainOtp, $expiryMinutes);
                $record->forceFill(['delivery_status' => 'SENT'])->save();
                $channelMessage = 'OTP sent via SMS to your mobile number.';
            } elseif ($driver === 'local_dev_ui') {
                $record->forceFill(['delivery_status' => 'DEV_LOCAL_ONLY'])->save();
                $channelMessage = 'Temporary OTP generated for local development testing.';
            } elseif ($driver === 'local_test') {
                $this->writeLocalTestOtp($mobile, $plainOtp, $expiresAt->toIso8601String());
                $record->forceFill(['delivery_status' => 'DEV_LOCAL_ONLY'])->save();
                $channelMessage = 'OTP generated in local test mode (non-production only). Check backend/storage/logs/otp-local.log.';
            } else {
                throw new RuntimeException("Unsupported OTP driver [{$driver}].");
            }
        } catch (Throwable) {
            $record->forceFill(['delivery_status' => 'FAILED', 'expires_at' => now()])->save();

            return [
                'ok' => false,
                'status' => 503,
                'message' => 'Failed to dispatch OTP through the configured SMS provider. Verify SMS credentials and try again.',
            ];
        }

        $responseData = [
            'mobile' => $mobile,
            'masked_mobile' => $this->maskMobile($mobile),
            'delivery_channel' => $localDevMode ? 'local_dev_ui' : ($driver === 'local_test' ? 'local_test_log' : 'sms'),
            'expires_in_seconds' => $expiryMinutes * 60,
            'resend_cooldown_seconds' => $cooldownSeconds,
            'max_attempts' => $maxAttempts,
        ];

        // Strictly expose dev_otp ONLY in local development with OTP_VERIFICATION_ENABLED=false.
        if ($localDevMode) {
            $responseData['dev_otp'] = $plainOtp;
        }

        return [
            'ok' => true,
            'status' => 200,
            'message' => $channelMessage,
            'data' => $responseData,
        ];
    }

    public function verifyOtp(string $rawMobile, string $otp, string $purpose = self::PURPOSE_TECHNICIAN_REGISTRATION): array
    {
        $mobile = $this->normalizeMobile($rawMobile);

        /** @var OtpVerification|null $record */
        $record = OtpVerification::query()
            ->where('mobile', $mobile)
            ->where('purpose', $purpose)
            ->whereNull('verified_at')
            ->latest('id')
            ->first();

        if (! $record) {
            return [
                'ok' => false,
                'status' => 422,
                'message' => 'No active OTP found for this mobile number. Please request a new OTP.',
            ];
        }

        if ($record->isExpired()) {
            return [
                'ok' => false,
                'status' => 422,
                'message' => 'This OTP has expired. Please request a new OTP.',
            ];
        }

        if ($record->hasExceededAttempts()) {
            return [
                'ok' => false,
                'status' => 429,
                'message' => 'Maximum OTP verification attempts exceeded. Please request a new OTP.',
            ];
        }

        if (! Hash::check($otp, $record->otp_hash)) {
            $record->increment('attempts');
            $remaining = max(0, $record->max_attempts - $record->attempts);

            return [
                'ok' => false,
                'status' => $remaining === 0 ? 429 : 422,
                'message' => $remaining === 0
                    ? 'Maximum OTP verification attempts exceeded. Please request a new OTP.'
                    : "Invalid OTP. {$remaining} attempt(s) remaining.",
                'data' => ['attempts_remaining' => $remaining],
            ];
        }

        $verificationToken = Str::random(64);
        $tokenExpiresAt = now()->addMinutes(30);

        $record->forceFill([
            'verified_at' => now(),
            'verification_token_hash' => Hash::make($verificationToken),
            'verification_token_expires_at' => $tokenExpiresAt,
        ])->save();

        return [
            'ok' => true,
            'status' => 200,
            'message' => 'Mobile number verified successfully.',
            'data' => [
                'mobile' => $mobile,
                'verified_at' => $record->verified_at->toIso8601String(),
                'otp_verification_token' => $verificationToken,
                'registration_token_expires_at' => $tokenExpiresAt->toIso8601String(),
            ],
        ];
    }

    public function consumeRegistrationToken(string $rawMobile, string $plainToken, string $purpose = self::PURPOSE_TECHNICIAN_REGISTRATION): ?OtpVerification
    {
        $mobile = $this->normalizeMobile($rawMobile);

        $candidates = OtpVerification::query()
            ->where('mobile', $mobile)
            ->where('purpose', $purpose)
            ->whereNotNull('verified_at')
            ->whereNull('consumed_at')
            ->where('verification_token_expires_at', '>', now())
            ->latest('id')
            ->limit(5)
            ->get();

        foreach ($candidates as $candidate) {
            if ($candidate->verification_token_hash && Hash::check($plainToken, $candidate->verification_token_hash)) {
                $candidate->forceFill(['consumed_at' => now()])->save();

                return $candidate;
            }
        }

        return null;
    }

    private function dispatchViaHttpGateway(string $mobile, string $plainOtp, int $expiryMinutes): void
    {
        $endpoint = trim((string) config('services.otp.endpoint'));
        $apiKey = trim((string) config('services.otp.api_key'));
        $senderId = trim((string) config('services.otp.sender_id', 'PRTSPH'));

        if ($endpoint === '' || $apiKey === '') {
            throw new RuntimeException('SMS gateway endpoint or API key is missing.');
        }

        $response = Http::timeout(10)
            ->withHeaders([
                'Authorization' => "Bearer {$apiKey}",
                'Accept' => 'application/json',
            ])
            ->post($endpoint, [
                'to' => $mobile,
                'sender_id' => $senderId,
                'message' => "Your PARTSPHERE verification OTP is {$plainOtp}. It expires in {$expiryMinutes} minutes. Do not share this code.",
            ]);

        if (! $response->successful()) {
            throw new RuntimeException("SMS gateway returned HTTP {$response->status()}.");
        }
    }

    private function writeLocalTestOtp(string $mobile, string $plainOtp, string $expiresAtIso): void
    {
        if (app()->isProduction() || ! config('services.otp.allow_local_test')) {
            throw new RuntimeException('Refusing to log OTP outside local/testing environments.');
        }

        if (app()->environment('local')) {
            $logPath = storage_path('logs/otp-local.log');
            $line = sprintf(
                "[%s] LOCAL_TEST_OTP mobile=%s otp=%s expires_at=%s%s",
                now()->toIso8601String(),
                $mobile,
                $plainOtp,
                $expiresAtIso,
                PHP_EOL,
            );
            file_put_contents($logPath, $line, FILE_APPEND | LOCK_EX);
        }
    }

    private function maskMobile(string $mobile): string
    {
        if (strlen($mobile) <= 4) {
            return str_repeat('*', strlen($mobile));
        }

        return str_repeat('*', strlen($mobile) - 4).substr($mobile, -4);
    }
}
