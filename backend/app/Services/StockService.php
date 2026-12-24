<?php

namespace App\Services;

use App\Models\Part;
use App\Models\StockMovement;
use App\Models\User;
use App\Models\VendorStock;
use App\Models\WarehouseStock;
use InvalidArgumentException;

class StockService
{
    /**
     * Recalculate a part's stock_status and automatic active/inactive state.
     * - When available stock reaches 0 -> OUT_OF_STOCK & is_active = false.
     * - When available stock > 0 -> LOW_STOCK or IN_STOCK, and reactivates ONLY if not manually_disabled.
     */
    public function syncPartStockStatus(int $partId): ?Part
    {
        $part = Part::query()->find($partId);
        if (! $part) {
            return null;
        }

        if ($part->part_source === 'SUPPLIER_STOCK' && $part->vendor_id) {
            $available = (int) VendorStock::query()
                ->where('part_id', $part->id)
                ->where('vendor_id', $part->vendor_id)
                ->sum('available_quantity');
        } else {
            $ws = WarehouseStock::query()->where('part_id', $part->id)->first();
            $available = $ws ? max(0, (int) $ws->quantity_on_hand - (int) $ws->quantity_reserved - (int) $ws->quantity_damaged) : 0;
        }

        $stockStatus = match (true) {
            $available <= 0 => 'OUT_OF_STOCK',
            $part->min_stock_alert > 0 && $available <= $part->min_stock_alert => 'LOW_STOCK',
            default => 'IN_STOCK',
        };

        $isActive = $part->is_active;
        if ($available <= 0) {
            $isActive = false;
        } elseif (! $part->manually_disabled) {
            $isActive = true;
        }

        $part->forceFill([
            'stock_status' => $stockStatus,
            'is_active' => $isActive,
        ])->save();

        return $part->fresh();
    }

    /**
     * Lock or create the warehouse_stock row for a given part inside an active DB transaction.
     */
    public function lockOrCreateWarehouseRow(int $partId, ?User $actor = null): WarehouseStock
    {
        $row = WarehouseStock::query()->where('part_id', $partId)->lockForUpdate()->first();
        if (! $row) {
            $row = WarehouseStock::query()->create([
                'part_id' => $partId,
                'quantity_on_hand' => 0,
                'quantity_reserved' => 0,
                'quantity_damaged' => 0,
                'reorder_level' => 0,
                'average_cost_price' => 0.00,
                'default_selling_price' => 0.00,
                'condition_status' => 'INSPECTED',
                'updated_by' => $actor?->id,
            ]);
            $row = WarehouseStock::query()->whereKey($row->id)->lockForUpdate()->firstOrFail();
        }

        return $row;
    }

    public function receiveIntoWarehouse(
        int $partId,
        int $quantity,
        float $unitCost,
        string $movementType = 'PURCHASE_RECEIPT',
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?int $vendorId = null,
        ?string $notes = null,
        ?User $actor = null,
    ): WarehouseStock {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Received quantity must be greater than zero.');
        }

        $row = $this->lockOrCreateWarehouseRow($partId, $actor);
        $before = $row->quantity_on_hand;
        $after = $before + $quantity;

        $totalValueBefore = $before * (float) $row->average_cost_price;
        $totalValueAdded = $quantity * $unitCost;
        $newAvgCost = $after > 0 ? round(($totalValueBefore + $totalValueAdded) / $after, 2) : 0.00;

        $row->forceFill([
            'quantity_on_hand' => $after,
            'average_cost_price' => $unitCost > 0 ? $newAvgCost : $row->average_cost_price,
            'last_inspected_at' => now(),
            'updated_by' => $actor?->id,
        ])->save();

        StockMovement::query()->create([
            'inventory_type' => 'SUPER_ADMIN_WAREHOUSE_STOCK',
            'part_id' => $partId,
            'vendor_id' => $vendorId,
            'movement_type' => $movementType,
            'quantity_change' => $quantity,
            'quantity_before' => $before,
            'quantity_after' => $after,
            'reference_type' => $referenceType,
            'reference_id' => $referenceId,
            'notes' => $notes,
            'acted_by' => $actor?->id,
        ]);

