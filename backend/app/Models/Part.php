<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Part extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'part_category_id', 'name', 'brand', 'part_number', 'oem_number',
        'hsn_code', 'gst_rate', 'condition_type', 'unit', 'description',
        'primary_photo_path', 'is_active',
    ];

    protected function casts(): array
    {
        return ['gst_rate' => 'decimal:2', 'is_active' => 'boolean'];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(PartCategory::class, 'part_category_id');
    }

    public function compatibilities(): HasMany
    {
        return $this->hasMany(PartCompatibility::class);
    }

    public function warehouseStock(): HasOne
    {
        return $this->hasOne(WarehouseStock::class);
    }

    public function vendorStocks(): HasMany
    {
        return $this->hasMany(VendorStock::class);
    }
}
