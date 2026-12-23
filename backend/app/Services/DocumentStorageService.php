<?php

namespace App\Services;

use App\Enums\DocumentReviewStatus;
use App\Enums\DocumentType;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentStorageService
{
    private const DISK = 'private';

    private const ALLOWED_MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'application/pdf' => 'pdf',
    ];

    private const BLOCKED_EXTENSIONS = [
        'php', 'phtml', 'phar', 'php3', 'php4', 'php5', 'php7', 'php8',
        'exe', 'bat', 'cmd', 'sh', 'bash', 'ps1', 'vbs', 'js', 'mjs',
        'html', 'htm', 'svg', 'xml', 'jar', 'dll', 'so', 'py', 'rb', 'pl',
    ];

    /**
     * Store a technician verification document securely on the private disk.
     */
    public function storeTechnicianDocument(
        TechnicianProfile $profile,
        DocumentType $type,
        UploadedFile $file,
        string $captureSource = 'UPLOAD',
        ?array $metadata = null,
    ): TechnicianDocument {
        $originalExt = strtolower($file->getClientOriginalExtension());
        if (in_array($originalExt, self::BLOCKED_EXTENSIONS, true)) {
            throw new InvalidArgumentException('Executable or script files are strictly prohibited.');
        }

        $detectedMime = (string) ($file->getMimeType() ?: '');
        if (! isset(self::ALLOWED_MIME_EXTENSIONS[$detectedMime])) {
            throw new InvalidArgumentException('Unsupported file MIME type. Allowed: JPG, PNG, WEBP, PDF.');
        }

        if (! $type->allowsPdf() && $detectedMime === 'application/pdf') {
            throw new InvalidArgumentException("{$type->label()} must be an image (JPG, PNG, or WEBP).");
        }

        $safeExtension = self::ALLOWED_MIME_EXTENSIONS[$detectedMime];
        $safeFilename = Str::uuid()->toString().'.'.$safeExtension;
        $directory = "technicians/{$profile->id}";

        $storedPath = $file->storeAs($directory, $safeFilename, self::DISK);
        if (! $storedPath) {
            throw new InvalidArgumentException('Failed to persist document to private storage.');
        }

        $realPath = $file->getRealPath();
        $sha256 = $realPath && is_file($realPath) ? hash_file('sha256', $realPath) : null;

        // Replace previous document of the same type cleanly while keeping private disk tidy.
        $existing = TechnicianDocument::query()
            ->where('technician_profile_id', $profile->id)
            ->where('document_type', $type->value)
            ->first();

        if ($existing) {
            if ($existing->file_path && Storage::disk($existing->disk ?: self::DISK)->exists($existing->file_path)) {
                Storage::disk($existing->disk ?: self::DISK)->delete($existing->file_path);
            }

            $existing->forceFill([
                'disk' => self::DISK,
                'file_path' => $storedPath,
                'original_name' => $this->sanitizeOriginalName($file->getClientOriginalName(), $safeExtension),
                'mime_type' => $detectedMime,
                'file_size' => (int) $file->getSize(),
                'sha256_hash' => $sha256,
                'capture_source' => $captureSource === 'CAMERA' ? 'CAMERA' : 'UPLOAD',
                'metadata' => $metadata,
                'review_status' => DocumentReviewStatus::PENDING,
                'review_notes' => null,
                'reviewed_by' => null,
                'reviewed_at' => null,
            ])->save();

            return $existing->fresh();
        }

        return TechnicianDocument::query()->create([
            'technician_profile_id' => $profile->id,
            'document_type' => $type,
            'disk' => self::DISK,
            'file_path' => $storedPath,
            'original_name' => $this->sanitizeOriginalName($file->getClientOriginalName(), $safeExtension),
            'mime_type' => $detectedMime,
            'file_size' => (int) $file->getSize(),
            'sha256_hash' => $sha256,
            'capture_source' => $captureSource === 'CAMERA' ? 'CAMERA' : 'UPLOAD',
            'metadata' => $metadata,
            'review_status' => DocumentReviewStatus::PENDING,
        ]);
    }

    /**
     * Stream a private document with strict security headers.
     */
    public function streamDocument(TechnicianDocument $document, bool $download = false): StreamedResponse
    {
        $disk = Storage::disk($document->disk ?: self::DISK);

        abort_unless($disk->exists($document->file_path), 404, 'Document file not found in private storage.');

        $disposition = $download ? 'attachment' : 'inline';
        $safeName = str_replace(['"', "\r", "\n", '/', '\\'], '_', $document->original_name);

        return $disk->response($document->file_path, $safeName, [
            'Content-Type' => $document->mime_type,
            'Content-Disposition' => "{$disposition}; filename=\"{$safeName}\"",
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    private function sanitizeOriginalName(string $name, string $fallbackExt): string
    {
        $clean = preg_replace('/[^A-Za-z0-9._-]+/', '_', basename($name)) ?? '';
        $clean = trim($clean, '._');
        if ($clean === '') {
            return 'document.'.$fallbackExt;
        }

        return Str::limit($clean, 150, '');
    }
}
