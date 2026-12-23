<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('parts_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_number', 40)->unique();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->foreignId('vehicle_brand_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('vehicle_model_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('vehicle_variant_id')->nullable()->constrained()->nullOnDelete();
            $table->string('vehicle_brand_name', 120);
            $table->string('vehicle_model_name', 120);
            $table->unsignedSmallInteger('manufacturing_year')->nullable();
            $table->string('variant_name', 120)->nullable();
            $table->string('engine_number', 80)->nullable();
            $table->string('chassis_number', 80)->nullable();
            $table->string('urgency', 20)->default('NORMAL')->index(); // LOW, NORMAL, HIGH, URGENT
            $table->text('delivery_address');
            $table->string('contact_name', 120);
            $table->string('contact_mobile', 20);
            $table->string('status', 30)->default('SUBMITTED')->index(); // SUBMITTED, UNDER_REVIEW, NEED_MORE_INFO, SOURCING, QUOTED, ACCEPTED, DECLINED, CLOSED
            $table->text('admin_notes')->nullable();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('parts_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parts_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('part_category_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('matched_part_id')->nullable()->constrained('parts')->nullOnDelete();
            $table->string('part_name');
            $table->string('brand', 120)->nullable();
            $table->string('part_number', 100)->nullable()->index();
            $table->unsignedInteger('required_quantity')->default(1);
            $table->string('condition_preference', 30)->default('ANY'); // OEM_NEW, AFTERMARKET_NEW, REFURBISHED, ANY
            $table->text('description')->nullable();
            $table->json('photos')->nullable(); // damaged_part, part_label, reference_image
            $table->boolean('compatibility_verified')->default(false);
            $table->timestamps();
        });

        Schema::create('quotations', function (Blueprint $table) {
            $table->id();
            $table->string('quotation_number', 40)->unique();
            $table->foreignId('parts_request_id')->constrained()->restrictOnDelete();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('revision_number')->default(1);
            $table->foreignId('parent_quotation_id')->nullable()->constrained('quotations')->nullOnDelete();
            $table->decimal('subtotal', 12, 2)->default(0.00);
            $table->decimal('gst_total', 12, 2)->default(0.00);
            $table->decimal('courier_charges', 12, 2)->default(0.00);
            $table->decimal('grand_total', 12, 2)->default(0.00);
            $table->date('valid_until')->nullable()->index();
            $table->string('status', 30)->default('DRAFT')->index(); // DRAFT, SENT, REVISION_REQUESTED, REVISED, ACCEPTED, DECLINED, EXPIRED
            $table->text('terms_and_conditions')->nullable();
            $table->text('admin_notes')->nullable();
            $table->text('technician_response_notes')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('quotation_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quotation_id')->constrained()->cascadeOnDelete();
            $table->foreignId('parts_request_item_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('part_id')->nullable()->constrained()->nullOnDelete();
            $table->string('part_name');
            $table->string('brand', 120)->nullable();
            $table->string('part_number', 100)->nullable();
            $table->text('compatibility_details')->nullable();
            $table->json('actual_part_photos')->nullable();
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 12, 2)->default(0.00);
            $table->decimal('gst_rate', 5, 2)->default(18.00);
            $table->decimal('gst_amount', 12, 2)->default(0.00);
            $table->decimal('line_total', 12, 2)->default(0.00);
            $table->string('source_type', 30)->default('WAREHOUSE'); // WAREHOUSE, VENDOR_PROCUREMENT
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotation_items');
        Schema::dropIfExists('quotations');
        Schema::dropIfExists('parts_request_items');
        Schema::dropIfExists('parts_requests');
    }
};
