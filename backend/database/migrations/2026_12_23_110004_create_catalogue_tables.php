<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicle_brands', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120)->unique();
            $table->string('slug', 140)->unique();
            $table->string('country', 100)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('vehicle_models', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_brand_id')->constrained()->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('body_type', 60)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['vehicle_brand_id', 'name']);
        });

        Schema::create('vehicle_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_model_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('year_from')->index();
            $table->unsignedSmallInteger('year_to')->nullable()->index();
            $table->string('variant_name', 120);
            $table->string('fuel_type', 40)->nullable();
            $table->string('transmission', 40)->nullable();
            $table->string('engine_code', 80)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('part_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->nullable()->constrained('part_categories')->nullOnDelete();
            $table->string('name', 120)->unique();
            $table->string('slug', 140)->unique();
            $table->string('default_hsn_code', 20)->nullable();
            $table->decimal('default_gst_rate', 5, 2)->default(18.00);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('parts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('part_category_id')->constrained()->restrictOnDelete();
            $table->string('name');
            $table->string('brand', 120)->index();
            $table->string('part_number', 100)->index();
            $table->string('oem_number', 100)->nullable()->index();
            $table->string('hsn_code', 20)->nullable();
            $table->decimal('gst_rate', 5, 2)->default(18.00);
            $table->string('condition_type', 30)->default('OEM_NEW')->index(); // OEM_NEW, AFTERMARKET_NEW, REFURBISHED
            $table->string('unit', 20)->default('PCS');
            $table->text('description')->nullable();
            $table->string('primary_photo_path')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
            $table->unique(['brand', 'part_number']);
        });

        Schema::create('part_compatibilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('part_id')->constrained()->cascadeOnDelete();
            $table->foreignId('vehicle_brand_id')->constrained()->cascadeOnDelete();
            $table->foreignId('vehicle_model_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('vehicle_variant_id')->nullable()->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('year_from')->nullable()->index();
            $table->unsignedSmallInteger('year_to')->nullable()->index();
            $table->text('fitment_notes')->nullable();
            $table->boolean('is_verified')->default(false)->index();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('part_compatibilities');
        Schema::dropIfExists('parts');
        Schema::dropIfExists('part_categories');
        Schema::dropIfExists('vehicle_variants');
        Schema::dropIfExists('vehicle_models');
        Schema::dropIfExists('vehicle_brands');
    }
};
