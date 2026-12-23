<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'mobile_verification_status')) {
                $table->string('mobile_verification_status', 30)->default('DEFERRED')->index()->after('mobile_verified_at');
            }
        });

        // Mark already-verified accounts honestly without touching mobile_verified_at.
        DB::table('users')
            ->whereNotNull('mobile_verified_at')
            ->update(['mobile_verification_status' => 'VERIFIED']);

        Schema::table('notifications', function (Blueprint $table) {
            if (! Schema::hasColumn('notifications', 'email_delivery_status')) {
                $table->string('email_delivery_status', 30)->default('PENDING')->index()->after('metadata');
            }
            if (! Schema::hasColumn('notifications', 'email_sent_at')) {
                $table->timestamp('email_sent_at')->nullable()->after('email_delivery_status');
            }
            if (! Schema::hasColumn('notifications', 'email_error')) {
                $table->string('email_error', 500)->nullable()->after('email_sent_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'mobile_verification_status')) {
                $table->dropIndex(['mobile_verification_status']);
                $table->dropColumn('mobile_verification_status');
            }
        });

        Schema::table('notifications', function (Blueprint $table) {
            if (Schema::hasColumn('notifications', 'email_delivery_status')) {
                $table->dropIndex(['email_delivery_status']);
            }
            $cols = array_filter([
                Schema::hasColumn('notifications', 'email_delivery_status') ? 'email_delivery_status' : null,
                Schema::hasColumn('notifications', 'email_sent_at') ? 'email_sent_at' : null,
                Schema::hasColumn('notifications', 'email_error') ? 'email_error' : null,
            ]);
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};
