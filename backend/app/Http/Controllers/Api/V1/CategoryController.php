<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Part;
use App\Models\PartCategory;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    /**
     * Public/authenticated nested category -> subcategories tree (active only by default).
     */
    public function tree(Request $request): JsonResponse
    {
        $includeInactive = $request->boolean('include_inactive', false) && $request->user()?->isSuperAdmin();

        $query = PartCategory::query()
            ->whereNull('parent_id')
            ->with(['subcategories' => function ($sq) use ($includeInactive) {
                if (! $includeInactive) {
                    $sq->where('is_active', true);
                }
                $sq->orderBy('name');
            }])
            ->orderBy('name');

        if (! $includeInactive) {
            $query->where('is_active', true);
        }

        $categories = $query->get()->map(fn (PartCategory $cat) => [
            'id' => $cat->id,
            'name' => $cat->name,
            'slug' => $cat->slug,
            'is_active' => $cat->is_active,
            'subcategories' => $cat->subcategories->map(fn (PartCategory $sub) => [
                'id' => $sub->id,
                'parent_id' => $sub->parent_id,
                'name' => $sub->name,
                'slug' => $sub->slug,
                'is_active' => $sub->is_active,
            ])->values(),
        ])->values();

        return response()->json([
            'success' => true,
            'message' => 'Categories loaded.',
            'data' => $categories,
        ]);
    }

    public function listCategories(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $query = PartCategory::query()
            ->whereNull('parent_id')
            ->withCount(['subcategories', 'parts'])
            ->orderBy('name');

        if ($search !== '') {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Categories retrieved.',
            'data' => $query->get(),
        ]);
    }

    public function listSubcategories(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $query = PartCategory::query()
            ->whereNotNull('parent_id')
            ->with('parent:id,name')
            ->orderBy('name');

        if ($request->filled('parent_id')) {
            $query->where('parent_id', (int) $request->query('parent_id'));
        }
        if ($search !== '') {
            $query->where('name', 'like', "%{$search}%");
        }
        if ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $rows = $query->get()->map(function (PartCategory $sub) {
            return [
                'id' => $sub->id,
                'parent_id' => $sub->parent_id,
                'parent_name' => $sub->parent?->name,
                'name' => $sub->name,
                'description' => $sub->description,
                'is_active' => $sub->is_active,
                'parts_count' => Part::query()->where('subcategory_id', $sub->id)->count(),
                'created_at' => $sub->created_at?->toIso8601String(),
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Subcategories retrieved.',
            'data' => $rows,
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $name = trim($v['name']);
        $existing = PartCategory::withTrashed()->whereRaw('LOWER(name) = ?', [strtolower($name)])->first();
        if ($existing) {
            if ($existing->trashed()) {
                $existing->restore();
            }
            if ($existing->parent_id !== null) {
                return response()->json([
                    'success' => false,
                    'message' => "'{$name}' already exists as a subcategory. Please use a different name.",
                    'errors' => ['name' => ['Name already used by a subcategory.']],
                ], 422);
            }

            return response()->json([
                'success' => true,
                'message' => "Category '{$existing->name}' already exists.",
                'data' => $existing,
            ]);
        }

        $category = PartCategory::query()->create([
            'parent_id' => null,
            'name' => $name,
            'slug' => Str::slug($name).'-'.strtolower(Str::random(4)),
            'description' => $v['description'] ?? null,
            'default_gst_rate' => 0.00,
            'is_active' => true,
        ]);

        AuditLogger::log('CATEGORY_CREATED', 'catalogue', "Created category '{$name}'.", $request->user(), PartCategory::class, $category->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => "Category '{$name}' created.",
            'data' => $category->load('subcategories'),
        ], 201);
    }

    public function storeSubcategory(Request $request): JsonResponse
    {
        $v = $request->validate([
            'parent_id' => ['required', 'integer', 'exists:part_categories,id'],
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $parent = PartCategory::query()->whereNull('parent_id')->find($v['parent_id']);
        if (! $parent) {
            return response()->json([
                'success' => false,
                'message' => 'Select a valid top-level category.',
                'errors' => ['parent_id' => ['Parent must be a main category.']],
            ], 422);
        }

        $name = trim($v['name']);
        $existing = PartCategory::withTrashed()->whereRaw('LOWER(name) = ?', [strtolower($name)])->first();
        if ($existing) {
            if ($existing->trashed()) {
                $existing->restore();
            }
            if ((int) $existing->parent_id === (int) $parent->id) {
                return response()->json([
                    'success' => true,
                    'message' => "Subcategory '{$existing->name}' already exists under {$parent->name}.",
                    'data' => $existing,
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => "'{$name}' already exists in the catalogue. Please choose a unique subcategory name.",
                'errors' => ['name' => ['Subcategory name already exists.']],
            ], 422);
        }

        $sub = PartCategory::query()->create([
            'parent_id' => $parent->id,
            'name' => $name,
            'slug' => Str::slug("{$parent->name}-{$name}").'-'.strtolower(Str::random(4)),
            'description' => $v['description'] ?? null,
            'default_gst_rate' => 0.00,
            'is_active' => true,
        ]);

        AuditLogger::log('SUBCATEGORY_CREATED', 'catalogue', "Created subcategory '{$name}' under '{$parent->name}'.", $request->user(), PartCategory::class, $sub->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => "Subcategory '{$name}' added under {$parent->name}.",
            'data' => $sub->load('parent:id,name'),
        ], 201);
    }

    public function update(Request $request, PartCategory $category): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
            'parent_id' => ['nullable', 'integer', 'exists:part_categories,id'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $name = trim($v['name']);
        $dup = PartCategory::withTrashed()
            ->whereRaw('LOWER(name) = ?', [strtolower($name)])
            ->where('id', '!=', $category->id)
            ->exists();
        if ($dup) {
            return response()->json([
                'success' => false,
                'message' => "Another category or subcategory named '{$name}' already exists.",
                'errors' => ['name' => ['Name must be unique.']],
            ], 422);
        }

        $updates = [
            'name' => $name,
            'description' => $v['description'] ?? null,
        ];
        if (array_key_exists('is_active', $v)) {
            $updates['is_active'] = (bool) $v['is_active'];
        }
        if ($category->parent_id !== null && ! empty($v['parent_id'])) {
            $updates['parent_id'] = (int) $v['parent_id'];
        }

        $category->forceFill($updates)->save();

        // Sync denormalized names on existing parts safely
        if ($category->parent_id === null) {
            Part::query()->where('part_category_id', $category->id)->update(['category_name' => $name]);
        } else {
            Part::query()->where('subcategory_id', $category->id)->update(['subcategory_name' => $name]);
        }

        AuditLogger::log('CATEGORY_UPDATED', 'catalogue', "Updated '{$name}'.", $request->user(), PartCategory::class, $category->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => "Updated '{$name}'.",
            'data' => $category->fresh('parent:id,name'),
        ]);
    }

    public function toggleActive(Request $request, PartCategory $category): JsonResponse
    {
        $category->forceFill(['is_active' => ! $category->is_active])->save();
        AuditLogger::log('CATEGORY_STATUS_UPDATED', 'catalogue', "Set '{$category->name}' active=".(int) $category->is_active, $request->user(), PartCategory::class, $category->id, null, $request);

        return response()->json([
            'success' => true,
            'message' => $category->is_active ? 'Activated.' : 'Deactivated.',
            'data' => $category,
        ]);
    }
}
