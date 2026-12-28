<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Quotation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'quotation_number', 'parts_request_id', 'technician_profile_id',
        'revision_number', 'parent_quotation_id', 'subtotal', 'gst_applicable', 'gstin', 'gst_total',
        'courier_charges', 'discount_amount', 'grand_total', 'valid_until',
        'status', 'terms_and_conditions', 'admin_notes',
        'technician_response_notes', 'sent_at', 'responded_at', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'revision_number' => 'integer',
            'subtotal' => 'decimal:2',
            'gst_applicable' => 'boolean',
            'gst_total' => 'decimal:2',
            'courier_charges' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'valid_until' => 'date',
            'sent_at' => 'datetime',
            'responded_at' => 'datetime',
        ];
    }

    public function partsRequest(): BelongsTo
    {
        return $this->belongsTo(PartsRequest::class);
    }

    public function technicianProfile(): BelongsTo
    {
        return $this->belongsTo(TechnicianProfile::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class);
    }

    public function order(): HasOne
    {
        return $this->hasOne(Order::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
