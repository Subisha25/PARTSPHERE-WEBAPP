<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('otp_verifications', function (Blueprint $table) {
            $table->id();
            $table->string('mobile', 20)->index();
            $table->string('purpose', 40)->default('TECHNICIAN_REGISTRATION')->index();
            $table->string('otp_hash');
            $table->timestamp('expires_at')->index();
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->unsignedTinyInteger('max_attempts')->default(5);
            $table->timestamp('resend_available_at');
            $table->timestamp('verified_at')->nullable()->index();
            $table->string('verification_token_hash')->nullable();
            $table->timestamp('verification_token_expires_at')->nullable();
            $table->timestamp('consumed_at')->nullable();
            $table->string('provider', 40)->default('disabled');
            $table->string('delivery_status', 30)->default('PENDING'); // SENT, FAILED, DEV_LOCAL_ONLY
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
            $table->index(['mobile', 'purpose', 'verified_at'], 'otp_mobile_purpose_verified_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('otp_verifications');
    }
};
