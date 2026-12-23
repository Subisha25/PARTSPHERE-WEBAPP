<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Vendors are managed exclusively by Super Admin and intentionally have NO login/user account.
        Schema::create('vendors', function (Blueprint $table) {
            $table->id();
            $table->string('vendor_code', 30)->unique();
            $table->string('full_name');
            $table->string('shop_name')->index();
            $table->string('mobile', 20)->index();
            $table->string('alternate_mobile', 20)->nullable();
            $table->text('address');
            $table->string('city', 100)->index();
            $table->string('district', 100)->nullable();
            $table->string('state', 100)->index();
            $table->string('pincode', 12)->nullable();
            $table->text('business_details')->nullable();
            $table->string('gstin', 20)->nullable()->index();
            $table->string('status', 30)->default('IDENTIFIED')->index(); // IDENTIFIED, VISIT_SCHEDULED, UNDER_REVIEW, VERIFIED, REJECTED, INACTIVE
            $table->date('physical_visit_date')->nullable();
            $table->text('admin_verification_notes')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('vendor_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vendor_id')->constrained()->cascadeOnDelete();
            $table->string('document_type', 40)->index(); // IDENTITY_PROOF, SHOP_PHOTO, GST_CERTIFICATE, BUSINESS_CARD, OTHER
            $table->string('disk', 30)->default('private');
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->string('capture_source', 20)->default('UPLOAD');
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('vendor_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vendor_id')->constrained()->cascadeOnDelete();
            $table->date('scheduled_date');
            $table->date('visited_date')->nullable();
            $table->boolean('identity_verified')->default(false);
            $table->boolean('shop_existence_verified')->default(false);
            $table->boolean('parts_inspected')->default(false);
            $table->boolean('part_numbers_checked')->default(false);
            $table->string('outcome', 30)->default('SCHEDULED')->index(); // SCHEDULED, COMPLETED, APPROVED, REJECTED, FOLLOW_UP
            $table->text('notes')->nullable();
            $table->foreignId('conducted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vendor_visits');
        Schema::dropIfExists('vendor_documents');
        Schema::dropIfExists('vendors');
    }
};
