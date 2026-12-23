<?php

namespace App\Models;

use App\Enums\DocumentReviewStatus;
use App\Enums\DocumentType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TechnicianDocument extends Model
{
    protected $fillable = [
        'technician_profile_id',
        'document_type',
        'disk',
        'file_path',
        'original_name',
        'mime_type',
        'file_size',
        'sha256_hash',
        'capture_source',
        'metadata',
        'review_status',
        'review_notes',
        'reviewed_by',
        'reviewed_at',
    ];

    protected $hidden = [
        'file_path',
        'disk',
    ];

    protected function casts(): array
    {
        return [
            'document_type' => DocumentType::class,
            'review_status' => DocumentReviewStatus::class,
            'metadata' => 'array',
            'file_size' => 'integer',
            'reviewed_at' => 'datetime',
        ];
    }

    public function technicianProfile(): BelongsTo
    {
        return $this->belongsTo(TechnicianProfile::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
