<?php

namespace App\Services;

use App\Models\StockMovement;
use App\Models\User;
use App\Models\WarehouseStock;
use InvalidArgumentException;

class StockService
{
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
    }
}
