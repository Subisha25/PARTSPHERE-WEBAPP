<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Models\Setting;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminSettingController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = Setting::query()->orderBy('group')->orderBy('id')->get();

        return response()->json([
            'success' => true,
            'message' => 'System settings retrieved.',
            'data' => $settings,
        ]);
    }

    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $items = $request->validated('settings');
        $actor = $request->user();
        $updatedKeys = [];

        DB::transaction(function () use ($items, $actor, &$updatedKeys) {
            foreach ($items as $item) {
                $setting = Setting::query()->where('key', $item['key'])->first();
                if (! $setting) {
                    continue;
                }
                $newValue = $item['value'] ?? null;
                if ($setting->value !== $newValue) {
                    $setting->forceFill([
                        'value' => $newValue,
                        'updated_by' => $actor->id,
                    ])->save();
                    $updatedKeys[] = $setting->key;
                }
            }
        });

        if (count($updatedKeys) > 0) {
            AuditLogger::log(
                action: 'SETTINGS_UPDATED',
                module: 'settings',
                description: 'Updated settings: '.implode(', ', $updatedKeys),
                actor: $actor,
                entityType: Setting::class,
                metadata: ['updated_keys' => $updatedKeys],
                request: $request,
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'System settings updated.',
            'data' => Setting::query()->orderBy('group')->orderBy('id')->get(),
        ]);
    }
}
