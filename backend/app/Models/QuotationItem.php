<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuotationItem extends Model
{
    protected $fillable = [
        'quotation_id', 'parts_request_item_id', 'part_id', 'part_name',
        'brand', 'part_number', 'compatibility_details', 'actual_part_photos',
        'quantity', 'unit_price', 'gst_rate', 'gst_amount', 'line_total',
        'source_type',
    ];

    protected function casts(): array
    {
        return [
            'actual_part_photos' => 'array',
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'gst_rate' => 'decimal:2',
            'gst_amount' => 'decimal:2',
            'line_total' => 'decimal:2',
        ];
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }

    public function part(): BelongsTo
    {
        return $this->belongsTo(Part::class);
    }
}
