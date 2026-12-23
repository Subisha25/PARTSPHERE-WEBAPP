<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // SUPER_ADMIN_WAREHOUSE_STOCK (strictly owned by Super Admin)
        Schema::create('warehouse_stock', function (Blueprint $table) {
            $table->id();
            $table->foreignId('part_id')->unique()->constrained()->restrictOnDelete();
            $table->string('rack_location', 60)->nullable();
            $table->string('sku_batch', 60)->nullable();
            $table->unsignedInteger('quantity_on_hand')->default(0);
            $table->unsignedInteger('quantity_reserved')->default(0);
            $table->unsignedInteger('reorder_level')->default(0);
            $table->decimal('average_cost_price', 12, 2)->default(0.00);
            $table->decimal('default_selling_price', 12, 2)->default(0.00);
            $table->string('condition_status', 30)->default('INSPECTED')->index();
            $table->timestamp('last_inspected_at')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // VENDOR_AVAILABLE_STOCK (owned by external vendor; NEVER counted as warehouse stock before purchase & receipt)
        Schema::create('vendor_stock', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vendor_id')->constrained()->cascadeOnDelete();
            $table->foreignId('part_id')->constrained()->restrictOnDelete();
            $table->string('part_number', 100)->index();
            $table->string('brand', 120)->nullable();
            $table->text('compatible_vehicle')->nullable();
            $table->unsignedInteger('available_quantity')->default(0);
            $table->decimal('purchase_price', 12, 2)->default(0.00);
            $table->date('last_verified_date')->nullable()->index();
            $table->json('part_photos')->nullable();
            $table->string('stock_status', 30)->default('AVAILABLE')->index(); // AVAILABLE, LOW, OUT_OF_STOCK, UNVERIFIED
            $table->text('notes')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['vendor_id', 'part_id']);
        });

        // Immutable ledger for warehouse stock inflows, reservations, releases, and dispatches
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->string('inventory_type', 40)->index(); // SUPER_ADMIN_WAREHOUSE_STOCK, VENDOR_AVAILABLE_STOCK
            $table->foreignId('part_id')->constrained()->restrictOnDelete();
            $table->foreignId('vendor_id')->nullable()->constrained()->nullOnDelete();
            $table->string('movement_type', 40)->index(); // PURCHASE_RECEIPT, RESERVATION, RELEASE, DISPATCH, ADJUSTMENT_IN, ADJUSTMENT_OUT, VENDOR_UPDATE
            $table->integer('quantity_change');
            $table->integer('quantity_before');
            $table->integer('quantity_after');
            $table->string('reference_type', 60)->nullable();
            $table->unsignedBigInteger('reference_id')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('acted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->index(['reference_type', 'reference_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('vendor_stock');
        Schema::dropIfExists('warehouse_stock');
    }
};
