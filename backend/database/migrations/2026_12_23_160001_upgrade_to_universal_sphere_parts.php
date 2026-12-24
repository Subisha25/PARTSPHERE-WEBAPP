<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE parts MODIFY brand VARCHAR(120) NULL');
            DB::statement('ALTER TABLE parts MODIFY part_number VARCHAR(100) NULL');
            DB::statement('ALTER TABLE parts MODIFY gst_rate DECIMAL(5,2) NULL DEFAULT 0.00');
            DB::statement('ALTER TABLE parts_requests MODIFY vehicle_brand_name VARCHAR(120) NULL');
            DB::statement('ALTER TABLE parts_requests MODIFY vehicle_model_name VARCHAR(120) NULL');
        } else {
            Schema::table('parts', function (Blueprint $table) {
                $table->string('brand', 120)->nullable()->change();
                $table->string('part_number', 100)->nullable()->change();
                $table->decimal('gst_rate', 5, 2)->nullable()->default(0.00)->change();
            });
            Schema::table('parts_requests', function (Blueprint $table) {
                $table->string('vehicle_brand_name', 120)->nullable()->change();
                $table->string('vehicle_model_name', 120)->nullable()->change();
            });
        }

        Schema::table('parts', function (Blueprint $table) {
            if (! Schema::hasColumn('parts', 'category_name')) {
                $table->string('category_name', 150)->nullable()->index()->after('part_category_id');
            }
            if (! Schema::hasColumn('parts', 'compatible_equipment')) {
                $table->string('compatible_equipment', 255)->nullable()->index()->after('part_number');
            }
            if (! Schema::hasColumn('parts', 'model_type')) {
                $table->string('model_type', 150)->nullable()->after('compatible_equipment');
            }
            if (! Schema::hasColumn('parts', 'selling_price')) {
                $table->decimal('selling_price', 12, 2)->default(0.00)->after('unit');
            }
            if (! Schema::hasColumn('parts', 'purchase_price')) {
                $table->decimal('purchase_price', 12, 2)->nullable()->after('selling_price');
            }
            if (! Schema::hasColumn('parts', 'vendor_id')) {
                $table->foreignId('vendor_id')->nullable()->after('purchase_price')->constrained('vendors')->nullOnDelete();
            }
            if (! Schema::hasColumn('parts', 'min_stock_alert')) {
                $table->unsignedInteger('min_stock_alert')->default(0)->after('vendor_id');
            }
            if (! Schema::hasColumn('parts', 'warranty_details')) {
                $table->string('warranty_details', 255)->nullable()->after('min_stock_alert');
            }
            if (! Schema::hasColumn('parts', 'storage_location')) {
                $table->string('storage_location', 120)->nullable()->after('warranty_details');
            }
            if (! Schema::hasColumn('parts', 'images')) {
                $table->json('images')->nullable()->after('primary_photo_path');
            }
        });

        // Backfill category_name for any existing parts safely without altering business values.
        $existingParts = DB::table('parts')->whereNull('category_name')->get(['id', 'part_category_id']);
        foreach ($existingParts as $ep) {
            $catName = DB::table('part_categories')->where('id', $ep->part_category_id)->value('name');
            if ($catName) {
                DB::table('parts')->where('id', $ep->id)->update(['category_name' => $catName]);
            }
        }

        Schema::table('parts_requests', function (Blueprint $table) {
            if (! Schema::hasColumn('parts_requests', 'equipment_name')) {
                $table->string('equipment_name', 200)->nullable()->index()->after('technician_profile_id');
            }
            if (! Schema::hasColumn('parts_requests', 'category_name')) {
                $table->string('category_name', 150)->nullable()->index()->after('equipment_name');
            }
            if (! Schema::hasColumn('parts_requests', 'brand')) {
                $table->string('brand', 120)->nullable()->after('category_name');
            }
            if (! Schema::hasColumn('parts_requests', 'model_type')) {
                $table->string('model_type', 150)->nullable()->after('brand');
            }
            if (! Schema::hasColumn('parts_requests', 'expected_budget')) {
                $table->decimal('expected_budget', 12, 2)->nullable()->after('urgency');
            }
            if (! Schema::hasColumn('parts_requests', 'remarks')) {
                $table->text('remarks')->nullable()->after('expected_budget');
            }
        });

        Schema::table('parts_request_items', function (Blueprint $table) {
            if (! Schema::hasColumn('parts_request_items', 'equipment_name')) {
                $table->string('equipment_name', 200)->nullable()->after('part_category_id');
            }
            if (! Schema::hasColumn('parts_request_items', 'category_name')) {
                $table->string('category_name', 150)->nullable()->after('equipment_name');
            }
            if (! Schema::hasColumn('parts_request_items', 'model_type')) {
                $table->string('model_type', 150)->nullable()->after('category_name');
            }
            if (! Schema::hasColumn('parts_request_items', 'expected_budget')) {
                $table->decimal('expected_budget', 12, 2)->nullable()->after('required_quantity');
            }
        });

        Schema::table('vendors', function (Blueprint $table) {
            if (! Schema::hasColumn('vendors', 'business_type')) {
                $table->string('business_type', 120)->nullable()->after('business_details');
            }
            if (! Schema::hasColumn('vendors', 'products_supplied')) {
                $table->text('products_supplied')->nullable()->after('business_type');
            }
            if (! Schema::hasColumn('vendors', 'categories_supplied')) {
                $table->text('categories_supplied')->nullable()->after('products_supplied');
            }
            if (! Schema::hasColumn('vendors', 'application_source')) {
                $table->string('application_source', 30)->default('ADMIN')->index()->after('status');
            }
        });
    }

    public function down(): void
    {
        Schema::table('vendors', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('vendors', 'business_type') ? 'business_type' : null,
                Schema::hasColumn('vendors', 'products_supplied') ? 'products_supplied' : null,
                Schema::hasColumn('vendors', 'categories_supplied') ? 'categories_supplied' : null,
                Schema::hasColumn('vendors', 'application_source') ? 'application_source' : null,
            ]);
            if (Schema::hasColumn('vendors', 'application_source')) {
                $table->dropIndex(['application_source']);
            }
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('parts_request_items', function (Blueprint $table) {
            $cols = array_filter([
                Schema::hasColumn('parts_request_items', 'equipment_name') ? 'equipment_name' : null,
                Schema::hasColumn('parts_request_items', 'category_name') ? 'category_name' : null,
                Schema::hasColumn('parts_request_items', 'model_type') ? 'model_type' : null,
                Schema::hasColumn('parts_request_items', 'expected_budget') ? 'expected_budget' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('parts_requests', function (Blueprint $table) {
            if (Schema::hasColumn('parts_requests', 'equipment_name')) {
                $table->dropIndex(['equipment_name']);
            }
            if (Schema::hasColumn('parts_requests', 'category_name')) {
                $table->dropIndex(['category_name']);
            }
            $cols = array_filter([
                Schema::hasColumn('parts_requests', 'equipment_name') ? 'equipment_name' : null,
                Schema::hasColumn('parts_requests', 'category_name') ? 'category_name' : null,
                Schema::hasColumn('parts_requests', 'brand') ? 'brand' : null,
                Schema::hasColumn('parts_requests', 'model_type') ? 'model_type' : null,
                Schema::hasColumn('parts_requests', 'expected_budget') ? 'expected_budget' : null,
                Schema::hasColumn('parts_requests', 'remarks') ? 'remarks' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });

        Schema::table('parts', function (Blueprint $table) {
            if (Schema::hasColumn('parts', 'vendor_id')) {
                $table->dropForeign(['vendor_id']);
            }
            if (Schema::hasColumn('parts', 'category_name')) {
                $table->dropIndex(['category_name']);
            }
            if (Schema::hasColumn('parts', 'compatible_equipment')) {
                $table->dropIndex(['compatible_equipment']);
            }
            $cols = array_filter([
                Schema::hasColumn('parts', 'category_name') ? 'category_name' : null,
                Schema::hasColumn('parts', 'compatible_equipment') ? 'compatible_equipment' : null,
                Schema::hasColumn('parts', 'model_type') ? 'model_type' : null,
                Schema::hasColumn('parts', 'selling_price') ? 'selling_price' : null,
                Schema::hasColumn('parts', 'purchase_price') ? 'purchase_price' : null,
                Schema::hasColumn('parts', 'vendor_id') ? 'vendor_id' : null,
                Schema::hasColumn('parts', 'min_stock_alert') ? 'min_stock_alert' : null,
                Schema::hasColumn('parts', 'warranty_details') ? 'warranty_details' : null,
                Schema::hasColumn('parts', 'storage_location') ? 'storage_location' : null,
                Schema::hasColumn('parts', 'images') ? 'images' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};
