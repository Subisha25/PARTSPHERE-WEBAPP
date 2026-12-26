<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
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
        public readonly ?string $ctaLabel = null,
        public readonly ?string $exactSubject = null,
        public readonly ?string $pdfBinary = null,
        public readonly ?string $pdfFilename = null,
    ) {}

    public function attachments(): array
    {
        if ($this->pdfBinary === null || $this->pdfBinary === '') {
            return [];
        }

        return [
            Attachment::fromData(fn () => $this->pdfBinary, $this->pdfFilename ?: 'invoice.pdf')
                ->withMime('application/pdf'),
        ];
    }

    public function envelope(): Envelope
    {
        if ($this->exactSubject) {
            return new Envelope(subject: $this->exactSubject);
        }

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
                // ONLY render a CTA button when an explicit URL was passed by the caller!
                'ctaUrl' => $this->ctaUrl,
                'ctaLabel' => $this->ctaLabel ?: 'Open PARTSPHERE',
            ],
        );
    }
}
