<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class VendorStock extends Model
{
    use SoftDeletes;

    protected $table = 'vendor_stock';

    protected $fillable = [
        'vendor_id', 'part_id', 'part_number', 'brand', 'compatible_vehicle',
        'available_quantity', 'purchase_price', 'last_verified_date',
        'part_photos', 'stock_status', 'notes', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'available_quantity' => 'integer',
            'purchase_price' => 'decimal:2',
            'last_verified_date' => 'date',
            'part_photos' => 'array',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function part(): BelongsTo
    {
        return $this->belongsTo(Part::class);
    }
}
