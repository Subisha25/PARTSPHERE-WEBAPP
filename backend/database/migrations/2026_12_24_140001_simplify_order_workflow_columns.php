<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'payment_status')) {
                $table->string('payment_status', 20)->default('PENDING')->index()->after('status');
            }
            if (! Schema::hasColumn('orders', 'payment_confirmed_at')) {
                $table->timestamp('payment_confirmed_at')->nullable()->after('payment_verified_at');
            }
            if (! Schema::hasColumn('orders', 'payment_confirmed_by')) {
                $table->foreignId('payment_confirmed_by')->nullable()->after('payment_confirmed_at')->constrained('users')->nullOnDelete();
            }
            if (! Schema::hasColumn('orders', 'packed_at')) {
                $table->timestamp('packed_at')->nullable()->after('confirmed_at');
            }
            if (! Schema::hasColumn('orders', 'shipped_at')) {
                $table->timestamp('shipped_at')->nullable()->after('dispatched_at');
            }
            if (! Schema::hasColumn('orders', 'technician_review')) {
                $table->text('technician_review')->nullable()->after('delivered_at');
            }
            if (! Schema::hasColumn('orders', 'completed_by')) {
                $table->foreignId('completed_by')->nullable()->after('completed_at')->constrained('users')->nullOnDelete();
            }
        });

        Schema::table('invoices', function (Blueprint $table) {
            if (! Schema::hasColumn('invoices', 'packed_date')) {
                $table->date('packed_date')->nullable()->after('payment_status');
            }
            if (! Schema::hasColumn('invoices', 'shipped_date')) {
                $table->date('shipped_date')->nullable()->after('packed_date');
            }
            if (! Schema::hasColumn('invoices', 'delivered_date')) {
                $table->date('delivered_date')->nullable()->after('shipped_date');
            }
            if (! Schema::hasColumn('invoices', 'courier_company')) {
                $table->string('courier_company', 120)->nullable()->after('delivered_date');
            }
            if (! Schema::hasColumn('invoices', 'tracking_number')) {
                $table->string('tracking_number', 120)->nullable()->after('courier_company');
            }
        });

        // Backfill payment_status cleanly for pre-existing verified orders without touching history
        DB::table('orders')
            ->whereNotNull('payment_verified_at')
            ->where('payment_status', 'PENDING')
            ->update([
                'payment_status' => 'SUCCESS',
                'payment_confirmed_at' => DB::raw('payment_verified_at'),
            ]);
    }

    public function down(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            foreach (['tracking_number', 'courier_company', 'delivered_date', 'shipped_date', 'packed_date'] as $col) {
                if (Schema::hasColumn('invoices', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('orders', function (Blueprint $table) {
            if (Schema::hasColumn('orders', 'completed_by')) {
                $table->dropConstrainedForeignId('completed_by');
            }
            if (Schema::hasColumn('orders', 'payment_confirmed_by')) {
                $table->dropConstrainedForeignId('payment_confirmed_by');
            }
            foreach (['technician_review', 'shipped_at', 'packed_at', 'payment_confirmed_at', 'payment_status'] as $col) {
                if (Schema::hasColumn('orders', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
