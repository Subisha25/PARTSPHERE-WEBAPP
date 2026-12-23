<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;

class AuditLogger
{
    public static function log(
        string $action,
        string $module,
        ?string $description = null,
        ?User $actor = null,
        ?string $entityType = null,
        string|int|null $entityId = null,
        ?array $metadata = null,
        ?Request $request = null,
    ): AuditLog {
        $req = $request ?? request();
        $user = $actor ?? ($req?->user() instanceof User ? $req->user() : null);

        return AuditLog::create([
            'user_id' => $user?->id,
            'user_name' => $user?->name,
            'user_role' => $user?->role?->value,
            'action' => $action,
            'module' => $module,
            'entity_type' => $entityType,
            'entity_id' => $entityId !== null ? (string) $entityId : null,
            'description' => $description,
            'ip_address' => $req?->ip(),
            'user_agent' => $req?->userAgent(),
            'metadata' => $metadata,
        ]);
    }
}
