<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Mail\PartsphereNotificationMail;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class AdminEmailController extends Controller
{
    public function status(): JsonResponse
    {
        $mailer = (string) config('mail.default', 'log');
        $host = (string) config('mail.mailers.smtp.host', '');
        $port = (string) config('mail.mailers.smtp.port', '');
        $username = config('mail.mailers.smtp.username');
        $password = config('mail.mailers.smtp.password');
        $encryption = config('mail.mailers.smtp.encryption') ?: config('mail.mailers.smtp.scheme');
        $fromAddress = (string) config('mail.from.address', '');
        $fromName = (string) config('mail.from.name', '');

        $missing = [];
        if ($mailer !== 'smtp') {
            $missing[] = 'MAIL_MAILER (currently set to "'.$mailer.'", must be "smtp" for real delivery)';
        }
        if ($host === '' || $host === '127.0.0.1' && $mailer !== 'smtp') {
            $missing[] = 'MAIL_HOST';
        }
        if ($port === '') {
            $missing[] = 'MAIL_PORT';
        }
        if (empty($username) || strtolower((string) $username) === 'null') {
            $missing[] = 'MAIL_USERNAME';
        }
        if (empty($password) || strtolower((string) $password) === 'null') {
            $missing[] = 'MAIL_PASSWORD';
        }
        if ($fromAddress === '' || str_ends_with($fromAddress, '@example.com')) {
            $missing[] = 'MAIL_FROM_ADDRESS';
        }
        $superAdminEmail = (string) config('partsphere.super_admin_email', '');
        $superAdminEmailValid = $superAdminEmail !== '' && filter_var(trim($superAdminEmail), FILTER_VALIDATE_EMAIL) !== false;
        if (! $superAdminEmailValid) {
            $missing[] = 'SUPER_ADMIN_EMAIL';
        }

        // Never expose SMTP username, password, or API keys in API responses!
        return response()->json([
            'success' => true,
            'message' => 'Mail configuration status retrieved.',
            'data' => [
                'mailer' => $mailer,
                'smtp_configured' => $mailer === 'smtp' && count($missing) === 0,
                'host' => $host !== '' ? $host : null,
                'port' => $port !== '' ? (int) $port : null,
                'encryption' => $encryption ?: 'none',
                'username_set' => ! empty($username) && strtolower((string) $username) !== 'null',
                'password_set' => ! empty($password) && strtolower((string) $password) !== 'null',
                'super_admin_email_configured' => $superAdminEmailValid,
                'from_address' => $fromAddress,
                'from_name' => $fromName,
                'queue_enabled' => (bool) config('partsphere.mail_queue_enabled', false),
                'missing_settings' => $missing,
            ],
        ]);
    }

    public function sendTest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'recipient_email' => ['nullable', 'string', 'email', 'max:255'],
        ]);

        $fallbackRecipient = (string) config('partsphere.super_admin_email', '');
        $recipient = strtolower(trim((string) ($validated['recipient_email'] ?? $fallbackRecipient)));

        if ($recipient === '' || ! filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            return response()->json([
                'success' => false,
                'message' => 'Provide a valid recipient email or configure SUPER_ADMIN_EMAIL.',
            ], 422);
        }

        if ($recipient === 'subisha2002.m@gmail.com') {
            return response()->json([
                'success' => false,
                'message' => 'subisha2002.m@gmail.com is not a valid Super Admin recipient email.',
                'errors' => ['recipient_email' => ['Use a valid deliverable recipient email instead of subisha2002.m@gmail.com.']],
            ], 422);
        }

        $mailer = (string) config('mail.default', 'log');

        try {
            $mailable = new PartsphereNotificationMail(
                recipientName: $request->user()->name,
                eventTitle: 'SMTP Test Email',
                eventMessage: 'This test email verifies that VRepair outbound mail notifications are configured and working properly.',
                eventType: 'SYSTEM_MAIL_TEST',
                severity: 'success',
                referenceNumber: 'TEST-'.now()->format('Ymd-His'),
                details: [
                    'Mailer Driver' => $mailer,
                    'Triggered By' => $request->user()->name,
                    'Environment' => app()->environment(),
                ],
                ctaUrl: config('partsphere.frontend_url', 'http://localhost:5173'),
                ctaLabel: 'Open VRepair Console',
            );

            Mail::to($recipient)->send($mailable);

            $isRealSmtp = ! in_array($mailer, ['log', 'array'], true);
            AuditLogger::log(
                action: 'MAIL_TEST_SENT',
                module: 'settings',
                description: "Test email dispatched via '{$mailer}' mailer to {$recipient}.",
                actor: $request->user(),
                metadata: ['mailer' => $mailer, 'real_delivery' => $isRealSmtp],
                request: $request,
            );

            return response()->json([
                'success' => true,
                'message' => $isRealSmtp
                    ? "Test email sent to {$recipient} via {$mailer}."
                    : "Mail driver is currently '{$mailer}' (local non-SMTP mode). Email was written to log/memory instead of being delivered to an inbox.",
                'data' => [
                    'mailer' => $mailer,
                    'real_smtp_delivery' => $isRealSmtp,
                    'recipient' => $recipient,
                ],
            ]);
        } catch (Throwable $e) {
            $safeError = Str::limit(preg_replace('/(password|secret|key)=\S+/i', '$1=[REDACTED]', $e->getMessage()) ?? 'SMTP error.', 400);

            Log::error('PARTSPHERE SMTP test failed', [
                'mailer' => $mailer,
                'error' => $safeError,
            ]);

            return response()->json([
                'success' => false,
                'message' => "Failed to send test email via '{$mailer}': {$safeError}",
                'data' => [
                    'mailer' => $mailer,
                    'real_smtp_delivery' => false,
                ],
            ], 502);
        }
    }
}
