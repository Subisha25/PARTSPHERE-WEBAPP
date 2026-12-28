<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parts_requests', function (Blueprint $table) {
            if (! Schema::hasColumn('parts_requests', 'submission_mode')) {
                $table->string('submission_mode', 20)->default('FORM')->after('status')->index();
            }
            if (! Schema::hasColumn('parts_requests', 'request_language')) {
                $table->string('request_language', 10)->default('ta')->after('submission_mode');
            }
            if (! Schema::hasColumn('parts_requests', 'voice_transcript')) {
                $table->text('voice_transcript')->nullable()->after('request_language');
            }
            if (! Schema::hasColumn('parts_requests', 'voice_recordings')) {
                $table->json('voice_recordings')->nullable()->after('voice_transcript');
            }
            if (! Schema::hasColumn('parts_requests', 'ai_extraction')) {
                $table->json('ai_extraction')->nullable()->after('voice_recordings');
            }
            if (! Schema::hasColumn('parts_requests', 'ai_provider')) {
                $table->string('ai_provider', 40)->nullable()->after('ai_extraction');
            }
            if (! Schema::hasColumn('parts_requests', 'client_request_key')) {
                $table->string('client_request_key', 64)->nullable()->unique()->after('ai_provider');
            }
        });

        Schema::table('parts_request_items', function (Blueprint $table) {
            if (! Schema::hasColumn('parts_request_items', 'ai_suggested_fields')) {
                $table->json('ai_suggested_fields')->nullable()->after('photos');
            }
            if (! Schema::hasColumn('parts_request_items', 'voice_notes')) {
                $table->json('voice_notes')->nullable()->after('ai_suggested_fields');
            }
        });

        Schema::table('quotations', function (Blueprint $table) {
            if (! Schema::hasColumn('quotations', 'gst_applicable')) {
                $table->boolean('gst_applicable')->default(true)->after('subtotal');
            }
            if (! Schema::hasColumn('quotations', 'gstin')) {
                $table->string('gstin', 20)->nullable()->after('gst_applicable');
            }
        });

        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'gst_applicable')) {
                $table->boolean('gst_applicable')->default(true)->after('subtotal');
            }
            if (! Schema::hasColumn('orders', 'gstin')) {
                $table->string('gstin', 20)->nullable()->after('gst_applicable');
            }
        });

        Schema::table('invoices', function (Blueprint $table) {
            if (! Schema::hasColumn('invoices', 'gst_applicable')) {
                $table->boolean('gst_applicable')->default(true)->after('subtotal');
            }
            if (! Schema::hasColumn('invoices', 'gstin')) {
                $table->string('gstin', 20)->nullable()->after('gst_applicable');
            }
            if (! Schema::hasColumn('invoices', 'email_delivery_status')) {
                $table->string('email_delivery_status', 25)->default('PENDING')->after('is_locked');
            }
            if (! Schema::hasColumn('invoices', 'email_sent_at')) {
                $table->timestamp('email_sent_at')->nullable()->after('email_delivery_status');
            }
            if (! Schema::hasColumn('invoices', 'email_error')) {
                $table->text('email_error')->nullable()->after('email_sent_at');
            }
        });

        Schema::table('technician_profiles', function (Blueprint $table) {
            if (! Schema::hasColumn('technician_profiles', 'terms_accepted_at')) {
                $table->timestamp('terms_accepted_at')->nullable()->after('verified_at');
            }
            if (! Schema::hasColumn('technician_profiles', 'terms_version')) {
                $table->string('terms_version', 20)->nullable()->after('terms_accepted_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('parts_requests', function (Blueprint $table) {
            foreach (['client_request_key', 'ai_provider', 'ai_extraction', 'voice_recordings', 'voice_transcript', 'request_language', 'submission_mode'] as $col) {
                if (Schema::hasColumn('parts_requests', $col)) {
                    if ($col === 'client_request_key') {
                        $table->dropUnique(['client_request_key']);
                    }
                    $table->dropColumn($col);
                }
            }
        });
        Schema::table('parts_request_items', function (Blueprint $table) {
            foreach (['voice_notes', 'ai_suggested_fields'] as $col) {
                if (Schema::hasColumn('parts_request_items', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
        Schema::table('quotations', function (Blueprint $table) {
            foreach (['gstin', 'gst_applicable'] as $col) {
                if (Schema::hasColumn('quotations', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
        Schema::table('orders', function (Blueprint $table) {
            foreach (['gstin', 'gst_applicable'] as $col) {
                if (Schema::hasColumn('orders', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
        Schema::table('invoices', function (Blueprint $table) {
            foreach (['email_error', 'email_sent_at', 'email_delivery_status', 'gstin', 'gst_applicable'] as $col) {
                if (Schema::hasColumn('invoices', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
        Schema::table('technician_profiles', function (Blueprint $table) {
            foreach (['terms_version', 'terms_accepted_at'] as $col) {
                if (Schema::hasColumn('technician_profiles', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
