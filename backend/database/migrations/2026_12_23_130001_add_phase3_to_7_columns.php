<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vendors', function (Blueprint $table) {
            if (! Schema::hasColumn('vendors', 'email')) {
                $table->string('email')->nullable()->after('alternate_mobile');
            }
        });

        Schema::table('part_compatibilities', function (Blueprint $table) {
            if (! Schema::hasColumn('part_compatibilities', 'engine_compatibility')) {
                $table->string('engine_compatibility', 120)->nullable()->after('year_to');
            }
            if (! Schema::hasColumn('part_compatibilities', 'chassis_compatibility')) {
                $table->string('chassis_compatibility', 120)->nullable()->after('engine_compatibility');
            }
        });

        Schema::table('warehouse_stock', function (Blueprint $table) {
            if (! Schema::hasColumn('warehouse_stock', 'quantity_damaged')) {
                $table->unsignedInteger('quantity_damaged')->default(0)->after('quantity_reserved');
            }
        });

        Schema::table('quotations', function (Blueprint $table) {
            if (! Schema::hasColumn('quotations', 'discount_amount')) {
                $table->decimal('discount_amount', 12, 2)->default(0.00)->after('courier_charges');
            }
        });

        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'discount_amount')) {
                $table->decimal('discount_amount', 12, 2)->default(0.00)->after('courier_charges');
            }
        });

        Schema::table('invoices', function (Blueprint $table) {
            if (! Schema::hasColumn('invoices', 'discount_amount')) {
                $table->decimal('discount_amount', 12, 2)->default(0.00)->after('courier_charges');
            }
        });

        Schema::table('purchase_orders', function (Blueprint $table) {
            if (! Schema::hasColumn('purchase_orders', 'vendor_contacted_at')) {
                $table->timestamp('vendor_contacted_at')->nullable()->after('ordered_date');
            }
            if (! Schema::hasColumn('purchase_orders', 'notes')) {
                $table->text('notes')->nullable()->after('inspection_notes');
            }
        });
    }

    public function down(): void
    {
        Schema::table('vendors', function (Blueprint $table) {
            if (Schema::hasColumn('vendors', 'email')) {
                $table->dropColumn('email');
            }
        });

        Schema::table('part_compatibilities', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('part_compatibilities', 'engine_compatibility') ? 'engine_compatibility' : null,
                Schema::hasColumn('part_compatibilities', 'chassis_compatibility') ? 'chassis_compatibility' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('warehouse_stock', function (Blueprint $table) {
            if (Schema::hasColumn('warehouse_stock', 'quantity_damaged')) {
                $table->dropColumn('quantity_damaged');
            }
        });

        Schema::table('quotations', function (Blueprint $table) {
            if (Schema::hasColumn('quotations', 'discount_amount')) {
                $table->dropColumn('discount_amount');
            }
        });

        Schema::table('orders', function (Blueprint $table) {
            if (Schema::hasColumn('orders', 'discount_amount')) {
                $table->dropColumn('discount_amount');
            }
        });

        Schema::table('invoices', function (Blueprint $table) {
            if (Schema::hasColumn('invoices', 'discount_amount')) {
                $table->dropColumn('discount_amount');
            }
        });

        Schema::table('purchase_orders', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('purchase_orders', 'vendor_contacted_at') ? 'vendor_contacted_at' : null,
                Schema::hasColumn('purchase_orders', 'notes') ? 'notes' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};
