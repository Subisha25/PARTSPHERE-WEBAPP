<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTechnicianVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isTechnician()) {
            return response()->json([
                'success' => false,
                'message' => 'Only verified technicians may perform this action.',
            ], 403);
        }

        $profile = $user->technicianProfile;

        if (! $profile || ! $profile->isVerified()) {
            $status = $profile?->verification_status?->value ?? 'PENDING';

            return response()->json([
                'success' => false,
                'message' => "Your technician account is currently {$status}. Only VERIFIED technicians can create or manage parts requests.",
                'data' => [
                    'verification_status' => $status,
                    'can_request_parts' => false,
                ],
            ], 403);
        }

        return $next($request);
    }
}
