<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProfileAndSecurityController extends Controller
{
    public function __construct(private readonly PrivateMediaService $mediaService) {}

    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'success' => true,
            'message' => 'Profile retrieved.',
            'data' => $this->formatProfile($user),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'mobile' => ['required', 'string', 'regex:/^\d{10}$/', Rule::unique('users', 'mobile')->ignore($user->id)],
            'current_password' => ['nullable', 'string'],
        ], [
            'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
        ]);

        $newEmail = strtolower(trim($validated['email']));
        $newMobile = trim($validated['mobile']);
        $sensitiveChange = $newEmail !== strtolower($user->email) || $newMobile !== (string) $user->mobile;

        if ($sensitiveChange) {
            if (empty($validated['current_password']) || ! Hash::check($validated['current_password'], $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Current password is required to change your email or mobile number.',
                    'errors' => [
                        'current_password' => ['Enter your valid current password to confirm email/mobile changes.'],
                    ],
                ], 422);
            }
        }

        $oldEmail = $user->email;
        $user->forceFill([
            'name' => trim($validated['name']),
            'email' => $newEmail,
            'mobile' => $newMobile,
        ])->save();

        AuditLogger::log(
            action: 'PROFILE_UPDATED',
            module: 'profile',
            description: "Updated profile details for {$user->email}.",
            actor: $user,
            entityType: User::class,
            entityId: $user->id,
            metadata: $sensitiveChange ? ['email_changed' => $oldEmail !== $newEmail, 'mobile_changed' => true] : null,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully.',
            'data' => $this->formatProfile($user->fresh()),
        ]);
    }

    public function uploadPhoto(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $request->validate([
            'photo' => ['required', 'file', 'max:3072', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp'],
        ], [
            'photo.max' => 'Profile photo must not exceed 3 MB.',
        ]);

        try {
            $stored = $this->mediaService->store($request->file('photo'), "avatars/{$user->id}", 'image');
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        if ($user->profile_photo_path && Storage::disk(PrivateMediaService::DISK)->exists($user->profile_photo_path)) {
            Storage::disk(PrivateMediaService::DISK)->delete($user->profile_photo_path);
        }

        $user->forceFill(['profile_photo_path' => $stored['file_path']])->save();

        AuditLogger::log('PROFILE_PHOTO_UPDATED', 'profile', "Updated profile photo for {$user->email}.", $user, User::class, $user->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Profile photo updated.',
            'data' => $this->formatProfile($user->fresh()),
        ]);
    }

    public function deletePhoto(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->profile_photo_path && Storage::disk(PrivateMediaService::DISK)->exists($user->profile_photo_path)) {
            Storage::disk(PrivateMediaService::DISK)->delete($user->profile_photo_path);
        }

        $user->forceFill(['profile_photo_path' => null])->save();
        AuditLogger::log('PROFILE_PHOTO_REMOVED', 'profile', "Removed profile photo for {$user->email}.", $user, User::class, $user->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Profile photo removed.',
            'data' => $this->formatProfile($user->fresh()),
        ]);
    }

    public function streamPhoto(Request $request): StreamedResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($user->profile_photo_path, 404, 'No profile photo uploaded.');

        $ext = strtolower(pathinfo($user->profile_photo_path, PATHINFO_EXTENSION) ?: 'jpg');
        $mime = match ($ext) {
            'png' => 'image/png',
            'webp' => 'image/webp',
            default => 'image/jpeg',
        };

        return $this->mediaService->stream($user->profile_photo_path, "profile.{$ext}", $mime);
    }

    public function changePassword(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'confirmed', 'different:current_password', Password::min(8)->mixedCase()->numbers()],
        ], [
            'new_password.different' => 'New password must be different from your current password.',
        ]);

        if (! Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Current password is incorrect.',
                'errors' => ['current_password' => ['The provided current password does not match our records.']],
            ], 422);
        }

        $user->forceFill([
            'password' => Hash::make($validated['new_password']),
            'must_change_password' => false,
            'password_changed_at' => now(),
        ])->save();

        // Revoke all other Sanctum tokens while keeping current session active
        $currentTokenId = $user->currentAccessToken()?->id;
        if ($currentTokenId) {
            $user->tokens()->where('id', '!=', $currentTokenId)->delete();
        }

        // Never log passwords or hashes!
        AuditLogger::log(
            action: 'PASSWORD_CHANGED',
            module: 'profile',
            description: "Password changed for {$user->email}. Other active sessions revoked.",
            actor: $user,
            entityType: User::class,
            entityId: $user->id,
            request: $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Password changed successfully. All other active sessions have been signed out.',
            'data' => $this->formatProfile($user->fresh()),
        ]);
    }

    public function security(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $currentTokenId = $user->currentAccessToken()?->id;

        $sessions = $user->tokens()->latest('last_used_at')->get()->map(fn ($token) => [
            'id' => $token->id,
            'name' => $token->name,
            'is_current' => $currentTokenId === $token->id,
            'last_used_at' => $token->last_used_at?->toIso8601String(),
            'created_at' => $token->created_at?->toIso8601String(),
        ])->values();

        $loginHistory = AuditLog::query()
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhere(function ($sq) use ($user) {
                        $sq->where('action', 'AUTH_LOGIN_FAILED')
                            ->where('description', 'like', "%{$user->email}%");
                    });
            })
            ->whereIn('action', ['AUTH_LOGIN_SUCCESS', 'AUTH_LOGIN_FAILED', 'AUTH_LOGOUT', 'PASSWORD_CHANGED'])
            ->latest('id')
            ->limit(25)
            ->get()
            ->map(fn (AuditLog $log) => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'created_at' => $log->created_at?->toIso8601String(),
            ])->values();

        return response()->json([
            'success' => true,
            'message' => 'Account security overview retrieved.',
            'data' => [
                'last_login_at' => $user->last_login_at?->toIso8601String(),
                'password_changed_at' => $user->password_changed_at?->toIso8601String(),
                'must_change_password' => (bool) $user->must_change_password,
                'sessions' => $sessions,
                'login_history' => $loginHistory,
            ],
        ]);
    }

    public function logoutOtherSessions(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $currentTokenId = $user->currentAccessToken()?->id;

        $revoked = $currentTokenId
            ? $user->tokens()->where('id', '!=', $currentTokenId)->delete()
            : 0;

        AuditLogger::log('SESSIONS_REVOKED_OTHERS', 'profile', "Signed out {$revoked} other session(s) for {$user->email}.", $user, User::class, $user->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => "Signed out {$revoked} other active session(s).",
            'data' => ['revoked_count' => $revoked],
        ]);
    }

    private function formatProfile(User $user): array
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
        ];
    }
}
