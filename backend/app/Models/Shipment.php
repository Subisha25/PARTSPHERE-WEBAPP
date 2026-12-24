<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    protected $fillable = [
        'order_id', 'courier_company', 'tracking_number', 'dispatch_date',
        'estimated_delivery_date', 'actual_delivery_date', 'status', 'notes',
        'dispatched_by',
    ];

    protected function casts(): array
    {
        return [
            'dispatch_date' => 'date',
            'estimated_delivery_date' => 'date',
            'actual_delivery_date' => 'date',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function dispatcher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dispatched_by');
    }
}
