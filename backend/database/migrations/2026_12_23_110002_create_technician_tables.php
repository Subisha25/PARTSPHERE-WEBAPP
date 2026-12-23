<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('technician_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('workshop_name');
            $table->text('workshop_address');
            $table->string('city', 100)->index();
            $table->string('district', 100)->index();
            $table->string('state', 100)->index();
            $table->string('pincode', 12)->index();
            $table->unsignedSmallInteger('years_of_experience')->default(0);
            $table->text('business_details')->nullable();
            $table->string('gstin', 20)->nullable();
            $table->string('verification_status', 30)->default('PENDING')->index();
            $table->text('rejection_reason')->nullable();
            $table->text('admin_notes')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('technician_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('technician_profile_id')->constrained()->cascadeOnDelete();
            $table->string('document_type', 40)->index(); // WORKSHOP_FRONT, VISITING_CARD, IDENTITY_PROOF, ADDRESS_PROOF, LIVE_SELFIE
            $table->string('disk', 30)->default('private');
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->string('sha256_hash', 64)->nullable();
            $table->string('capture_source', 20)->default('UPLOAD'); // UPLOAD, CAMERA
            $table->json('metadata')->nullable();
            $table->string('review_status', 30)->default('PENDING')->index(); // PENDING, APPROVED, REJECTED, REUPLOAD_REQUIRED
            $table->text('review_notes')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('technician_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('technician_profile_id')->constrained()->cascadeOnDelete();
            $table->string('from_status', 30)->nullable();
            $table->string('to_status', 30)->index();
            $table->text('notes')->nullable();
            $table->foreignId('acted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('technician_verifications');
        Schema::dropIfExists('technician_documents');
        Schema::dropIfExists('technician_profiles');
    }
};
