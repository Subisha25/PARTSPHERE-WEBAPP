<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Part;
use App\Models\PartCategory;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Authenticated, price-free "Our Spare Parts" catalogue browser
 * supporting Category -> Subcategory -> Available Parts hierarchy.
 */
class SparePartsCatalogueController extends Controller
{
    public function __construct(private readonly PrivateMediaService $mediaService) {}

    public function categories(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));

        $q = PartCategory::query()
            ->whereNull('parent_id')
            ->where('is_active', true)
            ->orderBy('name');

        if ($search !== '') {
            $q->where(function ($sub) use ($search) {
                $sub->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $rows = $q->get()->map(function (PartCategory $cat) {
            $activeSubIds = PartCategory::query()
                ->where('parent_id', $cat->id)
                ->where('is_active', true)
                ->pluck('id');

            $partsCount = Part::query()
                ->where('is_active', true)
                ->where('stock_status', '!=', 'OUT_OF_STOCK')
                ->where(function ($pq) use ($cat, $activeSubIds) {
                    $pq->where('part_category_id', $cat->id);
                    if ($activeSubIds->count() > 0) {
                        $pq->orWhereIn('subcategory_id', $activeSubIds);
                    }
                })
                ->count();

            return [
                'id' => $cat->id,
                'name' => $cat->name,
                'description' => $cat->description,
                'image_url' => null,
                'subcategories_count' => $activeSubIds->count(),
                'parts_count' => $partsCount,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Categories loaded.',
            'data' => $rows,
        ]);
    }

    public function subcategories(Request $request, PartCategory $category): JsonResponse
    {
        abort_unless($category->parent_id === null && $category->is_active, 404);

        $search = trim((string) $request->query('search', ''));
        $q = PartCategory::query()
            ->where('parent_id', $category->id)
            ->where('is_active', true)
            ->orderBy('name');

        if ($search !== '') {
            $q->where(function ($sub) use ($search) {
                $sub->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $rows = $q->get()->map(function (PartCategory $sub) use ($category) {
            $partsCount = Part::query()
                ->where('subcategory_id', $sub->id)
                ->where('is_active', true)
                ->where('stock_status', '!=', 'OUT_OF_STOCK')
                ->count();

            return [
                'id' => $sub->id,
                'category_id' => $category->id,
                'category_name' => $category->name,
                'name' => $sub->name,
                'description' => $sub->description,
                'image_url' => null,
                'parts_count' => $partsCount,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Subcategories loaded.',
            'data' => $rows,
        ]);
    }

    public function parts(Request $request): JsonResponse
    {
        $categoryId = $request->integer('category_id');
        $subcategoryId = $request->integer('subcategory_id');
        $search = trim((string) $request->query('search', ''));

        $q = Part::query()
            ->where('is_active', true)
            ->where('stock_status', '!=', 'OUT_OF_STOCK')
            ->orderBy('name');

        if ($subcategoryId > 0) {
            $q->where('subcategory_id', $subcategoryId);
        } elseif ($categoryId > 0) {
            $q->where('part_category_id', $categoryId);
        }

        if ($search !== '') {
            $q->where(function ($sub) use ($search) {
                $sub->where('name', 'like', "%{$search}%")
                    ->orWhere('part_number', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('compatible_equipment', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // STRICTLY omit selling_price & purchase_price from payload!
        $rows = $q->limit(150)->get()->map(function (Part $part) {
            $images = collect(is_array($part->images) ? $part->images : [])
                ->map(fn ($img) => [
                    'id' => (string) ($img['id'] ?? ''),
                    'original_name' => (string) ($img['original_name'] ?? 'part.jpg'),
                    'external_url' => $img['external_url'] ?? null,
                ])
                ->filter(fn ($img) => $img['id'] !== '' || ! empty($img['external_url']))
                ->values();

            return [
                'id' => $part->id,
                'name' => $part->name,
                'part_number' => $part->part_number,
                'category_id' => $part->part_category_id,
                'category_name' => $part->category_name,
                'subcategory_id' => $part->subcategory_id,
                'subcategory_name' => $part->subcategory_name,
                'brand' => $part->brand,
                'compatible_equipment' => $part->compatible_equipment,
                'model_type' => $part->model_type,
                'description' => $part->description,
                'condition_type' => $part->condition_type,
                'warranty_details' => $part->warranty_details,
                'availability' => $part->stock_status === 'OUT_OF_STOCK' ? 'Out of Stock' : 'In Stock',
                'stock_status' => $part->stock_status,
                'images' => $images,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Available spare parts loaded.',
            'data' => $rows,
        ]);
    }

    public function streamPartImage(Request $request, Part $part, string $imageId): StreamedResponse
    {
        $user = $request->user();
        abort_unless(
            ($part->is_active && $part->stock_status !== 'OUT_OF_STOCK') || ($user && $user->isSuperAdmin()),
            403,
        );

        $images = is_array($part->images) ? $part->images : [];
        $match = collect($images)->first(fn ($img) => is_array($img) && (string) ($img['id'] ?? '') === $imageId);
        abort_unless($match && ! empty($match['file_path']), 404);

        return $this->mediaService->stream(
            $match['file_path'],
            (string) ($match['original_name'] ?? 'part.jpg'),
            (string) ($match['mime_type'] ?? 'image/jpeg'),
            false,
        );
    }
}
