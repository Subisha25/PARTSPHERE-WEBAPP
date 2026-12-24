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
        'part_category_id', 'category_name', 'subcategory_id', 'subcategory_name',
        'name', 'brand', 'part_number',
        'compatible_equipment', 'model_type', 'oem_number', 'hsn_code',
        'gst_rate', 'condition_type', 'unit', 'selling_price', 'purchase_price',
        'vendor_id', 'part_source', 'min_stock_alert', 'stock_status',
        'warranty_details', 'storage_location',
        'description', 'primary_photo_path', 'images', 'is_active', 'manually_disabled',
    ];

    protected function casts(): array
    {
        return [
            'gst_rate' => 'decimal:2',
            'selling_price' => 'decimal:2',
            'purchase_price' => 'decimal:2',
            'min_stock_alert' => 'integer',
            'images' => 'array',
            'is_active' => 'boolean',
            'manually_disabled' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(PartCategory::class, 'part_category_id');
    }

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(PartCategory::class, 'subcategory_id');
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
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
