<?php

namespace App\Enums;

enum VerificationStatus: string
{
    case PENDING = 'PENDING';
    case UNDER_REVIEW = 'UNDER_REVIEW';
    case MORE_INFO_REQUIRED = 'MORE_INFO_REQUIRED';
    case VERIFIED = 'VERIFIED';
    case REJECTED = 'REJECTED';
    case SUSPENDED = 'SUSPENDED';

    public function canRequestParts(): bool
    {
        return $this === self::VERIFIED;
    }

    public function allowsDocumentUpload(): bool
    {
        return in_array($this, [
            self::PENDING,
            self::MORE_INFO_REQUIRED,
        ], true);
    }

    /**
     * @return list<self>
     */
    public function allowedAdminTransitions(): array
    {
        return match ($this) {
            self::PENDING => [
                self::UNDER_REVIEW,
                self::MORE_INFO_REQUIRED,
                self::VERIFIED,
                self::REJECTED,
                self::SUSPENDED,
            ],
            self::UNDER_REVIEW => [
                self::MORE_INFO_REQUIRED,
                self::VERIFIED,
                self::REJECTED,
                self::SUSPENDED,
            ],
            self::MORE_INFO_REQUIRED => [
                self::UNDER_REVIEW,
                self::VERIFIED,
                self::REJECTED,
                self::SUSPENDED,
            ],
            self::VERIFIED => [
                self::SUSPENDED,
                self::MORE_INFO_REQUIRED,
            ],
            self::REJECTED => [
                self::UNDER_REVIEW,
            ],
            self::SUSPENDED => [
                self::UNDER_REVIEW,
                self::VERIFIED,
            ],
        };
    }

    public function canAdminTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedAdminTransitions(), true);
    }

    public function requiresReason(): bool
    {
        return in_array($this, [
            self::REJECTED,
            self::MORE_INFO_REQUIRED,
            self::SUSPENDED,
        ], true);
    }
}
