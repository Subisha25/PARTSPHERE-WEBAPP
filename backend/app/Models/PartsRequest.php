<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class PartsRequest extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'request_number', 'technician_profile_id', 'equipment_name', 'category_name', 'subcategory_name',
        'brand', 'model_type', 'vehicle_brand_id', 'vehicle_model_id',
        'vehicle_variant_id', 'vehicle_brand_name', 'vehicle_model_name',
        'manufacturing_year', 'variant_name', 'engine_number', 'chassis_number',
        'urgency', 'expected_budget', 'remarks', 'delivery_address',
        'contact_name', 'contact_mobile', 'status', 'admin_notes',
        'assigned_to', 'reviewed_at', 'submission_mode', 'request_language',
        'voice_transcript', 'voice_recordings', 'ai_extraction', 'ai_provider',
        'client_request_key',
    ];

    protected function casts(): array
    {
        return [
            'manufacturing_year' => 'integer',
            'expected_budget' => 'decimal:2',
            'reviewed_at' => 'datetime',
            'voice_recordings' => 'array',
            'ai_extraction' => 'array',
        ];
    }

    public function technicianProfile(): BelongsTo
    {
        return $this->belongsTo(TechnicianProfile::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PartsRequestItem::class);
    }

    public function quotations(): HasMany
    {
        return $this->hasMany(Quotation::class)->latest('id');
    }

    public function purchaseOrders(): HasMany
    {
        return $this->hasMany(PurchaseOrder::class)->latest('id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class)->latest('id');
    }
}
