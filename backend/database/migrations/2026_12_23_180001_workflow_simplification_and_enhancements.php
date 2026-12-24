<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parts', function (Blueprint $table) {
            if (! Schema::hasColumn('parts', 'subcategory_id')) {
                $table->foreignId('subcategory_id')->nullable()->after('category_name')->constrained('part_categories')->nullOnDelete();
            }
            if (! Schema::hasColumn('parts', 'subcategory_name')) {
                $table->string('subcategory_name', 150)->nullable()->index()->after('subcategory_id');
            }
            if (! Schema::hasColumn('parts', 'part_source')) {
                $table->string('part_source', 30)->default('OUR_STOCK')->index()->after('vendor_id');
            }
            if (! Schema::hasColumn('parts', 'stock_status')) {
                $table->string('stock_status', 30)->default('IN_STOCK')->index()->after('min_stock_alert');
            }
            if (! Schema::hasColumn('parts', 'manually_disabled')) {
                $table->boolean('manually_disabled')->default(false)->after('is_active');
            }
        });

        // Safely backfill existing parts stock_status and part_source without overwriting business data
        $parts = DB::table('parts')->get(['id', 'vendor_id', 'min_stock_alert', 'is_active']);
        foreach ($parts as $p) {
            $available = (int) DB::table('warehouse_stock')
                ->where('part_id', $p->id)
                ->selectRaw('COALESCE(SUM(quantity_on_hand - quantity_reserved - quantity_damaged), 0) as qty')
                ->value('qty');
            $stockStatus = $available <= 0
                ? 'OUT_OF_STOCK'
                : ($p->min_stock_alert > 0 && $available <= $p->min_stock_alert ? 'LOW_STOCK' : 'IN_STOCK');

            DB::table('parts')->where('id', $p->id)->update([
                'stock_status' => $stockStatus,
                'part_source' => $p->vendor_id ? 'SUPPLIER_STOCK' : 'OUR_STOCK',
            ]);
        }

        Schema::table('parts_requests', function (Blueprint $table) {
            if (! Schema::hasColumn('parts_requests', 'subcategory_name')) {
                $table->string('subcategory_name', 150)->nullable()->after('category_name');
            }
        });

        Schema::table('parts_request_items', function (Blueprint $table) {
            if (! Schema::hasColumn('parts_request_items', 'subcategory_name')) {
                $table->string('subcategory_name', 150)->nullable()->after('category_name');
            }
            if (! Schema::hasColumn('parts_request_items', 'is_manual_part')) {
                $table->boolean('is_manual_part')->default(false)->after('matched_part_id');
            }
        });

        Schema::table('technician_profiles', function (Blueprint $table) {
            if (! Schema::hasColumn('technician_profiles', 'latitude')) {
                $table->decimal('latitude', 10, 7)->nullable()->after('pincode');
            }
            if (! Schema::hasColumn('technician_profiles', 'longitude')) {
                $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            }
            if (! Schema::hasColumn('technician_profiles', 'selected_address')) {
                $table->text('selected_address')->nullable()->after('longitude');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'activation_token_hash')) {
                $table->string('activation_token_hash', 128)->nullable()->index()->after('password_changed_at');
            }
            if (! Schema::hasColumn('users', 'activation_token_expires_at')) {
                $table->timestamp('activation_token_expires_at')->nullable()->after('activation_token_hash');
            }
            if (! Schema::hasColumn('users', 'activated_at')) {
                $table->timestamp('activated_at')->nullable()->after('activation_token_expires_at');
            }
        });

        Schema::table('vendors', function (Blueprint $table) {
            if (! Schema::hasColumn('vendors', 'rejection_reason')) {
                $table->text('rejection_reason')->nullable()->after('admin_verification_notes');
            }
        });
    }

    public function down(): void
    {
        Schema::table('vendors', function (Blueprint $table) {
            if (Schema::hasColumn('vendors', 'rejection_reason')) {
                $table->dropColumn('rejection_reason');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'activation_token_hash')) {
                $table->dropIndex(['activation_token_hash']);
            }
            $cols = array_filter([
                Schema::hasColumn('users', 'activation_token_hash') ? 'activation_token_hash' : null,
                Schema::hasColumn('users', 'activation_token_expires_at') ? 'activation_token_expires_at' : null,
                Schema::hasColumn('users', 'activated_at') ? 'activated_at' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('technician_profiles', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('technician_profiles', 'latitude') ? 'latitude' : null,
                Schema::hasColumn('technician_profiles', 'longitude') ? 'longitude' : null,
                Schema::hasColumn('technician_profiles', 'selected_address') ? 'selected_address' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('parts_request_items', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('parts_request_items', 'subcategory_name') ? 'subcategory_name' : null,
                Schema::hasColumn('parts_request_items', 'is_manual_part') ? 'is_manual_part' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('parts_requests', function (Blueprint $table) {
            if (Schema::hasColumn('parts_requests', 'subcategory_name')) {
                $table->dropColumn('subcategory_name');
            }
        });

        Schema::table('parts', function (Blueprint $table) {
            if (Schema::hasColumn('parts', 'subcategory_id')) {
                $table->dropForeign(['subcategory_id']);
            }
            if (Schema::hasColumn('parts', 'subcategory_name')) {
                $table->dropIndex(['subcategory_name']);
            }
            if (Schema::hasColumn('parts', 'part_source')) {
                $table->dropIndex(['part_source']);
            }
            if (Schema::hasColumn('parts', 'stock_status')) {
                $table->dropIndex(['stock_status']);
            }
            $cols = array_filter([
                Schema::hasColumn('parts', 'subcategory_id') ? 'subcategory_id' : null,
                Schema::hasColumn('parts', 'subcategory_name') ? 'subcategory_name' : null,
                Schema::hasColumn('parts', 'part_source') ? 'part_source' : null,
                Schema::hasColumn('parts', 'stock_status') ? 'stock_status' : null,
                Schema::hasColumn('parts', 'manually_disabled') ? 'manually_disabled' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};
