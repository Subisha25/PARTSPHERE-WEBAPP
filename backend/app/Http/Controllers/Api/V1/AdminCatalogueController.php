<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\PartCompatibility;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVariant;
use App\Services\AuditLogger;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminCatalogueController extends Controller
{
    public function __construct(private readonly PrivateMediaService $mediaService) {}

    // --- Categories ---
    public function categories(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Part categories retrieved.',
            'data' => PartCategory::query()->orderBy('name')->get(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'max:120', 'unique:part_categories,name'],
            'default_hsn_code' => ['nullable', 'string', 'max:20'],
            'default_gst_rate' => ['required', 'numeric', 'min:0', 'max:28'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $cat = PartCategory::query()->create([...$v, 'slug' => Str::slug($v['name']), 'is_active' => true]);

        return response()->json(['success' => true, 'message' => 'Category created.', 'data' => $cat], 201);
    }

    // --- Vehicle Brands / Models / Variants ---
    public function vehicleBrands(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Vehicle brands retrieved.',
            'data' => VehicleBrand::query()->withCount('models')->orderBy('name')->get(),
        ]);
    }

    public function storeVehicleBrand(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'max:120', 'unique:vehicle_brands,name'],
            'country' => ['nullable', 'string', 'max:100'],
        ]);
        $brand = VehicleBrand::query()->create([...$v, 'slug' => Str::slug($v['name']), 'is_active' => true]);

        return response()->json(['success' => true, 'message' => 'Vehicle brand created.', 'data' => $brand], 201);
    }

    public function vehicleModels(Request $request): JsonResponse
    {
        $q = VehicleModel::query()->with('brand:id,name')->withCount('variants')->orderBy('name');
        if ($request->filled('vehicle_brand_id')) {
            $q->where('vehicle_brand_id', $request->integer('vehicle_brand_id'));
        }

        return response()->json(['success' => true, 'message' => 'Vehicle models retrieved.', 'data' => $q->get()]);
    }

    public function storeVehicleModel(Request $request): JsonResponse
    {
        $v = $request->validate([
            'vehicle_brand_id' => ['required', 'exists:vehicle_brands,id'],
            'name' => ['required', 'string', 'max:120', Rule::unique('vehicle_models')->where('vehicle_brand_id', $request->input('vehicle_brand_id'))],
            'body_type' => ['nullable', 'string', 'max:60'],
        ]);
        $model = VehicleModel::query()->create([...$v, 'is_active' => true]);

        return response()->json(['success' => true, 'message' => 'Vehicle model created.', 'data' => $model->load('brand:id,name')], 201);
    }

    public function vehicleVariants(Request $request): JsonResponse
    {
        $q = VehicleVariant::query()->with('model.brand:id,name')->orderByDesc('year_from');
        if ($request->filled('vehicle_model_id')) {
            $q->where('vehicle_model_id', $request->integer('vehicle_model_id'));
        }

        return response()->json(['success' => true, 'message' => 'Vehicle variants retrieved.', 'data' => $q->get()]);
    }

    public function storeVehicleVariant(Request $request): JsonResponse
    {
        $v = $request->validate([
            'vehicle_model_id' => ['required', 'exists:vehicle_models,id'],
            'year_from' => ['required', 'integer', 'min:1950', 'max:2035'],
            'year_to' => ['nullable', 'integer', 'gte:year_from', 'max:2035'],
            'variant_name' => ['required', 'string', 'max:120'],
            'fuel_type' => ['nullable', 'string', 'max:40'],
            'transmission' => ['nullable', 'string', 'max:40'],
            'engine_code' => ['nullable', 'string', 'max:80'],
        ]);
        $variant = VehicleVariant::query()->create([...$v, 'is_active' => true]);

        return response()->json(['success' => true, 'message' => 'Vehicle variant created.', 'data' => $variant->load('model.brand:id,name')], 201);
    }

    // --- Parts Catalogue ---
    public function parts(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('per_page', 15), 5), 100);
        $search = trim((string) $request->query('search', ''));
        $catId = $request->integer('part_category_id');

        $query = Part::query()
            ->with(['category:id,name', 'warehouseStock:id,part_id,quantity_on_hand,quantity_reserved,quantity_damaged,reorder_level,default_selling_price'])
            ->withCount(['compatibilities', 'vendorStocks'])
            ->latest('id');

        if ($catId > 0) {
            $query->where('part_category_id', $catId);
        }
        if ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }
        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('part_number', 'like', "%{$search}%")
                    ->orWhere('oem_number', 'like', "%{$search}%");
            });
        }

        $p = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Parts catalogue retrieved.',
            'data' => $p->items(),
            'meta' => [
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
                'per_page' => $p->perPage(),
                'total' => $p->total(),
                'from' => $p->firstItem(),
                'to' => $p->lastItem(),
            ],
        ]);
    }

    public function storePart(Request $request): JsonResponse
    {
        $v = $request->validate([
            'part_category_id' => ['required', 'exists:part_categories,id'],
            'name' => ['required', 'string', 'max:200'],
            'brand' => ['required', 'string', 'max:120'],
            'part_number' => ['required', 'string', 'max:100', Rule::unique('parts')->where('brand', $request->input('brand'))],
            'oem_number' => ['nullable', 'string', 'max:100'],
            'hsn_code' => ['nullable', 'string', 'max:20'],
            'gst_rate' => ['required', 'numeric', 'min:0', 'max:28'],
            'condition_type' => ['required', 'string', 'in:OEM_NEW,AFTERMARKET_NEW,REFURBISHED'],
            'unit' => ['nullable', 'string', 'max:20'],
            'description' => ['nullable', 'string', 'max:2000'],
            'photo' => ['nullable', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp'],
        ]);

        $photoPath = null;
        if ($request->hasFile('photo')) {
            try {
                $photoPath = $this->mediaService->store($request->file('photo'), 'parts', 'image')['file_path'];
            } catch (InvalidArgumentException $e) {
                return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
            }
        }

        unset($v['photo']);
        $part = Part::query()->create([...$v, 'unit' => $v['unit'] ?? 'PCS', 'primary_photo_path' => $photoPath, 'is_active' => true]);
        AuditLogger::log('PART_CREATED', 'catalogue', "Created part {$part->brand} {$part->part_number}.", $request->user(), Part::class, $part->id, null, $request);

        return response()->json(['success' => true, 'message' => 'Part added to catalogue.', 'data' => $part->load('category:id,name')], 201);
    }

    public function updatePart(Request $request, Part $part): JsonResponse
    {
        $v = $request->validate([
            'part_category_id' => ['sometimes', 'exists:part_categories,id'],
            'name' => ['sometimes', 'string', 'max:200'],
            'brand' => ['sometimes', 'string', 'max:120'],
            'part_number' => ['sometimes', 'string', 'max:100', Rule::unique('parts')->where('brand', $request->input('brand', $part->brand))->ignore($part->id)],
            'oem_number' => ['nullable', 'string', 'max:100'],
            'hsn_code' => ['nullable', 'string', 'max:20'],
            'gst_rate' => ['sometimes', 'numeric', 'min:0', 'max:28'],
            'condition_type' => ['sometimes', 'string', 'in:OEM_NEW,AFTERMARKET_NEW,REFURBISHED'],
            'unit' => ['sometimes', 'string', 'max:20'],
            'description' => ['nullable', 'string', 'max:2000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $part->fill($v)->save();
        AuditLogger::log('PART_UPDATED', 'catalogue', "Updated part {$part->brand} {$part->part_number}.", $request->user(), Part::class, $part->id, null, $request);

        return response()->json(['success' => true, 'message' => 'Part updated.', 'data' => $part->load('category:id,name')]);
    }

    public function streamPartPhoto(Part $part): StreamedResponse
    {
        abort_unless($part->primary_photo_path, 404);
        $ext = pathinfo($part->primary_photo_path, PATHINFO_EXTENSION) ?: 'jpg';
        $mime = match (strtolower($ext)) {
            'png' => 'image/png',
            'webp' => 'image/webp',
            default => 'image/jpeg',
        };

        return $this->mediaService->stream($part->primary_photo_path, basename($part->primary_photo_path), $mime);
    }

    // --- Part Compatibilities ---
    public function compatibilities(Request $request): JsonResponse
    {
        $q = PartCompatibility::query()
            ->with(['part:id,name,brand,part_number', 'brand:id,name', 'model:id,name', 'variant:id,variant_name,year_from,year_to'])
            ->latest('id');
        if ($request->filled('part_id')) {
            $q->where('part_id', $request->integer('part_id'));
        }

        return response()->json(['success' => true, 'message' => 'Part compatibilities retrieved.', 'data' => $q->paginate(30)->items()]);
    }

    public function storeCompatibility(Request $request): JsonResponse
    {
        $v = $request->validate([
            'part_id' => ['required', 'exists:parts,id'],
            'vehicle_brand_id' => ['required', 'exists:vehicle_brands,id'],
            'vehicle_model_id' => ['nullable', 'exists:vehicle_models,id'],
            'vehicle_variant_id' => ['nullable', 'exists:vehicle_variants,id'],
            'year_from' => ['nullable', 'integer', 'min:1950', 'max:2035'],
            'year_to' => ['nullable', 'integer', 'max:2035'],
            'engine_compatibility' => ['nullable', 'string', 'max:120'],
            'chassis_compatibility' => ['nullable', 'string', 'max:120'],
            'fitment_notes' => ['nullable', 'string', 'max:1000'],
            'is_verified' => ['boolean'],
        ]);

        $compat = PartCompatibility::query()->create([
            ...$v,
            'verified_by' => ! empty($v['is_verified']) ? $request->user()->id : null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Part compatibility mapped.',
            'data' => $compat->load(['part:id,name,brand,part_number', 'brand:id,name', 'model:id,name', 'variant:id,variant_name']),
        ], 201);
    }

    public function destroyCompatibility(PartCompatibility $compatibility): JsonResponse
    {
        $compatibility->delete();

        return response()->json(['success' => true, 'message' => 'Compatibility removed.', 'data' => null]);
    }
}
