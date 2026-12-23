<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeliveryEvidence extends Model
{
    protected $table = 'delivery_evidence';

    protected $fillable = [
        'order_id', 'shipment_id', 'technician_profile_id', 'evidence_type',
        'disk', 'file_path', 'original_name', 'mime_type', 'file_size',
        'quantity_ok', 'condition_ok', 'receipt_confirmed', 'notes', 'confirmed_at',
    ];

    protected $hidden = ['file_path', 'disk'];

    protected function casts(): array
    {
        return [
            'quantity_ok' => 'boolean',
            'condition_ok' => 'boolean',
            'receipt_confirmed' => 'boolean',
            'confirmed_at' => 'datetime',
            'file_size' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
