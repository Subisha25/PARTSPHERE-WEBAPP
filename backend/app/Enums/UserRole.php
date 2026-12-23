<?php

namespace App\Enums;

enum UserRole: string
{
    case SUPER_ADMIN = 'SUPER_ADMIN';
    case TECHNICIAN = 'TECHNICIAN';
    case VENDOR = 'VENDOR';

    /**
     * Only SUPER_ADMIN and TECHNICIAN are permitted to authenticate.
     * Vendors are managed exclusively by Super Admin and have no login access.
     */
    public function canLogin(): bool
    {
        return match ($this) {
            self::SUPER_ADMIN, self::TECHNICIAN => true,
            self::VENDOR => false,
        };
    }
}
