<?php

namespace App\Enums;

enum DocumentType: string
{
    case WORKSHOP_FRONT = 'WORKSHOP_FRONT';
    case VISITING_CARD = 'VISITING_CARD';
    case IDENTITY_PROOF = 'IDENTITY_PROOF';
    case ADDRESS_PROOF = 'ADDRESS_PROOF';
    case LIVE_SELFIE = 'LIVE_SELFIE';

    /**
     * @return list<string>
     */
    public static function requiredValues(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }

    public function label(): string
    {
        return match ($this) {
            self::WORKSHOP_FRONT => 'Shop / Workshop Front Photo',
            self::VISITING_CARD => 'Visiting Card Photo',
            self::IDENTITY_PROOF => 'Identity Proof',
            self::ADDRESS_PROOF => 'Address Proof',
            self::LIVE_SELFIE => 'Live Selfie',
        };
    }

    public function allowsPdf(): bool
    {
        return match ($this) {
            self::IDENTITY_PROOF, self::ADDRESS_PROOF, self::VISITING_CARD => true,
            self::WORKSHOP_FRONT, self::LIVE_SELFIE => false,
        };
    }
}
