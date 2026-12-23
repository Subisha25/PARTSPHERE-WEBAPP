<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PartsRequestItem extends Model
{
    protected $fillable = [
        'parts_request_id', 'part_category_id', 'matched_part_id',
        'part_name', 'brand', 'part_number', 'required_quantity',
        'condition_preference', 'description', 'photos', 'compatibility_verified',
    ];

    protected function casts(): array
    {
        return [
            'required_quantity' => 'integer',
            'photos' => 'array',
            'compatibility_verified' => 'boolean',
        ];
    }

    public function partsRequest(): BelongsTo
    {
        return $this->belongsTo(PartsRequest::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(PartCategory::class, 'part_category_id');
    }

    public function matchedPart(): BelongsTo
    {
        return $this->belongsTo(Part::class, 'matched_part_id');
    }
}
