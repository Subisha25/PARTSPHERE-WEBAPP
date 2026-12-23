<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 40)->unique();
            $table->foreignId('quotation_id')->unique()->constrained()->restrictOnDelete();
            $table->foreignId('parts_request_id')->constrained()->restrictOnDelete();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->decimal('subtotal', 12, 2)->default(0.00);
            $table->decimal('gst_total', 12, 2)->default(0.00);
            $table->decimal('courier_charges', 12, 2)->default(0.00);
            $table->decimal('grand_total', 12, 2)->default(0.00);
            $table->text('delivery_address');
            $table->string('contact_name', 120);
            $table->string('contact_mobile', 20);
            $table->string('status', 35)->default('CONFIRMED')->index(); // CONFIRMED, PAYMENT_PENDING, PAYMENT_SUBMITTED, PAYMENT_VERIFICATION, PAYMENT_VERIFIED, PACKING, READY_FOR_DISPATCH, DISPATCHED, DELIVERED, COMPLETED, DISPUTED, CANCELLED
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('payment_verified_at')->nullable();
            $table->timestamp('dispatched_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('part_id')->nullable()->constrained()->nullOnDelete();
            $table->string('part_name');
            $table->string('brand', 120)->nullable();
            $table->string('part_number', 100)->nullable();
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('reserved_quantity')->default(0);
            $table->decimal('unit_price', 12, 2);
            $table->decimal('gst_rate', 5, 2)->default(18.00);
            $table->decimal('gst_amount', 12, 2)->default(0.00);
            $table->decimal('line_total', 12, 2);
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->restrictOnDelete();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->string('payment_method', 30); // UPI, BANK_TRANSFER, CASH
            $table->string('transaction_reference', 120)->index();
            $table->date('payment_date');
            $table->decimal('amount', 12, 2);
            $table->string('screenshot_path')->nullable();
            $table->string('status', 30)->default('SUBMITTED')->index(); // SUBMITTED, UNDER_VERIFICATION, VERIFIED, REJECTED
            $table->text('technician_notes')->nullable();
            $table->text('admin_remarks')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['payment_method', 'transaction_reference'], 'payments_method_ref_unique');
        });

        Schema::create('payment_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')->constrained()->cascadeOnDelete();
            $table->string('from_status', 30)->nullable();
            $table->string('to_status', 30)->index();
            $table->text('bank_statement_reference')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('verified_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_number', 50)->unique();
            $table->string('invoice_type', 20)->index(); // PROFORMA, FINAL
            $table->foreignId('order_id')->constrained()->restrictOnDelete();
            $table->foreignId('technician_profile_id')->constrained()->restrictOnDelete();
            $table->date('invoice_date')->index();
            $table->json('company_snapshot');
            $table->json('buyer_snapshot');
            $table->decimal('subtotal', 12, 2)->default(0.00);
            $table->decimal('gst_total', 12, 2)->default(0.00);
            $table->decimal('courier_charges', 12, 2)->default(0.00);
            $table->decimal('grand_total', 12, 2)->default(0.00);
            $table->string('payment_status', 30)->default('UNPAID')->index(); // UNPAID, PAID
            $table->string('pdf_path')->nullable();
            $table->boolean('is_locked')->default(false);
            $table->foreignId('generated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['order_id', 'invoice_type']);
        });

        Schema::create('invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained()->cascadeOnDelete();
            $table->string('description');
            $table->string('part_number', 100)->nullable();
            $table->string('hsn_code', 20)->nullable();
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 12, 2);
            $table->decimal('gst_rate', 5, 2)->default(18.00);
            $table->decimal('gst_amount', 12, 2)->default(0.00);
            $table->decimal('line_total', 12, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoice_items');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('payment_verifications');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
