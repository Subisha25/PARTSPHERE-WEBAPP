<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WarehouseStock extends Model
{
    protected $table = 'warehouse_stock';

    protected $fillable = [
        'part_id', 'rack_location', 'sku_batch', 'quantity_on_hand',
        'quantity_reserved', 'quantity_damaged', 'reorder_level',
        'average_cost_price', 'default_selling_price', 'condition_status',
        'last_inspected_at', 'updated_by',
    ];

    protected $appends = ['available_quantity'];

    protected function casts(): array
    {
        return [
            'quantity_on_hand' => 'integer',
            'quantity_reserved' => 'integer',
            'quantity_damaged' => 'integer',
            'reorder_level' => 'integer',
            'average_cost_price' => 'decimal:2',
            'default_selling_price' => 'decimal:2',
            'last_inspected_at' => 'datetime',
        ];
    }

    public function getAvailableQuantityAttribute(): int
    {
        return max(0, $this->quantity_on_hand - $this->quantity_reserved - $this->quantity_damaged);
    }

    public function part(): BelongsTo
    {
        return $this->belongsTo(Part::class);
    }
}