        $this->syncPartStockStatus($partId);

        return $row->fresh();
    }

    public function adjustWarehouse(
        int $partId,
        string $type,
        int $quantity,
        string $reason,
        ?User $actor = null,
    ): WarehouseStock {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Adjustment quantity must be greater than zero.');
        }

        $row = $this->lockOrCreateWarehouseRow($partId, $actor);
        $before = $row->quantity_on_hand;
        $available = $row->available_quantity;

        if ($type === 'ADJUSTMENT_IN') {
            $after = $before + $quantity;
            $change = $quantity;
            $row->quantity_on_hand = $after;
        } elseif ($type === 'ADJUSTMENT_OUT') {
            if ($quantity > $available) {
                throw new InvalidArgumentException("Insufficient unreserved warehouse stock. Available: {$available}.");
            }
            $after = $before - $quantity;
            $change = -$quantity;
            $row->quantity_on_hand = $after;
        } elseif ($type === 'DAMAGED_MARK') {
            if ($quantity > $available) {
                throw new InvalidArgumentException("Cannot mark more than available stock ({$available}) as damaged.");
            }
            $after = $before;
            $change = 0;
            $row->quantity_damaged += $quantity;
        } else {
            throw new InvalidArgumentException('Unsupported adjustment type.');
        }

        $row->updated_by = $actor?->id;
        $row->save();

        StockMovement::query()->create([
            'inventory_type' => 'SUPER_ADMIN_WAREHOUSE_STOCK',
            'part_id' => $partId,
            'movement_type' => $type,
            'quantity_change' => $change,
            'quantity_before' => $before,
            'quantity_after' => $after,
            'notes' => $reason,
            'acted_by' => $actor?->id,
        ]);

        $this->syncPartStockStatus($partId);

        return $row->fresh();
    }

    public function reserveForOrder(int $partId, int $quantity, int $orderId, ?User $actor = null): WarehouseStock
    {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Reservation quantity must be greater than zero.');
        }

        $row = $this->lockOrCreateWarehouseRow($partId, $actor);
        $available = $row->available_quantity;
        if ($quantity > $available) {
            throw new InvalidArgumentException("Insufficient warehouse stock for part #{$partId}. Required: {$quantity}, available: {$available}.");
        }

        $beforeReserved = $row->quantity_reserved;
        $row->forceFill([
            'quantity_reserved' => $beforeReserved + $quantity,
            'updated_by' => $actor?->id,
        ])->save();

        StockMovement::query()->create([
            'inventory_type' => 'SUPER_ADMIN_WAREHOUSE_STOCK',
            'part_id' => $partId,
            'movement_type' => 'RESERVATION',
            'quantity_change' => $quantity,
            'quantity_before' => $beforeReserved,
            'quantity_after' => $row->quantity_reserved,
            'reference_type' => 'Order',
            'reference_id' => $orderId,
            'notes' => "Reserved {$quantity} unit(s) for Order #{$orderId}.",
            'acted_by' => $actor?->id,
        ]);

        $this->syncPartStockStatus($partId);

        return $row->fresh();
    }

    public function dispatchReservedForOrder(int $partId, int $quantity, int $orderId, ?User $actor = null): WarehouseStock
    {
        $row = $this->lockOrCreateWarehouseRow($partId, $actor);
        if ($row->quantity_on_hand < $quantity) {
            throw new InvalidArgumentException("Insufficient on-hand stock to dispatch part #{$partId}.");
        }

        $beforeOnHand = $row->quantity_on_hand;
        $release = min($row->quantity_reserved, $quantity);
        $row->forceFill([
            'quantity_on_hand' => $beforeOnHand - $quantity,
            'quantity_reserved' => $row->quantity_reserved - $release,
            'updated_by' => $actor?->id,
        ])->save();

        StockMovement::query()->create([
            'inventory_type' => 'SUPER_ADMIN_WAREHOUSE_STOCK',
            'part_id' => $partId,
            'movement_type' => 'DISPATCH',
            'quantity_change' => -$quantity,
            'quantity_before' => $beforeOnHand,
            'quantity_after' => $row->quantity_on_hand,
            'reference_type' => 'Order',
            'reference_id' => $orderId,
            'notes' => "Dispatched {$quantity} unit(s) for Order #{$orderId}.",
            'acted_by' => $actor?->id,
        ]);

        $this->syncPartStockStatus($partId);

        return $row->fresh();
    }

    public function releaseReservedForOrder(int $partId, int $quantity, int $orderId, ?User $actor = null): void
    {
        $row = $this->lockOrCreateWarehouseRow($partId, $actor);
        $release = min($row->quantity_reserved, $quantity);
        if ($release <= 0) {
            return;
        }

        $before = $row->quantity_reserved;
        $row->forceFill([
            'quantity_reserved' => $before - $release,
            'updated_by' => $actor?->id,
        ])->save();

        StockMovement::query()->create([
            'inventory_type' => 'SUPER_ADMIN_WAREHOUSE_STOCK',
            'part_id' => $partId,
            'movement_type' => 'RELEASE',
            'quantity_change' => -$release,
            'quantity_before' => $before,
            'quantity_after' => $row->quantity_reserved,
            'reference_type' => 'Order',
            'reference_id' => $orderId,
            'notes' => "Released {$release} reserved unit(s) for Order #{$orderId}.",
            'acted_by' => $actor?->id,
        ]);

        $this->syncPartStockStatus($partId);
    }

    /**
     * Adjust Supplier-owned stock specifically (never touches warehouse or another supplier's stock).
     */
    public function adjustSupplierStock(
        int $vendorId,
        int $partId,
        int $quantityChange,
        float $purchasePrice,
        string $reason,
        string $movementType = 'ADJUSTMENT_IN',
        ?int $orderId = null,
        ?User $actor = null,
    ): VendorStock {
        $vs = VendorStock::query()
            ->where('vendor_id', $vendorId)
            ->where('part_id', $partId)
            ->lockForUpdate()
            ->first();

        if (! $vs) {
            if ($quantityChange < 0) {
                throw new InvalidArgumentException("Insufficient supplier stock for supplier #{$vendorId}.");
            }
            $part = Part::query()->find($partId);
            $vs = VendorStock::query()->create([
                'vendor_id' => $vendorId,
                'part_id' => $partId,
                'part_number' => $part?->part_number ?: "PART-{$partId}",
                'brand' => $part?->brand ?: 'Generic',
                'available_quantity' => 0,
                'purchase_price' => $purchasePrice,
                'stock_status' => 'OUT_OF_STOCK',
                'last_verified_date' => now()->toDateString(),
                'updated_by' => $actor?->id,
            ]);
            $vs = VendorStock::query()->whereKey($vs->id)->lockForUpdate()->firstOrFail();
        }

        $before = (int) $vs->available_quantity;
        $after = $before + $quantityChange;
        if ($after < 0) {
            throw new InvalidArgumentException("Insufficient supplier stock. Available: {$before}.");
        }

        $vs->forceFill([
            'available_quantity' => $after,
            'purchase_price' => $purchasePrice > 0 ? $purchasePrice : $vs->purchase_price,
            'stock_status' => $after > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK',
            'last_verified_date' => now()->toDateString(),
            'updated_by' => $actor?->id,
        ])->save();

        StockMovement::query()->create([
            'inventory_type' => 'VENDOR_AVAILABLE_STOCK',
            'part_id' => $partId,
            'vendor_id' => $vendorId,
            'movement_type' => $movementType,
            'quantity_change' => $quantityChange,
            'quantity_before' => $before,
            'quantity_after' => $after,
            'reference_type' => $orderId ? 'Order' : null,
            'reference_id' => $orderId,
            'notes' => $reason,
            'acted_by' => $actor?->id,
        ]);

        $this->syncPartStockStatus($partId);

        return $vs->fresh();
    }
}
