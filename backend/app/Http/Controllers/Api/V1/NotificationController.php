<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $items = $request->user()
            ->appNotifications()
            ->latest('id')
            ->limit(50)
            ->get()
            ->map(fn (AppNotification $note) => [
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
            'message' => 'Notifications retrieved.',
            'data' => $items,
        ]);
    }

    public function markRead(Request $request, int $id): JsonResponse
    {
        /** @var AppNotification|null $note */
        $note = $request->user()->appNotifications()->whereKey($id)->first();

        if (! $note) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found.',
            ], 404);
        }

        if (! $note->read_at) {
            $note->forceFill(['read_at' => now()])->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read.',
            'data' => [
                'id' => $note->id,
                'read_at' => $note->read_at?->toIso8601String(),
            ],
        ]);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $request->user()
            ->appNotifications()
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read.',
            'data' => null,
        ]);
    }
}
