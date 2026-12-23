<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication is required.',
            ], 401);
        }

        // Vendors must never access authenticated APIs.
        if ($user->role === UserRole::VENDOR || ! $user->role->canLogin()) {
            return response()->json([
                'success' => false,
                'message' => 'Vendor accounts are not permitted to access this platform.',
            ], 403);
        }

        if (! in_array($user->role->value, $roles, true)) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to perform this action.',
            ], 403);
        }

        return $next($request);
    }
}
