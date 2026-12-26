<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Mail\PartsphereNotificationMail;
use App\Models\AppNotification;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class NotificationService
{
    /**
     * Strict Role-Based Email Notification Matrix:
     * - Super Admin receives email ONLY for:
     *   1. TECHNICIAN_REGISTERED (once, after final step 4 completion)
     *   2. SUPPLIER_APPLICATION_SUBMITTED (once, on submission)
     *   3. PARTS_REQUEST_SUBMITTED (once per submitted request)
     * - Technician receives email ONLY for:
     *   1. TECHNICIAN_REGISTERED
     *   2. TECHNICIAN_APPROVED (with auto-generated password)
     *   3. TECHNICIAN_REJECTED (with reason)
     *   4. QUOTATION_RECEIVED
     *   5. ORDER_COMPLETED (with consolidated invoice PDF attached)
     * - Supplier receives email ONLY for:
     *   1. SUPPLIER_APPLICATION_SUBMITTED
     *   2. SUPPLIER_VERIFIED
     *   3. SUPPLIER_REJECTED (with reason)
     */
    private const SUPER_ADMIN_EMAIL_EVENTS = [
        'TECHNICIAN_REGISTERED',
        'SUPPLIER_APPLICATION_SUBMITTED',
        'PARTS_REQUEST_SUBMITTED',
    ];

    private const USER_EMAIL_EVENTS = [
        'TECHNICIAN_REGISTERED',
        'TECHNICIAN_APPROVED',
        'TECHNICIAN_REJECTED',
        'QUOTATION_RECEIVED',
        'ORDER_COMPLETED',
    ];

    public static function notifyUser(
        int $userId,
        string $eventType,
        string $title,
        string $message,
        string $severity = 'info',
        ?string $actionUrl = null,
        ?array $metadata = null,
        bool $sendEmail = true,
    ): AppNotification {
        // Strong idempotency: prevent duplicate registration/approval/rejection/order-completed emails within 10 minutes
        $dedupeWindow = in_array($eventType, ['TECHNICIAN_REGISTERED', 'TECHNICIAN_APPROVED', 'TECHNICIAN_REJECTED', 'SUPPLIER_APPLICATION_SUBMITTED', 'SUPPLIER_VERIFIED', 'SUPPLIER_REJECTED', 'ORDER_COMPLETED'], true)
            ? now()->subMinutes(10)
            : now()->subSeconds(30);

        $recentDuplicate = AppNotification::query()
            ->where('user_id', $userId)
            ->where('event_type', $eventType)
            ->where('title', $title)
            ->where('message', $message)
            ->where('created_at', '>=', $dedupeWindow)
            ->first();

        if ($recentDuplicate) {
            return $recentDuplicate;
        }

        $shouldEmail = $sendEmail && in_array($eventType, self::USER_EMAIL_EVENTS, true);
        $notification = AppNotification::query()->create([
            'user_id' => $userId,
            'event_type' => $eventType,
            'title' => $title,
            'message' => $message,
            'severity' => $severity,
            'action_url' => $actionUrl,
            'metadata' => $metadata,
            'email_delivery_status' => $shouldEmail ? 'PENDING' : 'SKIPPED',
        ]);

        if ($shouldEmail) {
            self::dispatchEmailSafely($notification);
        }

        return $notification;
    }

    /**
     * Resolve the central Super Admin notification recipient email from config/partsphere.php.
     * Kept intentionally separate from the Super Admin login email and SMTP sending account.
     */
    public static function superAdminEmail(): ?string
    {
        $raw = config('partsphere.super_admin_email');
        if (! is_string($raw)) {
            return null;
        }
        $email = strtolower(trim($raw));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return null;
        }

        return $email;
    }

    public static function notifySuperAdmins(
        string $eventType,
        string $title,
        string $message,
        string $severity = 'info',
        ?string $actionUrl = null,
        ?array $metadata = null,
    ): void {
        $admins = User::query()
            ->where('role', UserRole::SUPER_ADMIN->value)
            ->where('is_active', true)
            ->get(['id']);

        $primaryNotification = null;
        $dedupeWindow = in_array($eventType, ['TECHNICIAN_REGISTERED', 'TECHNICIAN_APPROVED', 'TECHNICIAN_REJECTED', 'SUPPLIER_APPLICATION_SUBMITTED', 'SUPPLIER_VERIFIED', 'SUPPLIER_REJECTED'], true)
            ? now()->subMinutes(10)
            : now()->subSeconds(30);

        $alreadyNotifiedRecently = false;
        foreach ($admins as $admin) {
            $existed = AppNotification::query()
                ->where('user_id', $admin->id)
                ->where('event_type', $eventType)
                ->where('title', $title)
                ->where('message', $message)
                ->where('created_at', '>=', $dedupeWindow)
                ->exists();
            if ($existed) {
                $alreadyNotifiedRecently = true;
            }

            $note = self::notifyUser($admin->id, $eventType, $title, $message, $severity, $actionUrl, $metadata, sendEmail: false);
            if ($primaryNotification === null) {
                $primaryNotification = $note;
            }
        }

        // Send a single email for this event strictly to the central Super Admin notification recipient
        if ($alreadyNotifiedRecently || ! in_array($eventType, self::SUPER_ADMIN_EMAIL_EVENTS, true)) {
            return;
        }

        $centralEmail = self::superAdminEmail();
        if (! $centralEmail) {
            Log::warning('PARTSPHERE Super Admin email notification skipped: partsphere.super_admin_email is not configured or invalid.', [
                'event_type' => $eventType,
            ]);
            if ($primaryNotification) {
                $primaryNotification->forceFill([
                    'email_delivery_status' => 'SKIPPED',
                    'email_error' => 'Central SUPER_ADMIN_EMAIL is not configured.',
                ])->save();
            }

            return;
        }

        if ($primaryNotification) {
            self::dispatchEmailSafely($primaryNotification, $centralEmail, 'PARTSPHERE Super Admin');
        } else {
            self::sendBrandedEmailSafely(
                toEmail: $centralEmail,
                recipientName: 'PARTSPHERE Super Admin',
                eventTitle: $title,
                eventMessage: $message,
                eventType: $eventType,
                severity: $severity,
                ctaUrl: $actionUrl
                    ? (Str::startsWith($actionUrl, ['http://', 'https://']) ? $actionUrl : rtrim((string) config('partsphere.frontend_url', 'http://localhost:5173'), '/').$actionUrl)
                    : rtrim((string) config('partsphere.frontend_url', 'http://localhost:5173'), '/'),
            );
        }
    }

    /**
     * Dispatch email without ever throwing or rolling back the calling business transaction.
     */
    private static function dispatchEmailSafely(
        AppNotification $notification,
        ?string $recipientEmailOverride = null,
        ?string $recipientNameOverride = null,
    ): void {
        try {
            if ($recipientEmailOverride !== null) {
                $toEmail = $recipientEmailOverride;
                $toName = $recipientNameOverride ?? 'PARTSPHERE User';
            } else {
                $user = User::query()->select(['id', 'name', 'email'])->find($notification->user_id);
                if (! $user || empty($user->email)) {
                    $notification->forceFill(['email_delivery_status' => 'SKIPPED', 'email_error' => 'Recipient email unavailable.'])->save();

                    return;
                }
                $toEmail = $user->email;
                $toName = $user->name;
            }

            $mailer = (string) config('mail.default', 'log');
            $frontendBase = rtrim((string) config('partsphere.frontend_url', config('services.partsphere.frontend_url', 'http://localhost:5173')), '/');
            $ctaUrl = $notification->action_url
                ? (Str::startsWith($notification->action_url, ['http://', 'https://']) ? $notification->action_url : $frontendBase.$notification->action_url)
                : $frontendBase;

            $ref = self::extractReferenceNumber($notification->message, $notification->metadata);
            $mailable = new PartsphereNotificationMail(
                recipientName: $toName,
                eventTitle: $notification->title,
                eventMessage: $notification->message,
                eventType: $notification->event_type,
                severity: $notification->severity,
                referenceNumber: $ref,
                details: array_filter([
                    'Event' => str_replace('_', ' ', $notification->event_type),
                    'Time' => now()->format('d M Y, h:i A'),
                ]),
                ctaUrl: $ctaUrl,
            );

            $queueEnabled = (bool) config('partsphere.mail_queue_enabled', config('services.partsphere.mail_queue_enabled', false))
                && config('queue.default') !== 'sync';

            if ($queueEnabled) {
                Mail::to($toEmail)->queue($mailable);
                $notification->forceFill(['email_delivery_status' => 'QUEUED'])->save();

                return;
            }

            Mail::to($toEmail)->send($mailable);
            $status = in_array($mailer, ['log', 'array'], true) ? 'LOGGED' : 'SENT';
            $notification->forceFill([
                'email_delivery_status' => $status,
                'email_sent_at' => now(),
                'email_error' => null,
            ])->save();
        } catch (Throwable $e) {
            // Log only safe summary without credentials, body, or personal documents.
            $safeError = Str::limit(preg_replace('/(password|secret|key)=\S+/i', '$1=[REDACTED]', $e->getMessage()) ?? 'Mail transport error.', 450);

            Log::warning('PARTSPHERE email delivery failed', [
                'notification_id' => $notification->id,
                'event_type' => $notification->event_type,
                'mailer' => config('mail.default'),
                'error' => $safeError,
            ]);

            $notification->forceFill([
                'email_delivery_status' => 'FAILED',
                'email_error' => $safeError,
            ])->save();
        }
    }

    /**
     * Send a branded HTML email to an external email address (e.g. Supplier with no login account)
     * or custom activation link without ever throwing or exposing secrets.
     */
    public static function sendBrandedEmailSafely(
        string $toEmail,
        string $recipientName,
        string $eventTitle,
        string $eventMessage,
        string $eventType,
        string $severity = 'info',
        ?string $ctaUrl = null,
        ?string $ctaLabel = null,
        array $details = [],
        ?string $exactSubject = null,
        ?string $pdfBinary = null,
        ?string $pdfFilename = null,
    ): array {
        if (trim($toEmail) === '') {
            return ['status' => 'SKIPPED', 'error' => 'No email address provided.'];
        }

        try {
            $mailer = (string) config('mail.default', 'log');
            $mailable = new PartsphereNotificationMail(
                recipientName: $recipientName,
                eventTitle: $eventTitle,
                eventMessage: $eventMessage,
                eventType: $eventType,
                severity: $severity,
                referenceNumber: null,
                details: array_merge(['Time' => now()->format('d M Y, h:i A')], $details),
                ctaUrl: $ctaUrl,
                ctaLabel: $ctaLabel,
                exactSubject: $exactSubject,
                pdfBinary: $pdfBinary,
                pdfFilename: $pdfFilename,
            );

            Mail::to($toEmail)->send($mailable);
            $status = in_array($mailer, ['log', 'array'], true) ? 'LOGGED' : 'SENT';

            return ['status' => $status, 'error' => null];
        } catch (Throwable $e) {
            $safeError = Str::limit(preg_replace('/(password|secret|key)=\S+/i', '$1=[REDACTED]', $e->getMessage()) ?? 'Mail transport error.', 450);
            Log::warning('PARTSPHERE direct email delivery failed', [
                'event_type' => $eventType,
                'mailer' => config('mail.default'),
                'error' => $safeError,
            ]);

            return ['status' => 'FAILED', 'error' => $safeError];
        }
    }

    private static function extractReferenceNumber(string $message, ?array $metadata): ?string
    {
        if (! empty($metadata['reference_number']) && is_string($metadata['reference_number'])) {
            return $metadata['reference_number'];
        }
        if (preg_match('/\b(PR|QT|ORD|PO|DSP|PS-PI|PS-INV)-[A-Z0-9-]+\b/', $message, $matches)) {
            return $matches[0];
        }

        return null;
    }
}
