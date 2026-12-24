<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vendor extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'vendor_code', 'full_name', 'shop_name', 'mobile', 'alternate_mobile', 'email',
        'address', 'city', 'district', 'state', 'pincode', 'business_details',
        'business_type', 'products_supplied', 'categories_supplied', 'gstin',
        'status', 'application_source', 'physical_visit_date', 'admin_verification_notes', 'rejection_reason',
        'verified_at', 'verified_by', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'physical_visit_date' => 'date',
            'verified_at' => 'datetime',
        ];
    }

    public function documents(): HasMany
    {
        return $this->hasMany(VendorDocument::class)->latest('id');
    }

    public function visits(): HasMany
    {
        return $this->hasMany(VendorVisit::class)->latest('id');
    }

    public function stock(): HasMany
    {
        return $this->hasMany(VendorStock::class);
    }

    public function purchaseOrders(): HasMany
    {
        return $this->hasMany(PurchaseOrder::class)->latest('id');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function isVerified(): bool
    {
        return $this->status === 'VERIFIED';
    }
}
