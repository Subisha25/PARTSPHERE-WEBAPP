<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Recompute any legacy LOW_STOCK rows purely from real available stock (never fabricate quantities!)
        $parts = DB::table('parts')->get(['id', 'part_source', 'vendor_id', 'stock_status']);
        foreach ($parts as $part) {
            if ($part->part_source === 'SUPPLIER_STOCK' && $part->vendor_id) {
                $available = (int) DB::table('vendor_stock')
                    ->where('part_id', $part->id)
                    ->where('vendor_id', $part->vendor_id)
                    ->whereNull('deleted_at')
                    ->sum('available_quantity');
            } else {
                $ws = DB::table('warehouse_stock')->where('part_id', $part->id)->first();
                $available = $ws
                    ? max(0, (int) $ws->quantity_on_hand - (int) $ws->quantity_reserved - (int) $ws->quantity_damaged)
                    : 0;
            }
            $newStatus = $available > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';
            if ($part->stock_status !== $newStatus) {
                DB::table('parts')->where('id', $part->id)->update(['stock_status' => $newStatus]);
            }
        }

        if (Schema::hasColumn('parts', 'min_stock_alert')) {
            Schema::table('parts', function (Blueprint $table) {
                $table->dropColumn('min_stock_alert');
            });
        }

        if (Schema::hasColumn('warehouse_stock', 'reorder_level')) {
            Schema::table('warehouse_stock', function (Blueprint $table) {
                $table->dropColumn('reorder_level');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('parts', 'min_stock_alert')) {
            Schema::table('parts', function (Blueprint $table) {
                $table->unsignedInteger('min_stock_alert')->default(0)->after('part_source');
            });
        }

        if (! Schema::hasColumn('warehouse_stock', 'reorder_level')) {
            Schema::table('warehouse_stock', function (Blueprint $table) {
                $table->unsignedInteger('reorder_level')->default(0)->after('quantity_damaged');
            });
        }
    }
};
