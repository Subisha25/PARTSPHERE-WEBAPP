<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Vendor;
use App\Models\VendorStock;
use App\Models\WarehouseStock;
use App\Services\AuditLogger;
use App\Services\PrivateMediaService;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SpherePartsController extends Controller
{
    public function __construct(
        private readonly PrivateMediaService $mediaService,
        private readonly StockService $stockService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('per_page', 15), 5), 100);
        $search = trim((string) $request->query('search', ''));
        $category = trim((string) $request->query('category', ''));
        $subcategory = trim((string) $request->query('subcategory', ''));
        $condition = trim((string) $request->query('condition', ''));
        $partSource = trim((string) $request->query('part_source', ''));
        $stockStatus = trim((string) $request->query('stock_status', ''));

        $query = Part::query()
            ->with([
                'category:id,name',
                'subcategory:id,name,parent_id',
                'vendor:id,vendor_code,shop_name,status',
                'warehouseStock:id,part_id,quantity_on_hand,quantity_reserved,quantity_damaged,average_cost_price,default_selling_price,rack_location',
                'vendorStocks:id,vendor_id,part_id,available_quantity,purchase_price,stock_status',
            ])
            ->latest('id');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('category_name', 'like', "%{$search}%")
                    ->orWhere('subcategory_name', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('part_number', 'like', "%{$search}%")
                    ->orWhere('compatible_equipment', 'like', "%{$search}%")
                    ->orWhere('model_type', 'like', "%{$search}%");
            });
        }

        if ($category !== '') {
            $query->where('category_name', $category);
        }
        if ($subcategory !== '') {
            $query->where('subcategory_name', $subcategory);
        }
        if ($condition !== '') {
            $query->where('condition_type', $condition);
        }
        if ($partSource !== '') {
            $query->where('part_source', $partSource);
        }
        if ($stockStatus !== '') {
            $query->where('stock_status', $stockStatus);
        }
        if ($request->filled('vendor_id')) {
            $query->where('vendor_id', (int) $request->query('vendor_id'));
        }
        if ($request->boolean('active_only')) {
            $query->where('is_active', true)->where('stock_status', '!=', 'OUT_OF_STOCK');
        } elseif ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $p = $query->paginate($perPage);

        $categories = PartCategory::query()->whereNull('parent_id')->where('is_active', true)->orderBy('name')->pluck('name');

        return response()->json([
            'success' => true,
            'message' => 'Parts retrieved.',
            'data' => collect($p->items())->map(fn (Part $part) => $this->formatPart($part))->values(),
            'meta' => [
                'current_page' => $p->currentPage(),
                'last_page' => $p->lastPage(),
                'per_page' => $p->perPage(),
                'total' => $p->total(),
                'from' => $p->firstItem(),
                'to' => $p->lastItem(),
            ],
            'suggestions' => [
                'categories' => $categories,
            ],
        ]);
    }

    /**
     * Public/technician searchable list of active catalogue parts for requests.
     * Includes OUT_OF_STOCK parts (flagged clearly) so Technicians can still request them.
     */
    public function activeCatalogue(Request $request): JsonResponse
    {
        $q = Part::query()
            ->with([
                'warehouseStock:id,part_id,quantity_on_hand,quantity_reserved,quantity_damaged',
                'vendorStocks:id,vendor_id,part_id,available_quantity',
            ])
            ->where('is_active', true)
            ->orderBy('name');

        if ($request->filled('category')) {
            $q->where('category_name', $request->query('category'));
        }
        if ($request->filled('subcategory')) {
            $q->where('subcategory_name', $request->query('subcategory'));
        }
        if ($request->filled('search')) {
            $s = trim((string) $request->query('search'));
            $q->where(fn ($sub) => $sub->where('name', 'like', "%{$s}%")->orWhere('part_number', 'like', "%{$s}%"));
        }

        $rows = $q->limit(150)->get()->map(function (Part $p) {
            $available = $p->part_source === 'SUPPLIER_STOCK' && $p->vendor_id
                ? (int) $p->vendorStocks->where('vendor_id', $p->vendor_id)->sum('available_quantity')
                : ($p->warehouseStock ? max(0, (int) $p->warehouseStock->quantity_on_hand - (int) $p->warehouseStock->quantity_reserved - (int) $p->warehouseStock->quantity_damaged) : 0);

            $images = is_array($p->images) ? $p->images : [];
            $firstImageId = null;
            if (! empty($images)) {
                $first = $images[0];
                $firstImageId = is_array($first) ? ($first['id'] ?? null) : null;
            }

            return [
                'id' => $p->id,
                'name' => $p->name,
                'category_name' => $p->category_name,
                'subcategory_name' => $p->subcategory_name,
                'brand' => $p->brand,
                'part_number' => $p->part_number,
                'compatible_equipment' => $p->compatible_equipment,
                'condition_type' => $p->condition_type,
                'unit' => $p->unit,
                'selling_price' => (float) $p->selling_price,
                'available_stock' => $available,
                'stock_status' => $available > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
                'primary_image_id' => $firstImageId,
                'image_url' => $firstImageId ? "/catalogue/parts/{$p->id}/images/{$firstImageId}" : null,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Active catalogue parts loaded.',
            'data' => $rows,
        ]);
    }

    public function show(Part $part): JsonResponse
    {
        $part->load(['category:id,name', 'subcategory:id,name', 'vendor:id,vendor_code,shop_name,status', 'warehouseStock', 'vendorStocks']);

        return response()->json([
            'success' => true,
            'message' => 'Part details loaded.',
            'data' => $this->formatPart($part),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $v = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:200'],
            'category_name' => ['required', 'string', 'min:2', 'max:150'],
            'subcategory_name' => ['nullable', 'string', 'max:150'],
            'part_source' => ['nullable', 'string', 'in:OUR_STOCK,SUPPLIER_STOCK'],
            'brand' => ['nullable', 'string', 'max:120'],
            'part_number' => ['nullable', 'string', 'max:100'],
            'compatible_equipment' => ['nullable', 'string', 'max:255'],
            'model_type' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:3000'],
            'condition_type' => ['required', 'string', 'max:40'],
            'stock_quantity' => ['nullable', 'integer', 'min:0'],
            'available_quantity' => ['nullable', 'integer', 'min:0'],
            'unit' => ['nullable', 'string', 'max:30'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'purchase_price' => ['nullable', 'numeric', 'min:0'],
            'gst_rate' => ['nullable', 'numeric', 'min:0', 'max:28'],
            'vendor_id' => ['nullable', 'exists:vendors,id'],
            'warranty_details' => ['nullable', 'string', 'max:255'],
            'storage_location' => ['nullable', 'string', 'max:120'],
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => ['file', 'max:5120', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp'],
        ], [
            'images.required' => 'At least one part image is required.',
            'images.min' => 'Upload at least one part image.',
            'selling_price.min' => 'Selling price cannot be negative.',
            'available_quantity.min' => 'Quantity cannot be negative.',
        ]);

        $partSource = $v['part_source'] ?? 'OUR_STOCK';
        $supplier = null;
        if ($partSource === 'SUPPLIER_STOCK') {
            if (empty($v['vendor_id'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Select a verified supplier when Part Source is Supplier Stock.',
                    'errors' => ['vendor_id' => ['Select a verified supplier.']],
                ], 422);
            }
            $supplier = Vendor::query()->where('status', 'VERIFIED')->find($v['vendor_id']);
            if (! $supplier) {
                return response()->json([
                    'success' => false,
                    'message' => 'Selected supplier must be verified and active.',
                    'errors' => ['vendor_id' => ['Only verified suppliers can be assigned to Supplier Stock.']],
                ], 422);
            }
        }

        // Duplicate part number validation applies ONLY when provided, scoped to same source + supplier!
        $partNo = isset($v['part_number']) && trim($v['part_number']) !== '' ? trim($v['part_number']) : null;
        $brand = isset($v['brand']) && trim($v['brand']) !== '' ? trim($v['brand']) : null;
        if ($partNo !== null) {
            $dupQuery = Part::query()->where('part_number', $partNo)->where('part_source', $partSource);
            if ($partSource === 'SUPPLIER_STOCK' && $supplier) {
                $dupQuery->where('vendor_id', $supplier->id);
            }
            if ($dupQuery->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'A part with this Part Number already exists for this source/supplier.',
                    'errors' => ['part_number' => ['Duplicate Part Number detected for this source.']],
                ], 422);
            }
        }

        $storedImages = [];
        try {
            foreach ($request->file('images') as $idx => $file) {
                $saved = $this->mediaService->store($file, 'sphere-parts', 'image');
                $storedImages[] = [
                    'id' => Str::uuid()->toString(),
                    'file_path' => $saved['file_path'],
                    'original_name' => $saved['original_name'],
                    'mime_type' => $saved['mime_type'],
                    'file_size' => $saved['file_size'],
                    'is_primary' => $idx === 0,
                ];
            }
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $part = DB::transaction(function () use ($v, $partNo, $brand, $partSource, $supplier, $storedImages, $request) {
            [$category, $subCategory] = $this->resolveCategoryPair(
                trim($v['category_name']),
                isset($v['subcategory_name']) ? trim($v['subcategory_name']) : null,
                (float) ($v['gst_rate'] ?? 0),
            );

            $qty = (int) ($v['stock_quantity'] ?? $v['available_quantity'] ?? 0);
            $stockStatus = $qty > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';

            $part = Part::query()->create([
                'part_category_id' => $category->id,
                'category_name' => $category->name,
                'subcategory_id' => $subCategory?->id,
                'subcategory_name' => $subCategory?->name,
                'name' => trim($v['name']),
                'brand' => $brand,
                'part_number' => $partNo,
                'compatible_equipment' => $v['compatible_equipment'] ?? null,
                'model_type' => $v['model_type'] ?? null,
                'description' => isset($v['description']) && trim((string) $v['description']) !== '' ? trim((string) $v['description']) : null,
                'condition_type' => trim($v['condition_type']),
                'unit' => trim((string) ($v['unit'] ?? '')) ?: 'NOS',
                'selling_price' => (float) $v['selling_price'],
                'purchase_price' => isset($v['purchase_price']) ? (float) $v['purchase_price'] : null,
                'gst_rate' => isset($v['gst_rate']) && $v['gst_rate'] !== '' ? (float) $v['gst_rate'] : 0.00,
                'vendor_id' => $partSource === 'SUPPLIER_STOCK' ? $supplier?->id : null,
                'part_source' => $partSource,
                'stock_status' => $stockStatus,
                'warranty_details' => $v['warranty_details'] ?? null,
                'storage_location' => $v['storage_location'] ?? null,
                'primary_photo_path' => $storedImages[0]['file_path'] ?? null,
                'images' => $storedImages,
                'is_active' => true,
                'manually_disabled' => false,
            ]);

            if ($partSource === 'SUPPLIER_STOCK' && $supplier) {
                $this->stockService->adjustSupplierStock(
                    vendorId: $supplier->id,
                    partId: $part->id,
                    quantityChange: $qty,
                    purchasePrice: (float) ($v['purchase_price'] ?? 0),
                    reason: 'Initial supplier stock added while creating part.',
                    movementType: 'ADJUSTMENT_IN',
                    actor: $request->user(),
                );
            } else {
                if ($qty > 0) {
                    $ws = $this->stockService->receiveIntoWarehouse(
                        partId: $part->id,
                        quantity: $qty,
                        unitCost: (float) ($v['purchase_price'] ?? $v['selling_price']),
                        movementType: 'ADJUSTMENT_IN',
                        notes: 'Initial stock entered while creating part.',
                        actor: $request->user(),
                    );
                    $ws->forceFill([
                        'default_selling_price' => (float) $v['selling_price'],
                        'rack_location' => $v['storage_location'] ?? null,
                    ])->save();
                } else {
                    WarehouseStock::query()->create([
                        'part_id' => $part->id,
                        'quantity_on_hand' => 0,
                        'quantity_reserved' => 0,
                        'quantity_damaged' => 0,
                        'average_cost_price' => (float) ($v['purchase_price'] ?? 0),
                        'default_selling_price' => (float) $v['selling_price'],
                        'rack_location' => $v['storage_location'] ?? null,
                        'updated_by' => $request->user()->id,
                    ]);
                }
            }

            AuditLogger::log('SPHERE_PART_CREATED', 'catalogue', "Created part '{$part->name}' ({$category->name}) as {$partSource}.", $request->user(), Part::class, $part->id, null, $request);

            return $part->load(['category:id,name', 'subcategory:id,name', 'vendor:id,vendor_code,shop_name,status', 'warehouseStock', 'vendorStocks']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Part added successfully.',
            'data' => $this->formatPart($part),
        ], 201);
    }

    public function update(Request $request, Part $part): JsonResponse
    {
        $v = $request->validate([
            'name' => ['sometimes', 'string', 'min:2', 'max:200'],
            'category_name' => ['sometimes', 'string', 'min:2', 'max:150'],
            'subcategory_name' => ['nullable', 'string', 'max:150'],
            'brand' => ['nullable', 'string', 'max:120'],
            'part_number' => ['nullable', 'string', 'max:100'],
            'compatible_equipment' => ['nullable', 'string', 'max:255'],
            'model_type' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:3000'],
            'condition_type' => ['sometimes', 'string', 'max:40'],
            'unit' => ['sometimes', 'string', 'max:30'],
            'selling_price' => ['sometimes', 'numeric', 'min:0'],
            'purchase_price' => ['nullable', 'numeric', 'min:0'],
            'gst_rate' => ['nullable', 'numeric', 'min:0', 'max:28'],
            'vendor_id' => ['nullable', 'exists:vendors,id'],
            'stock_quantity' => ['sometimes', 'integer', 'min:0'],
            'warranty_details' => ['nullable', 'string', 'max:255'],
            'storage_location' => ['nullable', 'string', 'max:120'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('part_number', $v) && $v['part_number'] !== null && trim($v['part_number']) !== '') {
            $dup = Part::query()
                ->where('part_number', trim($v['part_number']))
                ->where('part_source', $part->part_source)
                ->where('id', '!=', $part->id);
            if ($part->part_source === 'SUPPLIER_STOCK' && $part->vendor_id) {
                $dup->where('vendor_id', $part->vendor_id);
            }
            if ($dup->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'A part with this Part Number already exists for this source/supplier.',
                    'errors' => ['part_number' => ['Duplicate Part Number detected.']],
                ], 422);
            }
        }

        try {
            DB::transaction(function () use ($v, $part, $request) {
                $newStockQty = array_key_exists('stock_quantity', $v) ? (int) $v['stock_quantity'] : null;
                unset($v['stock_quantity']);

                if (! empty($v['category_name']) || array_key_exists('subcategory_name', $v)) {
                    [$category, $subCategory] = $this->resolveCategoryPair(
                        trim($v['category_name'] ?? $part->category_name),
                        array_key_exists('subcategory_name', $v) ? ($v['subcategory_name'] ? trim($v['subcategory_name']) : null) : $part->subcategory_name,
                        (float) ($v['gst_rate'] ?? $part->gst_rate ?? 0),
                    );
                    $v['part_category_id'] = $category->id;
                    $v['category_name'] = $category->name;
                    $v['subcategory_id'] = $subCategory?->id;
                    $v['subcategory_name'] = $subCategory?->name;
                }

                if (array_key_exists('part_number', $v)) {
                    $v['part_number'] = $v['part_number'] !== null && trim($v['part_number']) !== '' ? trim($v['part_number']) : null;
                }

                if (array_key_exists('is_active', $v)) {
                    $v['manually_disabled'] = ! $v['is_active'];
                }

                $part->fill($v)->save();

                if ($part->warehouseStock) {
                    $wsUpdates = [];
                    if (array_key_exists('selling_price', $v)) {
                        $wsUpdates['default_selling_price'] = (float) $v['selling_price'];
                    }
                    if (array_key_exists('storage_location', $v)) {
                        $wsUpdates['rack_location'] = $v['storage_location'];
                    }
                    if ($wsUpdates) {
                        $part->warehouseStock->fill($wsUpdates)->save();
                    }
                }

                if ($newStockQty !== null) {
                    if ($part->part_source === 'SUPPLIER_STOCK' && $part->vendor_id) {
                        $currentSupQty = (int) VendorStock::query()
                            ->where('part_id', $part->id)
                            ->where('vendor_id', $part->vendor_id)
                            ->lockForUpdate()
                            ->value('available_quantity');
                        $delta = $newStockQty - $currentSupQty;
                        if ($delta !== 0) {
                            $this->stockService->adjustSupplierStock(
                                vendorId: $part->vendor_id,
                                partId: $part->id,
                                quantityChange: $delta,
                                purchasePrice: (float) ($part->purchase_price ?? 0),
                                reason: "Stock quantity edited on part '{$part->name}' ({$currentSupQty} → {$newStockQty}).",
                                movementType: $delta > 0 ? 'ADJUSTMENT_IN' : 'ADJUSTMENT_OUT',
                                actor: $request->user(),
                            );
                        }
                    } else {
                        $ws = $this->stockService->lockOrCreateWarehouseRow($part->id, $request->user());
                        $minAllowed = (int) $ws->quantity_reserved + (int) $ws->quantity_damaged;
                        if ($newStockQty < $minAllowed) {
                            throw new InvalidArgumentException("Stock quantity cannot be less than reserved/damaged units ({$minAllowed}).");
                        }
                        $delta = $newStockQty - (int) $ws->quantity_on_hand;
                        if ($delta > 0) {
                            $this->stockService->receiveIntoWarehouse(
                                partId: $part->id,
                                quantity: $delta,
                                unitCost: (float) ($part->purchase_price ?? $part->selling_price ?? 0),
                                movementType: 'ADJUSTMENT_IN',
                                notes: "Stock quantity edited on part '{$part->name}' ({$ws->quantity_on_hand} → {$newStockQty}).",
                                actor: $request->user(),
                            );
                        } elseif ($delta < 0) {
                            $this->stockService->adjustWarehouse(
                                partId: $part->id,
                                type: 'ADJUSTMENT_OUT',
                                quantity: abs($delta),
                                reason: "Stock quantity edited on part '{$part->name}' ({$ws->quantity_on_hand} → {$newStockQty}).",
                                actor: $request->user(),
                            );
                        }
                    }
                }

                if (! array_key_exists('is_active', $v)) {
                    $this->stockService->syncPartStockStatus($part->id);
                }

                AuditLogger::log('SPHERE_PART_UPDATED', 'catalogue', "Updated part '{$part->name}'.", $request->user(), Part::class, $part->id, null, $request);
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Part updated.',
            'data' => $this->formatPart($part->fresh(['category:id,name', 'subcategory:id,name', 'vendor:id,vendor_code,shop_name,status', 'warehouseStock', 'vendorStocks'])),
        ]);
    }

    public function adjustStock(Request $request, Part $part): JsonResponse
    {
        $v = $request->validate([
            'mode' => ['required', 'string', 'in:ADD,REDUCE,DAMAGED'],
            'quantity' => ['required', 'integer', 'min:1'],
            'unit_cost' => ['nullable', 'numeric', 'min:0'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ]);

        try {
            DB::transaction(function () use ($part, $v, $request) {
                $qty = (int) $v['quantity'];
                if ($part->part_source === 'SUPPLIER_STOCK' && $part->vendor_id) {
                    $delta = $v['mode'] === 'ADD' ? $qty : -$qty;
                    $type = $v['mode'] === 'ADD' ? 'ADJUSTMENT_IN' : 'ADJUSTMENT_OUT';
                    $this->stockService->adjustSupplierStock(
                        vendorId: $part->vendor_id,
                        partId: $part->id,
                        quantityChange: $delta,
                        purchasePrice: (float) ($v['unit_cost'] ?? $part->purchase_price ?? 0),
                        reason: $v['reason'],
                        movementType: $type,
                        actor: $request->user(),
                    );
                } else {
                    if ($v['mode'] === 'ADD') {
                        $this->stockService->receiveIntoWarehouse(
                            partId: $part->id,
                            quantity: $qty,
                            unitCost: (float) ($v['unit_cost'] ?? $part->purchase_price ?? $part->selling_price ?? 0),
                            movementType: 'ADJUSTMENT_IN',
                            notes: $v['reason'],
                            actor: $request->user(),
                        );
                    } elseif ($v['mode'] === 'REDUCE') {
                        $this->stockService->adjustWarehouse($part->id, 'ADJUSTMENT_OUT', $qty, $v['reason'], $request->user());
                    } else {
                        $this->stockService->adjustWarehouse($part->id, 'DAMAGED_MARK', $qty, $v['reason'], $request->user());
                    }
                }
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Stock updated successfully.',
            'data' => $this->formatPart($part->fresh(['category:id,name', 'subcategory:id,name', 'vendor:id,vendor_code,shop_name,status', 'warehouseStock', 'vendorStocks'])),
        ]);
    }

    public function addImages(Request $request, Part $part): JsonResponse
    {
        $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => ['file', 'max:5120', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp'],
        ]);

        $images = $part->images ?? [];
        try {
            foreach ($request->file('images') as $file) {
                $saved = $this->mediaService->store($file, 'sphere-parts', 'image');
                $images[] = [
                    'id' => Str::uuid()->toString(),
                    'file_path' => $saved['file_path'],
                    'original_name' => $saved['original_name'],
                    'mime_type' => $saved['mime_type'],
                    'file_size' => $saved['file_size'],
                    'is_primary' => count($images) === 0,
                ];
            }
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $part->forceFill([
            'images' => $images,
            'primary_photo_path' => $part->primary_photo_path ?: ($images[0]['file_path'] ?? null),
        ])->save();

        return response()->json([
            'success' => true,
            'message' => 'Images added.',
            'data' => $this->formatPart($part->fresh(['category:id,name', 'subcategory:id,name', 'vendor:id,vendor_code,shop_name,status', 'warehouseStock', 'vendorStocks'])),
        ]);
    }

    public function removeImage(Part $part, string $imageId): JsonResponse
    {
        $images = collect($part->images ?? []);
        if ($images->count() <= 1) {
            return response()->json(['success' => false, 'message' => 'A part must retain at least one image.'], 422);
        }

        $remaining = $images->reject(fn ($img) => ($img['id'] ?? '') === $imageId)->values()->all();
        $part->forceFill([
            'images' => $remaining,
            'primary_photo_path' => $remaining[0]['file_path'] ?? null,
        ])->save();

        return response()->json([
            'success' => true,
            'message' => 'Image removed.',
            'data' => $this->formatPart($part->fresh(['category:id,name', 'subcategory:id,name', 'vendor:id,vendor_code,shop_name,status', 'warehouseStock', 'vendorStocks'])),
        ]);
    }

    /**
     * Exact case-insensitive filename-to-part_name matcher (NO partial/fuzzy matching).
     */
    private function matchPartByFilename(string $rawFilename, array $partsByLowerName): array
    {
        $safeBase = basename(str_replace('\\', '/', $rawFilename));
        $stem = trim((string) pathinfo($safeBase, PATHINFO_FILENAME));
        if ($stem === '' || str_contains($rawFilename, '..')) {
            return [
                'filename' => $safeBase,
                'lookup_name' => $stem,
                'status' => 'NOT_MATCHED',
                'part_id' => null,
                'matched_part_name' => null,
                'reason' => 'No matching part found for this image.',
            ];
        }

        $key = mb_strtolower($stem);
        $matches = $partsByLowerName[$key] ?? [];

        if (count($matches) === 0) {
            return [
                'filename' => $safeBase,
                'lookup_name' => $stem,
                'status' => 'NOT_MATCHED',
                'part_id' => null,
                'matched_part_name' => null,
                'reason' => 'No matching part found for this image.',
            ];
        }

        if (count($matches) > 1) {
            return [
                'filename' => $safeBase,
                'lookup_name' => $stem,
                'status' => 'AMBIGUOUS',
                'part_id' => null,
                'matched_part_name' => null,
                'reason' => 'Ambiguous match: '.count($matches).' parts share the exact name "'.$matches[0]->name.'".',
            ];
        }

        /** @var Part $matched */
        $matched = $matches[0];

        return [
            'filename' => $safeBase,
            'lookup_name' => $stem,
            'status' => 'MATCHED',
            'part_id' => $matched->id,
            'matched_part_name' => $matched->name,
            'reason' => null,
        ];
    }

    private function buildPartsNameIndex(): array
    {
        $index = [];
        foreach (Part::query()->select(['id', 'name', 'images', 'primary_photo_path'])->get() as $part) {
            $key = mb_strtolower(trim($part->name));
            $index[$key][] = $part;
        }

        return $index;
    }

    public function bulkPreviewImages(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'filenames' => ['required', 'array', 'min:1', 'max:100'],
            'filenames.*' => ['required', 'string', 'max:255'],
        ]);

        $index = $this->buildPartsNameIndex();
        $rows = [];
        $matchedCount = 0;
        $unmatchedCount = 0;
        $ambiguousCount = 0;

        foreach ($validated['filenames'] as $filename) {
            $m = $this->matchPartByFilename($filename, $index);
            if ($m['status'] === 'MATCHED') {
                $matchedCount++;
            } elseif ($m['status'] === 'AMBIGUOUS') {
                $ambiguousCount++;
            } else {
                $unmatchedCount++;
            }
            $rows[] = $m;
        }

        return response()->json([
            'success' => true,
            'message' => "Preview ready: {$matchedCount} matched, {$unmatchedCount} unmatched, {$ambiguousCount} ambiguous.",
            'data' => [
                'total_selected' => count($rows),
                'matched_count' => $matchedCount,
                'unmatched_count' => $unmatchedCount,
                'ambiguous_count' => $ambiguousCount,
                'rows' => $rows,
            ],
        ]);
    }

    public function bulkUploadImages(Request $request): JsonResponse
    {
        $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:100'],
        ]);

        $files = $request->file('images') ?? [];
        $index = $this->buildPartsNameIndex();
        $allowedExts = ['jpg', 'jpeg', 'png', 'webp'];
        $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
        $maxBytes = 5 * 1024 * 1024;

        $uploaded = [];
        $unmatched = [];
        $ambiguous = [];
        $failed = [];

        foreach ($files as $file) {
            if (! $file || ! $file->isValid()) {
                $failed[] = ['filename' => $file?->getClientOriginalName() ?: 'unknown', 'reason' => 'File upload failed or corrupted.'];

                continue;
            }

            $origName = basename(str_replace('\\', '/', $file->getClientOriginalName()));
            $ext = strtolower($file->getClientOriginalExtension());
            $mime = strtolower((string) $file->getMimeType());

            if (! in_array($ext, $allowedExts, true) || ! in_array($mime, $allowedMimes, true)) {
                $failed[] = ['filename' => $origName, 'reason' => 'Unsupported file type. Only JPG, JPEG, PNG, and WEBP images are allowed.'];

                continue;
            }

            if ($file->getSize() > $maxBytes) {
                $failed[] = ['filename' => $origName, 'reason' => 'File exceeds maximum allowed size of 5 MB.'];

                continue;
            }

            $match = $this->matchPartByFilename($origName, $index);
            if ($match['status'] === 'NOT_MATCHED') {
                $unmatched[] = ['filename' => $origName, 'reason' => $match['reason']];

                continue;
            }
            if ($match['status'] === 'AMBIGUOUS') {
                $ambiguous[] = ['filename' => $origName, 'reason' => $match['reason']];

                continue;
            }

            try {
                DB::transaction(function () use ($match, $file, $origName, &$uploaded) {
                    $part = Part::query()->whereKey($match['part_id'])->lockForUpdate()->firstOrFail();
                    $saved = $this->mediaService->store($file, 'sphere-parts', 'image');
                    $images = is_array($part->images) ? $part->images : [];
                    $images[] = [
                        'id' => Str::uuid()->toString(),
                        'file_path' => $saved['file_path'],
                        'original_name' => $origName,
                        'mime_type' => $saved['mime_type'],
                        'file_size' => $saved['file_size'],
                        'is_primary' => count($images) === 0,
                    ];

                    $part->forceFill([
                        'images' => $images,
                        'primary_photo_path' => $part->primary_photo_path ?: $saved['file_path'],
                    ])->save();

                    $uploaded[] = [
                        'filename' => $origName,
                        'part_id' => $part->id,
                        'part_name' => $part->name,
                    ];
                });
            } catch (InvalidArgumentException $e) {
                $failed[] = ['filename' => $origName, 'reason' => $e->getMessage()];
            } catch (\Throwable) {
                $failed[] = ['filename' => $origName, 'reason' => 'Failed to save image securely.'];
            }
        }

        AuditLogger::log(
            'PARTS_BULK_IMAGES_UPLOADED',
            'catalogue',
            'Bulk image upload completed: '.count($uploaded).' uploaded, '.count($unmatched).' unmatched, '.count($ambiguous).' ambiguous, '.count($failed).' failed.',
            $request->user(),
            null,
            null,
            [
                'total_selected' => count($files),
                'uploaded_count' => count($uploaded),
                'unmatched_count' => count($unmatched),
                'ambiguous_count' => count($ambiguous),
                'failed_count' => count($failed),
            ],
            $request,
        );

        return response()->json([
            'success' => true,
            'message' => 'Uploaded '.count($uploaded).' of '.count($files).' image(s).',
            'data' => [
                'total_selected' => count($files),
                'uploaded_count' => count($uploaded),
                'uploaded' => $uploaded,
                'unmatched' => $unmatched,
                'ambiguous' => $ambiguous,
                'failed' => $failed,
            ],
        ]);
    }

    public function streamImage(Part $part, string $imageId): StreamedResponse
    {
        $img = collect($part->images ?? [])->firstWhere('id', $imageId);
        abort_unless($img && ! empty($img['file_path']), 404);

        return $this->mediaService->stream($img['file_path'], $img['original_name'], $img['mime_type']);
    }

    private function resolveCategoryPair(string $catName, ?string $subName, float $defaultGst = 0.0): array
    {
        $category = PartCategory::withTrashed()->whereRaw('LOWER(name) = ?', [strtolower($catName)])->first();
        if (! $category) {
            $category = PartCategory::query()->create([
                'parent_id' => null,
                'name' => $catName,
                'slug' => Str::slug($catName).'-'.strtolower(Str::random(4)),
                'default_gst_rate' => $defaultGst,
                'is_active' => true,
            ]);
        } elseif ($category->trashed()) {
            $category->restore();
        }

        $subCategory = null;
        if ($subName !== null && $subName !== '') {
            $subCategory = PartCategory::withTrashed()->whereRaw('LOWER(name) = ?', [strtolower($subName)])->first();
            if (! $subCategory) {
                $subCategory = PartCategory::query()->create([
                    'parent_id' => $category->id,
                    'name' => $subName,
                    'slug' => Str::slug("{$category->name}-{$subName}").'-'.strtolower(Str::random(4)),
                    'default_gst_rate' => $defaultGst,
                    'is_active' => true,
                ]);
            } elseif ($subCategory->trashed()) {
                $subCategory->restore();
            }
        }

        return [$category, $subCategory];
    }

    private function formatPart(Part $part): array
    {
        $images = collect($part->images ?? [])->map(fn ($img) => [
            'id' => $img['id'],
            'original_name' => $img['original_name'] ?? 'image.jpg',
            'mime_type' => $img['mime_type'] ?? 'image/jpeg',
            'file_size' => $img['file_size'] ?? 0,
            'external_url' => $img['external_url'] ?? null,
            'is_primary' => (bool) ($img['is_primary'] ?? false),
        ])->values()->all();

        $ws = $part->warehouseStock;
        $isSupplier = $part->part_source === 'SUPPLIER_STOCK' && $part->vendor_id;
        $supplierStockQty = $isSupplier
            ? (int) $part->vendorStocks->where('vendor_id', $part->vendor_id)->sum('available_quantity')
            : 0;
        $availableStock = $isSupplier
            ? $supplierStockQty
            : ($ws ? (int) $ws->available_quantity : 0);

        return [
            'id' => $part->id,
            'name' => $part->name,
            'category_name' => $part->category_name ?: ($part->category?->name ?? 'General'),
            'subcategory_id' => $part->subcategory_id,
            'subcategory_name' => $part->subcategory_name ?: $part->subcategory?->name,
            'part_source' => $part->part_source ?: 'OUR_STOCK',
            'brand' => $part->brand,
            'part_number' => $part->part_number,
            'compatible_equipment' => $part->compatible_equipment,
            'model_type' => $part->model_type,
            'description' => $part->description,
            'condition_type' => $part->condition_type,
            'unit' => $part->unit,
            'selling_price' => (float) ($part->selling_price ?: ($ws?->default_selling_price ?? 0)),
            'purchase_price' => $part->purchase_price !== null ? (float) $part->purchase_price : null,
            'gst_rate' => $part->gst_rate !== null ? (float) $part->gst_rate : null,
            'vendor_id' => $part->vendor_id,
            'supplier' => $part->vendor ? [
                'id' => $part->vendor->id,
                'supplier_code' => $part->vendor->vendor_code,
                'shop_name' => $part->vendor->shop_name,
                'status' => $part->vendor->status,
            ] : null,
            'vendor' => $part->vendor ? [
                'id' => $part->vendor->id,
                'vendor_code' => $part->vendor->vendor_code,
                'shop_name' => $part->vendor->shop_name,
                'status' => $part->vendor->status,
            ] : null,
            'stock_status' => $availableStock > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
            'warranty_details' => $part->warranty_details,
            'storage_location' => $part->storage_location ?: $ws?->rack_location,
            'stock_quantity' => $isSupplier ? $supplierStockQty : ($ws ? (int) $ws->quantity_on_hand : 0),
            'available_stock' => $availableStock,
            'available_quantity' => $availableStock,
            'quantity_on_hand' => $isSupplier ? $supplierStockQty : ($ws ? (int) $ws->quantity_on_hand : 0),
            'quantity_reserved' => $isSupplier ? 0 : ($ws ? (int) $ws->quantity_reserved : 0),
            'quantity_damaged' => $isSupplier ? 0 : ($ws ? (int) $ws->quantity_damaged : 0),
            'images' => $images,
            'has_legacy_photo' => ! empty($part->primary_photo_path) && count($images) === 0,
            'is_active' => (bool) $part->is_active,
            'manually_disabled' => (bool) $part->manually_disabled,
            'created_at' => $part->created_at?->toIso8601String(),
        ];
    }
}
