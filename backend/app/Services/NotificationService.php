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
     * Events that trigger branded HTML email notifications.
     */
    private const EMAIL_EVENTS = [
        'TECHNICIAN_REGISTERED',
        'TECHNICIAN_SUBMITTED_FOR_REVIEW',
        'TECHNICIAN_APPROVED',
        'TECHNICIAN_REJECTED',
        'MORE_INFO_REQUESTED',
        'PARTS_REQUEST_SUBMITTED',
        'QUOTATION_RECEIVED',
        'QUOTATION_ACCEPTED',
        'ORDER_CONFIRMED',
        'PAYMENT_SUBMITTED',
        'PAYMENT_VERIFIED',
        'PAYMENT_REJECTED',
        'ORDER_DISPATCHED',
        'DELIVERY_CONFIRMED',
        'DISPUTE_CREATED',
        'DISPUTE_UPDATED',
        'VENDOR_APPLICATION_SUBMITTED',
        'SUPPLIER_APPLICATION_SUBMITTED',
        'SUPPLIER_VERIFIED',
        'SUPPLIER_REJECTED',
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
        // Prevent duplicate notifications from rapid retries within 30 seconds.
        $recentDuplicate = AppNotification::query()
            ->where('user_id', $userId)
            ->where('event_type', $eventType)
            ->where('title', $title)
            ->where('message', $message)
            ->where('created_at', '>=', now()->subSeconds(30))
            ->first();

        if ($recentDuplicate) {
            return $recentDuplicate;
        }

        $shouldEmail = $sendEmail && in_array($eventType, self::EMAIL_EVENTS, true);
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

        foreach ($admins as $admin) {
            self::notifyUser($admin->id, $eventType, $title, $message, $severity, $actionUrl, $metadata);
        }
    }

    /**
     * Dispatch email without ever throwing or rolling back the calling business transaction.
     */
    private static function dispatchEmailSafely(AppNotification $notification): void
    {
        try {
            $user = User::query()->select(['id', 'name', 'email'])->find($notification->user_id);
            if (! $user || empty($user->email)) {
                $notification->forceFill(['email_delivery_status' => 'SKIPPED', 'email_error' => 'Recipient email unavailable.'])->save();

                return;
            }

            $mailer = (string) config('mail.default', 'log');
            $frontendBase = rtrim((string) config('services.partsphere.frontend_url', 'http://localhost:5173'), '/');
            $ctaUrl = $notification->action_url
                ? (Str::startsWith($notification->action_url, ['http://', 'https://']) ? $notification->action_url : $frontendBase.$notification->action_url)
                : $frontendBase;

            $ref = self::extractReferenceNumber($notification->message, $notification->metadata);
            $mailable = new PartsphereNotificationMail(
                recipientName: $user->name,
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

            $queueEnabled = (bool) config('services.partsphere.mail_queue_enabled', false)
                && config('queue.default') !== 'sync';

            if ($queueEnabled) {
                Mail::to($user->email)->queue($mailable);
                $notification->forceFill(['email_delivery_status' => 'QUEUED'])->save();

                return;
            }

            Mail::to($user->email)->send($mailable);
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
