<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Part;
use App\Models\StockMovement;
use App\Models\Vendor;
use App\Models\VendorStock;
use App\Models\WarehouseStock;
use App\Services\AuditLogger;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class AdminInventoryController extends Controller
{
    public function __construct(private readonly StockService $stockService) {}

    public function warehouseIndex(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $lowOnly = $request->boolean('low_stock_only');

        $query = WarehouseStock::query()->with('part.category:id,name')->latest('updated_at');

        if ($search !== '') {
            $query->whereHas('part', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('part_number', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        if ($lowOnly) {
            $query->whereRaw('(quantity_on_hand - quantity_reserved - quantity_damaged) <= reorder_level');
        }

        return response()->json([
            'success' => true,
            'message' => 'Warehouse inventory retrieved (SUPER_ADMIN_WAREHOUSE_STOCK only).',
            'data' => $query->get(),
        ]);
    }

    public function warehouseReceive(Request $request): JsonResponse
    {
        $v = $request->validate([
            'part_id' => ['required', 'exists:parts,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
            'default_selling_price' => ['nullable', 'numeric', 'min:0'],
            'reorder_level' => ['nullable', 'integer', 'min:0'],
            'rack_location' => ['nullable', 'string', 'max:60'],
            'sku_batch' => ['nullable', 'string', 'max:60'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $stock = DB::transaction(function () use ($v, $request) {
            $row = $this->stockService->receiveIntoWarehouse(
                partId: (int) $v['part_id'],
                quantity: (int) $v['quantity'],
                unitCost: (float) $v['unit_cost'],
                movementType: 'PURCHASE_RECEIPT',
                notes: $v['notes'] ?? 'Direct warehouse stock receipt.',
                actor: $request->user(),
            );

            $meta = array_filter([
                'default_selling_price' => $v['default_selling_price'] ?? null,
                'reorder_level' => $v['reorder_level'] ?? null,
                'rack_location' => $v['rack_location'] ?? null,
                'sku_batch' => $v['sku_batch'] ?? null,
            ], fn ($val) => $val !== null);

            if ($meta) {
                $row->fill($meta)->save();
            }

            AuditLogger::log('WAREHOUSE_STOCK_RECEIVED', 'inventory', "Received {$v['quantity']} units into warehouse for part #{$v['part_id']}.", $request->user(), WarehouseStock::class, $row->id, $v, $request);

            return $row->fresh('part');
        });

        return response()->json(['success' => true, 'message' => 'Warehouse stock updated.', 'data' => $stock], 201);
    }

    public function warehouseAdjust(Request $request): JsonResponse
    {
        $v = $request->validate([
            'part_id' => ['required', 'exists:parts,id'],
            'adjustment_type' => ['required', 'string', 'in:ADJUSTMENT_IN,ADJUSTMENT_OUT,DAMAGED_MARK'],
            'quantity' => ['required', 'integer', 'min:1'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        try {
            $stock = DB::transaction(function () use ($v, $request) {
                $row = $this->stockService->adjustWarehouse(
                    partId: (int) $v['part_id'],
                    type: $v['adjustment_type'],
                    quantity: (int) $v['quantity'],
                    reason: $v['reason'],
                    actor: $request->user(),
                );
                AuditLogger::log('WAREHOUSE_STOCK_ADJUSTED', 'inventory', "{$v['adjustment_type']} ({$v['quantity']}) on part #{$v['part_id']}: {$v['reason']}", $request->user(), WarehouseStock::class, $row->id, $v, $request);

                return $row->fresh('part');
            });
        } catch (InvalidArgumentException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => 'Warehouse stock adjusted.', 'data' => $stock]);
    }

    public function movements(Request $request): JsonResponse
    {
        $q = StockMovement::query()->with(['part:id,name,brand,part_number', 'vendor:id,shop_name', 'actor:id,name'])->latest('id');
        if ($request->filled('part_id')) {
            $q->where('part_id', $request->integer('part_id'));
        }
        if ($request->filled('inventory_type')) {
            $q->where('inventory_type', $request->query('inventory_type'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Stock movements retrieved.',
            'data' => $q->limit(150)->get(),
        ]);
    }

    // --- Vendor Available Stock (STRICTLY separate from Warehouse Stock) ---
    public function vendorStockIndex(Request $request): JsonResponse
    {
        $q = VendorStock::query()->with(['vendor:id,vendor_code,shop_name,city,status', 'part:id,name,brand,part_number'])->latest('updated_at');
        if ($request->filled('vendor_id')) {
            $q->where('vendor_id', $request->integer('vendor_id'));
        }
        if ($request->filled('part_id')) {
            $q->where('part_id', $request->integer('part_id'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Vendor available stock retrieved (VENDOR_AVAILABLE_STOCK only).',
            'data' => $q->get(),
        ]);
    }

    public function storeVendorStock(Request $request): JsonResponse
    {
        $v = $request->validate([
            'vendor_id' => ['required', 'exists:vendors,id'],
            'part_id' => ['required', 'exists:parts,id'],
            'available_quantity' => ['required', 'integer', 'min:0'],
            'purchase_price' => ['required', 'numeric', 'min:0'],
            'compatible_vehicle' => ['nullable', 'string', 'max:500'],
            'last_verified_date' => ['nullable', 'date'],
            'stock_status' => ['required', 'string', 'in:AVAILABLE,LOW,OUT_OF_STOCK,UNVERIFIED'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $vendor = Vendor::query()->findOrFail($v['vendor_id']);
        $part = Part::query()->findOrFail($v['part_id']);

        $record = DB::transaction(function () use ($v, $vendor, $part, $request) {
            $existing = VendorStock::query()
                ->where('vendor_id', $vendor->id)
                ->where('part_id', $part->id)
                ->first();
            $before = $existing?->available_quantity ?? 0;

            $row = VendorStock::query()->updateOrCreate(
                ['vendor_id' => $vendor->id, 'part_id' => $part->id],
                [
                    'part_number' => $part->part_number,
                    'brand' => $part->brand,
                    'compatible_vehicle' => $v['compatible_vehicle'] ?? null,
                    'available_quantity' => $v['available_quantity'],
                    'purchase_price' => $v['purchase_price'],
                    'last_verified_date' => $v['last_verified_date'] ?? now()->toDateString(),
                    'stock_status' => $v['stock_status'],
                    'notes' => $v['notes'] ?? null,
                    'updated_by' => $request->user()->id,
                ],
            );

            StockMovement::query()->create([
                'inventory_type' => 'VENDOR_AVAILABLE_STOCK',
                'part_id' => $part->id,
                'vendor_id' => $vendor->id,
                'movement_type' => 'VENDOR_UPDATE',
                'quantity_change' => (int) $v['available_quantity'] - $before,
                'quantity_before' => $before,
                'quantity_after' => (int) $v['available_quantity'],
                'notes' => 'Vendor stock availability updated by Super Admin (not warehouse stock).',
                'acted_by' => $request->user()->id,
            ]);

            return $row->load(['vendor:id,vendor_code,shop_name,status', 'part:id,name,brand,part_number']);
        });

        AuditLogger::log('VENDOR_STOCK_UPDATED', 'inventory', "Updated vendor stock for {$vendor->shop_name} / {$part->part_number}.", $request->user(), VendorStock::class, $record->id, null, $request);

        return response()->json(['success' => true, 'message' => 'Vendor stock updated (separate from warehouse stock).', 'data' => $record], 201);
    }
}
