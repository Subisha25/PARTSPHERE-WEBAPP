<?php

namespace App\Policies;

use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Models\User;

class TechnicianPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isSuperAdmin();
    }

    public function view(User $user, TechnicianProfile $profile): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->isTechnician() && $profile->user_id === $user->id;
    }

    public function viewDocument(User $user, TechnicianDocument $document): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->isTechnician()
            && $document->technicianProfile
            && $document->technicianProfile->user_id === $user->id;
    }

    public function uploadDocument(User $user, TechnicianProfile $profile): bool
    {
        return $user->isTechnician()
            && $profile->user_id === $user->id
            && $profile->verification_status->allowsDocumentUpload();
    }

    public function review(User $user): bool
    {
        return $user->isSuperAdmin();
    }

    public function createPartsRequest(User $user): bool
    {
        return $user->isTechnician()
            && $user->technicianProfile !== null
            && $user->technicianProfile->isVerified();
    }
}
