<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PrivateMediaService
{
    public const DISK = 'private';

    private const IMAGE_MIMES = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    private const DOC_MIMES = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
        'application/pdf' => 'pdf',
    ];

    private const VIDEO_MIMES = [
        'video/mp4' => 'mp4',
        'video/webm' => 'webm',
        'video/quicktime' => 'mov',
    ];

    private const AUDIO_MIMES = [
        'audio/webm' => 'webm',
        'video/webm' => 'webm',
        'audio/ogg' => 'ogg',
        'application/ogg' => 'ogg',
        'audio/mpeg' => 'mp3',
        'audio/mp3' => 'mp3',
        'audio/wav' => 'wav',
        'audio/x-wav' => 'wav',
        'audio/mp4' => 'm4a',
        'audio/x-m4a' => 'm4a',
        'audio/aac' => 'aac',
    ];

    private const BLOCKED_EXTENSIONS = [
        'php', 'phtml', 'phar', 'php3', 'php4', 'php5', 'php7', 'php8',
        'exe', 'bat', 'cmd', 'sh', 'bash', 'ps1', 'vbs', 'js', 'mjs',
        'html', 'htm', 'svg', 'xml', 'jar', 'dll', 'so', 'py', 'rb', 'pl',
    ];

    /**
     * @return array{disk: string, file_path: string, original_name: string, mime_type: string, file_size: int}
     */
    public function store(UploadedFile $file, string $directory, string $mode = 'doc'): array
    {
        $ext = strtolower($file->getClientOriginalExtension());
        if (in_array($ext, self::BLOCKED_EXTENSIONS, true)) {
            throw new InvalidArgumentException('Executable or script files are strictly prohibited.');
        }

        $mimeMap = match ($mode) {
            'image' => self::IMAGE_MIMES,
            'video' => self::VIDEO_MIMES,
            'audio' => self::AUDIO_MIMES,
            'media' => array_merge(self::IMAGE_MIMES, self::VIDEO_MIMES),
            'all' => array_merge(self::DOC_MIMES, self::VIDEO_MIMES, self::AUDIO_MIMES),
            default => self::DOC_MIMES,
        };

        $detectedMime = (string) ($file->getMimeType() ?: '');
        if (! isset($mimeMap[$detectedMime])) {
            throw new InvalidArgumentException("Unsupported file type ({$detectedMime}) for {$mode} upload.");
        }

        $safeExt = $mimeMap[$detectedMime];
        $filename = Str::uuid()->toString().'.'.$safeExt;
        $storedPath = $file->storeAs(trim($directory, '/'), $filename, self::DISK);

        if (! $storedPath) {
            throw new InvalidArgumentException('Unable to save file to private storage.');
        }

        $original = preg_replace('/[^A-Za-z0-9._-]+/', '_', basename($file->getClientOriginalName())) ?: "file.{$safeExt}";

        return [
            'disk' => self::DISK,
            'file_path' => $storedPath,
            'original_name' => Str::limit(trim($original, '._'), 150, ''),
            'mime_type' => $detectedMime,
            'file_size' => (int) $file->getSize(),
        ];
    }

    public function stream(string $path, string $originalName, string $mimeType, bool $download = false): StreamedResponse
    {
        $disk = Storage::disk(self::DISK);
        abort_unless($disk->exists($path), 404, 'Requested private file was not found.');

        $safeName = str_replace(['"', "\r", "\n", '/', '\\'], '_', $originalName);
        $disposition = $download ? 'attachment' : 'inline';

        return $disk->response($path, $safeName, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => "{$disposition}; filename=\"{$safeName}\"",
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }
}
