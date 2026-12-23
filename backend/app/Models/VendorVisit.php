<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorVisit extends Model
{
    protected $fillable = [
        'vendor_id', 'scheduled_date', 'visited_date', 'identity_verified',
        'shop_existence_verified', 'parts_inspected', 'part_numbers_checked',
        'outcome', 'notes', 'conducted_by',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'visited_date' => 'date',
            'identity_verified' => 'boolean',
            'shop_existence_verified' => 'boolean',
            'parts_inspected' => 'boolean',
            'part_numbers_checked' => 'boolean',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function conductor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'conducted_by');
    }
}
