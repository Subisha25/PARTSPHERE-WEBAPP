<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'order_number', 'quotation_id', 'parts_request_id',
        'technician_profile_id', 'subtotal', 'gst_applicable', 'gstin', 'gst_total', 'courier_charges',
        'discount_amount', 'grand_total', 'delivery_address', 'contact_name',
        'contact_mobile', 'status', 'payment_status', 'confirmed_at', 'packed_at',
        'payment_verified_at', 'payment_confirmed_at', 'payment_confirmed_by',
        'dispatched_at', 'shipped_at', 'delivered_at', 'technician_review',
        'completed_at', 'completed_by', 'cancelled_at', 'cancellation_reason',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'gst_applicable' => 'boolean',
            'gst_total' => 'decimal:2',
            'courier_charges' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'confirmed_at' => 'datetime',
            'packed_at' => 'datetime',
            'payment_verified_at' => 'datetime',
            'payment_confirmed_at' => 'datetime',
            'dispatched_at' => 'datetime',
            'shipped_at' => 'datetime',
            'delivered_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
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
        return $this->hasMany(OrderItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->latest('id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class)->latest('id');
    }

    public function shipment(): HasOne
    {
        return $this->hasOne(Shipment::class)->latestOfMany();
    }

    public function packingEvidence(): HasMany
    {
        return $this->hasMany(PackingEvidence::class)->latest('id');
    }

    public function deliveryEvidence(): HasMany
    {
        return $this->hasMany(DeliveryEvidence::class)->latest('id');
    }

    public function disputes(): HasMany
    {
        return $this->hasMany(Dispute::class)->latest('id');
    }
}
