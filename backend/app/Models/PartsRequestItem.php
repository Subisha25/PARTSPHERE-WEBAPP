<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PartsRequestItem extends Model
{
    protected $fillable = [
        'parts_request_id', 'part_category_id', 'equipment_name', 'category_name', 'subcategory_name',
        'model_type', 'matched_part_id', 'is_manual_part', 'part_name', 'brand', 'part_number',
        'required_quantity', 'expected_budget', 'condition_preference',
        'description', 'photos', 'ai_suggested_fields', 'voice_notes', 'compatibility_verified',
    ];

    protected function casts(): array
    {
        return [
            'required_quantity' => 'integer',
            'expected_budget' => 'decimal:2',
            'photos' => 'array',
            'ai_suggested_fields' => 'array',
            'voice_notes' => 'array',
            'compatibility_verified' => 'boolean',
            'is_manual_part' => 'boolean',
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
