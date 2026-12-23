<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class VehicleVariant extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'vehicle_model_id', 'year_from', 'year_to', 'variant_name',
        'fuel_type', 'transmission', 'engine_code', 'is_active',
    ];

    protected function casts(): array
    {
        return ['year_from' => 'integer', 'year_to' => 'integer', 'is_active' => 'boolean'];
    }

    public function model(): BelongsTo
    {
        return $this->belongsTo(VehicleModel::class, 'vehicle_model_id');
    }
}
