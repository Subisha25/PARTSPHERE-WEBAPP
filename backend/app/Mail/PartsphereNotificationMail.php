<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PartsphereNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        public readonly string $recipientName,
        public readonly string $eventTitle,
        public readonly string $eventMessage,
        public readonly string $eventType,
        public readonly string $severity = 'info',
        public readonly ?string $referenceNumber = null,
        public readonly array $details = [],
        public readonly ?string $ctaUrl = null,
        public readonly string $ctaLabel = 'Open PARTSPHERE Dashboard',
    ) {}

    public function envelope(): Envelope
    {
        $prefix = 'PARTSPHERE';
        $subject = $this->referenceNumber
            ? "[{$prefix}] {$this->eventTitle} ({$this->referenceNumber})"
            : "[{$prefix}] {$this->eventTitle}";

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.notification',
            with: [
                'recipientName' => $this->recipientName,
                'eventTitle' => $this->eventTitle,
                'eventMessage' => $this->eventMessage,
                'eventType' => $this->eventType,
                'severity' => $this->severity,
                'referenceNumber' => $this->referenceNumber,
                'details' => $this->details,
                'ctaUrl' => $this->ctaUrl ?: config('services.partsphere.frontend_url', 'http://localhost:5173'),
                'ctaLabel' => $this->ctaLabel,
            ],
        );
    }
}
