<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    protected $fillable = [
        'invoice_number', 'invoice_type', 'order_id', 'technician_profile_id',
        'invoice_date', 'company_snapshot', 'buyer_snapshot', 'subtotal',
        'gst_applicable', 'gstin', 'gst_total', 'courier_charges', 'discount_amount', 'grand_total',
        'payment_status', 'packed_date', 'shipped_date', 'delivered_date',
        'courier_company', 'tracking_number', 'pdf_path', 'is_locked',
        'email_delivery_status', 'email_sent_at', 'email_error', 'generated_by',
    ];

    protected $hidden = ['pdf_path'];

    protected function casts(): array
    {
        return [
            'invoice_date' => 'date',
            'packed_date' => 'date',
            'shipped_date' => 'date',
            'delivered_date' => 'date',
            'company_snapshot' => 'array',
            'buyer_snapshot' => 'array',
            'subtotal' => 'decimal:2',
            'gst_applicable' => 'boolean',
            'gst_total' => 'decimal:2',
            'courier_charges' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'is_locked' => 'boolean',
            'email_sent_at' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function technicianProfile(): BelongsTo
    {
        return $this->belongsTo(TechnicianProfile::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }
}
