<?php

namespace App\Models;

use App\Enums\VerificationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class TechnicianProfile extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'workshop_name',
        'workshop_address',
        'city',
        'district',
        'state',
        'pincode',
        'latitude',
        'longitude',
        'selected_address',
        'years_of_experience',
        'business_details',
        'gstin',
        'verification_status',
        'rejection_reason',
        'admin_notes',
        'submitted_at',
        'verified_at',
        'terms_accepted_at',
        'terms_version',
        'verified_by',
    ];

    protected function casts(): array
    {
        return [
            'verification_status' => VerificationStatus::class,
            'years_of_experience' => 'integer',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
            'submitted_at' => 'datetime',
            'verified_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(TechnicianDocument::class);
    }

    public function verifications(): HasMany
    {
        return $this->hasMany(TechnicianVerification::class)->latest('id');
    }

    public function isVerified(): bool
    {
        return $this->verification_status === VerificationStatus::VERIFIED;
    }
}
