<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TechnicianDashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user()->load('technicianProfile');
        $profile = $user->technicianProfile;

        $counts = [
            'parts_requests' => 0,
            'active_quotations' => 0,
            'active_orders' => 0,
            'pending_payments' => 0,
            'dispatched_orders' => 0,
        ];

        if ($profile) {
            $counts = [
                'parts_requests' => DB::table('parts_requests')
                    ->where('technician_profile_id', $profile->id)
                    ->whereNull('deleted_at')
                    ->count(),
                'active_quotations' => DB::table('quotations')
                    ->where('technician_profile_id', $profile->id)
                    ->whereNull('deleted_at')
                    ->whereIn('status', ['SENT', 'REVISION_REQUESTED', 'REVISED'])
                    ->count(),
                'active_orders' => DB::table('orders')
                    ->where('technician_profile_id', $profile->id)
                    ->whereNull('deleted_at')
                    ->whereNotIn('status', ['CANCELLED', 'COMPLETED'])
                    ->count(),
                'pending_payments' => DB::table('orders')
                    ->where('technician_profile_id', $profile->id)
                    ->whereNull('deleted_at')
                    ->whereIn('status', ['CONFIRMED', 'PAYMENT_PENDING', 'PAYMENT_SUBMITTED', 'PAYMENT_VERIFICATION'])
                    ->count(),
                'dispatched_orders' => DB::table('orders')
                    ->where('technician_profile_id', $profile->id)
                    ->whereNull('deleted_at')
                    ->where('status', 'DISPATCHED')
                    ->count(),
            ];
        }

        $notifications = $user->appNotifications()
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(fn ($note) => [
                'id' => $note->id,
                'event_type' => $note->event_type,
                'title' => $note->title,
                'message' => $note->message,
                'severity' => $note->severity,
                'action_url' => $note->action_url,
                'read_at' => $note->read_at?->toIso8601String(),
                'created_at' => $note->created_at?->toIso8601String(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Technician dashboard loaded.',
            'data' => [
                'verification_status' => $profile?->verification_status?->value ?? 'PENDING',
                'can_request_parts' => $profile?->isVerified() ?? false,
                'profile' => $profile ? [
                    'id' => $profile->id,
                    'workshop_name' => $profile->workshop_name,
                    'city' => $profile->city,
                    'state' => $profile->state,
                    'verification_status' => $profile->verification_status->value,
                    'rejection_reason' => $profile->rejection_reason,
                    'verified_at' => $profile->verified_at?->toIso8601String(),
                ] : null,
                'counts' => $counts,
                'recent_notifications' => $notifications,
            ],
        ]);
    }
}
