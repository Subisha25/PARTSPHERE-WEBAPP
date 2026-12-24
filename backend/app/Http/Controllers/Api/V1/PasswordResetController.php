<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Mail\PartsphereNotificationMail;
use App\Models\User;
use App\Services\AuditLogger;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class PasswordResetController extends Controller
{
    private const EXPIRY_MINUTES = 60;

    public function forgot(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
        ]);

        $email = strtolower(trim($v['email']));
        $genericMsg = 'If an account with that email address exists, a password reset link has been sent.';

        $user = User::query()->where('email', $email)->where('is_active', true)->first();
        if (! $user) {
            return response()->json([
                'success' => true,
                'message' => $genericMsg,
            ]);
        }

        // Generate secure, single-use, time-limited token; store ONLY hashed value.
        $plainToken = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $email],
            [
                'token' => Hash::make($plainToken),
                'created_at' => now(),
            ],
        );

        $frontendUrl = rtrim((string) config('partsphere.frontend_url', config('app.url', 'http://localhost:5173')), '/');
        $resetUrl = "{$frontendUrl}/reset-password?token=".urlencode($plainToken).'&email='.urlencode($email);

        try {
            Mail::to($user->email)->send(new PartsphereNotificationMail(
                eventType: 'PASSWORD_RESET',
                recipientName: $user->name,
                heading: 'Reset Your PARTSPHERE Password',
                bodyText: 'We received a request to reset the password for your PARTSPHERE account. Click the button below to choose a new password. This link expires in 60 minutes and can only be used once.',
                referenceNumber: null,
                details: [
                    'Account Email' => $user->email,
                    'Link Validity' => '60 minutes (single-use)',
                ],
                ctaLabel: 'Reset Password',
                ctaUrl: $resetUrl,
                severity: 'info',
                exactSubject: 'PARTSPHERE – Password Reset Request',
            ));
        } catch (\Throwable $e) {
            // Never log the reset token or SMTP secrets
            Log::warning('Password reset email dispatch failed', [
                'user_id' => $user->id,
                'error' => preg_replace('/password[=:\s]+[^\s,;]+/i', 'password=[REDACTED]', $e->getMessage()),
            ]);
        }

        AuditLogger::log(
            'PASSWORD_RESET_REQUESTED',
            'auth',
            "Password reset link requested for {$user->email}.",
            $user,
            User::class,
            $user->id,
            null,
            $request,
        );

        return response()->json([
            'success' => true,
            'message' => $genericMsg,
        ]);
    }

    public function reset(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255'],
            'token' => ['required', 'string', 'min:32', 'max:255'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->mixedCase()->numbers()],
        ]);

        $email = strtolower(trim($v['email']));
        $row = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (! $row || empty($row->token)) {
            return response()->json([
                'success' => false,
                'message' => 'This password reset link is invalid or has already been used.',
            ], 422);
        }

        if ($row->created_at && Carbon::parse($row->created_at)->addMinutes(self::EXPIRY_MINUTES)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return response()->json([
                'success' => false,
                'message' => 'This password reset link has expired. Please request a new one.',
            ], 410);
        }

        if (! Hash::check($v['token'], (string) $row->token)) {
            return response()->json([
                'success' => false,
                'message' => 'This password reset link is invalid or has already been used.',
            ], 422);
        }

        $user = User::query()->where('email', $email)->first();
        if (! $user) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();

            return response()->json([
                'success' => false,
                'message' => 'Account not found.',
            ], 404);
        }

        DB::transaction(function () use ($user, $v, $email, $request) {
            $user->forceFill([
                'password' => Hash::make($v['password']),
                'password_changed_at' => now(),
                'must_change_password' => false,
            ])->save();

            // Single-use invalidation + revoke old sessions
            DB::table('password_reset_tokens')->where('email', $email)->delete();
            $user->tokens()->delete();

            AuditLogger::log(
                'PASSWORD_RESET_COMPLETED',
                'auth',
                "Password successfully reset for {$user->email}.",
                $user,
                User::class,
                $user->id,
                null,
                $request,
            );
        });

        return response()->json([
            'success' => true,
            'message' => 'Your password has been updated. Please sign in with your new password.',
        ]);
    }
}
