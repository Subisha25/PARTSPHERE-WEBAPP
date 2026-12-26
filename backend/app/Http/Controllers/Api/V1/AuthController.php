<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $email = strtolower(trim($request->validated('email')));
        $password = $request->validated('password');
        $deviceName = $request->validated('device_name') ?: 'partsphere-web';

        /** @var User|null $user */
        $user = User::query()
            ->with('technicianProfile')
            ->whereRaw('LOWER(email) = ?', [$email])
            ->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            AuditLogger::log(
                action: 'AUTH_LOGIN_FAILED',
                module: 'auth',
                description: "Failed login attempt for {$email}",
                metadata: ['email' => $email],
                request: $request,
            );

            return response()->json([
                'success' => false,
                'message' => 'Invalid email or password.',
            ], 401);
        }

        if ($user->role === UserRole::VENDOR || ! $user->role->canLogin()) {
            AuditLogger::log(
                action: 'AUTH_VENDOR_LOGIN_BLOCKED',
                module: 'auth',
                description: 'Blocked login attempt on non-login VENDOR role account.',
                actor: $user,
                entityType: User::class,
                entityId: $user->id,
                request: $request,
            );

            return response()->json([
                'success' => false,
                'message' => 'Vendor profiles do not have login access.',
            ], 403);
        }

        if (! $user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'This account is currently inactive. Contact Super Admin.',
            ], 403);
        }

        if ($user->role === UserRole::TECHNICIAN) {
            $status = $user->technicianProfile?->verification_status?->value ?? 'PENDING';
            if ($status !== 'VERIFIED') {
                $msg = match ($status) {
                    'REJECTED' => 'Your technician registration was rejected. Contact Super Admin.',
                    'SUSPENDED' => 'Your technician account has been suspended. Contact Super Admin.',
                    default => 'Your account is waiting for Super Admin approval.',
                };

                return response()->json([
                    'success' => false,
                    'message' => $msg,
                ], 403);
            }
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $abilities = $user->isSuperAdmin() ? ['admin:*'] : ['technician:*'];
        $token = $user->createToken($deviceName, $abilities)->plainTextToken;

        AuditLogger::log(
            action: 'AUTH_LOGIN_SUCCESS',
            module: 'auth',
            description: "User {$user->email} signed in successfully.",
            actor: $user,
            entityType: User::class,
            entityId: $user->id,
            metadata: ['device_name' => $deviceName],
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Signed in successfully.',
            'data' => [
                'token' => $token,
                'user' => $this->formatUser($user),
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user()->load('technicianProfile');

        return response()->json([
            'success' => true,
            'message' => 'Authenticated user retrieved.',
            'data' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->currentAccessToken()?->delete();

        AuditLogger::log(
            action: 'AUTH_LOGOUT',
            module: 'auth',
            description: "User {$user->email} signed out.",
            actor: $user,
            entityType: User::class,
            entityId: $user->id,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Signed out successfully.',
            'data' => null,
        ]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'mobile' => $user->mobile,
            'role' => $user->role->value,
            'is_active' => $user->is_active,
            'has_profile_photo' => ! empty($user->profile_photo_path),
            'must_change_password' => (bool) $user->must_change_password,
            'password_changed_at' => $user->password_changed_at?->toIso8601String(),
            'last_login_at' => $user->last_login_at?->toIso8601String(),
            'created_at' => $user->created_at?->toIso8601String(),
            'unread_notifications_count' => $user->appNotifications()->whereNull('read_at')->count(),
            'technician_profile' => $user->technicianProfile ? [
                'id' => $user->technicianProfile->id,
                'workshop_name' => $user->technicianProfile->workshop_name,
                'city' => $user->technicianProfile->city,
                'state' => $user->technicianProfile->state,
                'verification_status' => $user->technicianProfile->verification_status->value,
                'rejection_reason' => $user->technicianProfile->rejection_reason,
                'verified_at' => $user->technicianProfile->verified_at?->toIso8601String(),
            ] : null,
        ];
    }
}
