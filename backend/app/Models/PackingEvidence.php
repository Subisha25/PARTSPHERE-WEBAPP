<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackingEvidence extends Model
{
    protected $table = 'packing_evidence';

    protected $fillable = [
        'order_id', 'shipment_id', 'part_verified', 'part_number_verified',
        'quantity_verified', 'condition_verified', 'evidence_type', 'disk',
        'file_path', 'original_name', 'mime_type', 'file_size',
        'capture_source', 'notes', 'uploaded_by',
    ];

    protected $hidden = ['file_path', 'disk'];

    protected function casts(): array
    {
        return [
            'part_verified' => 'boolean',
            'part_number_verified' => 'boolean',
            'quantity_verified' => 'boolean',
            'condition_verified' => 'boolean',
            'file_size' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
