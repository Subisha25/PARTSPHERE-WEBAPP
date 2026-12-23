<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OtpVerification extends Model
{
    protected $fillable = [
        'mobile',
        'purpose',
        'otp_hash',
        'expires_at',
        'attempts',
        'max_attempts',
        'resend_available_at',
        'verified_at',
        'verification_token_hash',
        'verification_token_expires_at',
        'consumed_at',
        'provider',
        'delivery_status',
        'ip_address',
    ];

    protected $hidden = [
        'otp_hash',
        'verification_token_hash',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'resend_available_at' => 'datetime',
            'verified_at' => 'datetime',
            'verification_token_expires_at' => 'datetime',
            'consumed_at' => 'datetime',
            'attempts' => 'integer',
            'max_attempts' => 'integer',
        ];
    }

    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    public function hasExceededAttempts(): bool
    {
        return $this->attempts >= $this->max_attempts;
    }
}
