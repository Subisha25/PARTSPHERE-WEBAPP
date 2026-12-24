<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AccountActivationController extends Controller
{
    public function show(string $token): JsonResponse
    {
        $hash = hash('sha256', $token);
        $user = User::query()
            ->where('activation_token_hash', $hash)
            ->first();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'This activation link is invalid or has already been used.',
            ], 404);
        }

        if ($user->activation_token_expires_at && $user->activation_token_expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'This activation link has expired. Please contact PARTSPHERE Super Admin for a new link.',
            ], 410);
        }

        return response()->json([
            'success' => true,
            'message' => 'Activation link is valid.',
            'data' => [
                'name' => $user->name,
                'email' => $user->email,
                'expires_at' => $user->activation_token_expires_at?->toIso8601String(),
            ],
        ]);
    }

    public function activate(Request $request): JsonResponse
    {
        $v = $request->validate([
            'token' => ['required', 'string', 'min:20'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->mixedCase()->numbers()],
        ]);

        $hash = hash('sha256', $v['token']);
        $user = User::query()->where('activation_token_hash', $hash)->first();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or already-used activation link.',
            ], 404);
        }

        if ($user->activation_token_expires_at && $user->activation_token_expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'This activation link has expired. Please contact Super Admin.',
            ], 410);
        }

        $user->forceFill([
            'password' => Hash::make($v['password']),
            'is_active' => true,
            'must_change_password' => false,
            'password_changed_at' => now(),
            'activated_at' => now(),
            'activation_token_hash' => null,
            'activation_token_expires_at' => null,
        ])->save();

        // Revoke any stale tokens so technician signs in cleanly with their new password
        $user->tokens()->delete();

        AuditLogger::log('ACCOUNT_ACTIVATED', 'auth', "Technician account {$user->email} activated via secure link.", $user, User::class, $user->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Your account is now activated. You can sign in using your email and new password.',
            'data' => [
                'email' => $user->email,
            ],
        ]);
    }
}
