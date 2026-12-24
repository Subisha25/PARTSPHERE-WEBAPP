<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Models\Setting;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminSettingController extends Controller
{
    public function theme(): JsonResponse
    {
        $rows = Setting::query()
            ->whereIn('key', ['theme_primary_color', 'theme_accent_color'])
            ->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'message' => 'Theme settings loaded.',
            'data' => [
                'primary_color' => $rows['theme_primary_color'] ?? '#102A35',
                'accent_color' => $rows['theme_accent_color'] ?? '#147D72',
            ],
        ]);
    }

    public function updateTheme(Request $request): JsonResponse
    {
        $v = $request->validate([
            'primary_color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'accent_color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
        ], [
            'primary_color.regex' => 'Enter a valid 6-digit hex colour (e.g. #102A35).',
            'accent_color.regex' => 'Enter a valid 6-digit hex colour (e.g. #147D72).',
        ]);

        foreach (['theme_primary_color' => ['val' => $v['primary_color'], 'label' => 'Primary Colour'], 'theme_accent_color' => ['val' => $v['accent_color'], 'label' => 'Accent Colour']] as $key => $cfg) {
            Setting::query()->updateOrCreate(
                ['key' => $key],
                [
                    'group' => 'appearance',
                    'value' => $cfg['val'],
                    'type' => 'string',
                    'label' => $cfg['label'],
                    'is_public' => true,
                    'updated_by' => $request->user()->id,
                ],
            );
        }

        AuditLogger::log('THEME_UPDATED', 'settings', "Updated theme colours: primary={$v['primary_color']}, accent={$v['accent_color']}.", $request->user(), Setting::class, null, null, $request);

        return response()->json([
            'success' => true,
            'message' => 'Theme saved and applied.',
            'data' => [
                'primary_color' => $v['primary_color'],
                'accent_color' => $v['accent_color'],
            ],
        ]);
    }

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
