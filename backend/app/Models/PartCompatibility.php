<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PartCompatibility extends Model
{
    protected $fillable = [
        'part_id', 'vehicle_brand_id', 'vehicle_model_id', 'vehicle_variant_id',
        'year_from', 'year_to', 'engine_compatibility', 'chassis_compatibility',
        'fitment_notes', 'is_verified', 'verified_by',
    ];

    protected function casts(): array
    {
        return ['is_verified' => 'boolean', 'year_from' => 'integer', 'year_to' => 'integer'];
    }

    public function part(): BelongsTo
    {
        return $this->belongsTo(Part::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(VehicleBrand::class, 'vehicle_brand_id');
    }

    public function model(): BelongsTo
    {
        return $this->belongsTo(VehicleModel::class, 'vehicle_model_id');
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(VehicleVariant::class, 'vehicle_variant_id');
    }
}
