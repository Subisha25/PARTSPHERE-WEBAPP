<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->restrictOnDelete();
            $table->string('courier_company', 120)->nullable();
            $table->string('tracking_number', 120)->nullable()->index();
            $table->date('dispatch_date')->nullable();
            $table->date('estimated_delivery_date')->nullable();
            $table->date('actual_delivery_date')->nullable();
            $table->string('status', 30)->default('PREPARING')->index(); // PREPARING, PACKED, DISPATCHED, IN_TRANSIT, DELIVERED, ISSUE_REPORTED
            $table->text('notes')->nullable();
            $table->foreignId('dispatched_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('packing_evidence', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('shipment_id')->nullable()->constrained()->nullOnDelete();
            $table->boolean('part_verified')->default(false);
            $table->boolean('part_number_verified')->default(false);
            $table->boolean('quantity_verified')->default(false);
            $table->boolean('condition_verified')->default(false);
            $table->string('evidence_type', 40)->index(); // ACTUAL_PART_PHOTO, PACKING_VIDEO, PACKAGE_PHOTO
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

        Schema::create('delivery_evidence', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('shipment_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->string('evidence_type', 40)->index(); // UNBOXING_VIDEO, RECEIVED_PART_PHOTO, PACKAGE_CONDITION_PHOTO
            $table->string('disk', 30)->default('private');
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->boolean('quantity_ok')->nullable();
            $table->boolean('condition_ok')->nullable();
            $table->boolean('receipt_confirmed')->default(false);
            $table->text('notes')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('disputes', function (Blueprint $table) {
            $table->id();
            $table->string('dispute_number', 40)->unique();
            $table->foreignId('order_id')->constrained()->restrictOnDelete();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->string('reason_type', 40)->index(); // WRONG_PART, DAMAGED_PART, MISSING_QUANTITY, OTHER
            $table->text('description');
            $table->json('evidence_paths')->nullable();
            $table->string('status', 30)->default('OPEN')->index(); // OPEN, UNDER_REVIEW, EVIDENCE_REQUESTED, RESOLVED_REPLACEMENT, RESOLVED_REFUND, REJECTED, CLOSED
            $table->text('admin_resolution_notes')->nullable();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disputes');
        Schema::dropIfExists('delivery_evidence');
        Schema::dropIfExists('packing_evidence');
        Schema::dropIfExists('shipments');
    }
};
