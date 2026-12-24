<?php

namespace Tests\Feature;

use App\Enums\DocumentType;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\OtpVerification;
use App\Models\PartCategory;
use App\Models\Setting;
use App\Models\User;
use App\Models\VehicleBrand;
use App\Services\SmsOtpService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EndToEndBusinessFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('private');
        config(['services.otp.enabled' => true]);
        $this->seed(DatabaseSeeder::class);
    }

    private function asToken(string $token): self
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders(['Authorization' => "Bearer {$token}"]);
    }

    private function asGuest(): self
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders(['Authorization' => '']);
    }

    public function test_complete_22_step_partsphere_end_to_end_business_workflow(): void
    {
        // 1. Super Admin logs in
        $adminToken = $this->postJson('/api/v1/auth/login', [
            'email' => env('SEED_ADMIN_EMAIL') ?: 'admin@partsphere.local',
            'password' => env('SEED_ADMIN_PASSWORD') ?: 'ChangeMe@12345',
        ])->assertOk()->json('data.token');

        // 2-3. Technician completes OTP & registers
        $mobile = '9898112233';
        OtpVerification::query()->create([
            'mobile' => $mobile,
            'purpose' => SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION,
            'otp_hash' => Hash::make('778899'),
            'expires_at' => now()->addMinutes(5),
            'attempts' => 0,
            'max_attempts' => 5,
            'resend_available_at' => now(),
            'provider' => 'local_test',
            'delivery_status' => 'DEV_LOCAL_ONLY',
        ]);

        $otpToken = $this->asGuest()
            ->withServerVariables(['REMOTE_ADDR' => '10.9.9.10'])
            ->postJson('/api/v1/otp/verify', [
                'mobile' => $mobile,
                'otp' => '778899',
            ])->assertOk()->json('data.otp_verification_token');

        $reg = $this->asGuest()
            ->withServerVariables(['REMOTE_ADDR' => '10.9.9.11'])
            ->postJson('/api/v1/auth/register-technician', [
            'name' => 'Arjun Mehta',
            'mobile' => $mobile,
            'otp_verification_token' => $otpToken,
            'email' => 'arjun@apexmotors.example',
            'password' => 'Workshop@123',
            'password_confirmation' => 'Workshop@123',
            'workshop_name' => 'Apex Motors Service',
            'workshop_address' => '18 Ring Road Auto Market',
            'city' => 'Ahmedabad',
            'district' => 'Ahmedabad',
            'state' => 'Gujarat',
            'pincode' => '380001',
            'years_of_experience' => 10,
            'gstin' => '24ABCDE1234F1Z5',
        ])->assertStatus(201);

        $techToken = $reg->json('data.token');
        $profileId = (int) $reg->json('data.user.technician_profile.id');

        // Unverified technician cannot submit parts requests
        $this->asToken($techToken)->postJson('/api/v1/technician/parts-requests', [])->assertStatus(403);

        // 4. Technician uploads all 5 mandatory documents and submits
        foreach (DocumentType::cases() as $docType) {
            $this->asToken($techToken)->post('/api/v1/technician/documents', [
                'document_type' => $docType->value,
                'file' => UploadedFile::fake()->image(strtolower($docType->value).'.jpg', 300, 300),
                'capture_source' => $docType === DocumentType::LIVE_SELFIE ? 'CAMERA' : 'UPLOAD',
            ])->assertStatus(201);
        }
        $this->asToken($techToken)->postJson('/api/v1/technician/verification/submit')->assertOk();

        // 5. Super Admin approves technician
        $this->asToken($adminToken)->postJson("/api/v1/admin/technicians/{$profileId}/status", [
            'status' => VerificationStatus::VERIFIED->value,
        ])->assertOk();

        // 6. Admin creates & physically verifies vendor (no login created)
        $vendorId = (int) $this->asToken($adminToken)->postJson('/api/v1/admin/vendors', [
            'full_name' => 'Vikram Shah',
            'shop_name' => 'Shah Spares Hub',
            'mobile' => '9825012345',
            'address' => '77 Spare Parts Lane',
            'city' => 'Ahmedabad',
            'state' => 'Gujarat',
        ])->assertStatus(201)->json('data.id');

        // Unverified vendor cannot be procured from
        $catId = PartCategory::query()->first()->id;
        $brand = VehicleBrand::query()->first();

        // 7. Admin creates parts catalogue & compatibility
        $partId = (int) $this->asToken($adminToken)->postJson('/api/v1/admin/parts', [
            'part_category_id' => $catId,
            'name' => 'Front Ceramic Brake Pad Set',
            'brand' => 'Brembo',
            'part_number' => 'BRK-HYU-9001',
            'oem_number' => 'OEM-58101-A',
            'hsn_code' => '870830',
            'gst_rate' => 28,
            'condition_type' => 'OEM_NEW',
        ])->assertStatus(201)->json('data.id');

        // Unverified (PENDING) supplier procurement must still fail (422)
        $pendingVendorId = (int) \App\Models\Vendor::query()->create([
            'vendor_code' => 'SUP-TEST-PEND',
            'full_name' => 'Pending Supplier',
            'shop_name' => 'Pending Shop',
            'mobile' => '9811990001',
            'address' => '99 Test Rd',
            'city' => 'Pune',
            'state' => 'Maharashtra',
            'status' => 'PENDING',
            'application_source' => 'SELF_REGISTRATION',
        ])->id;
        $this->asToken($adminToken)->postJson('/api/v1/admin/procurement', [
            'vendor_id' => $pendingVendorId,
            'items' => [['part_id' => $partId, 'ordered_quantity' => 2, 'negotiated_unit_price' => 1500, 'gst_rate' => 28]],
        ])->assertStatus(422);

        // Physically verify vendor
        $this->asToken($adminToken)->postJson("/api/v1/admin/vendors/{$vendorId}/visits", [
            'scheduled_date' => now()->toDateString(),
            'visited_date' => now()->toDateString(),
            'identity_verified' => true,
            'shop_existence_verified' => true,
            'parts_inspected' => true,
            'part_numbers_checked' => true,
            'outcome' => 'APPROVED',
            'notes' => 'Authentic supplier shop verified physically.',
        ])->assertStatus(201);

        // 8. Admin lists VENDOR_AVAILABLE_STOCK (MUST NOT show as warehouse stock!)
        $this->asToken($adminToken)->postJson('/api/v1/admin/inventory/vendor', [
            'vendor_id' => $vendorId,
            'part_id' => $partId,
            'available_quantity' => 10,
            'purchase_price' => 1500,
            'stock_status' => 'AVAILABLE',
        ])->assertStatus(201);

        $dashBefore = $this->asToken($adminToken)->getJson('/api/v1/admin/dashboard')->assertOk();
        $this->assertSame(0, $dashBefore->json('data.kpis.total_warehouse_stock'));
        $this->assertSame(10, $dashBefore->json('data.kpis.vendor_stock'));

        // 9. Verified technician submits multi-part request
        $prRes = $this->asToken($techToken)->postJson('/api/v1/technician/parts-requests', [
            'vehicle_brand_name' => $brand->name,
            'vehicle_model_name' => 'Creta',
            'manufacturing_year' => 2022,
            'urgency' => 'HIGH',
            'delivery_address' => '18 Ring Road Auto Market, Ahmedabad',
            'contact_name' => 'Arjun Mehta',
            'contact_mobile' => $mobile,
            'items' => [[
                'part_category_id' => $catId,
                'part_name' => 'Front Ceramic Brake Pad Set',
                'part_number' => 'BRK-HYU-9001',
                'required_quantity' => 2,
                'condition_preference' => 'OEM_NEW',
            ]],
        ])->assertStatus(201);

        $prId = (int) $prRes->json('data.id');
        $prItemId = (int) $prRes->json('data.items.0.id');

        // 10. Admin matches catalogue part & checks dual stock
        $this->asToken($adminToken)->postJson("/api/v1/admin/parts-requests/{$prId}/items/{$prItemId}/match-part", [
            'matched_part_id' => $partId,
            'compatibility_verified' => true,
        ])->assertOk();

        // 11-12. Admin procures 2 units from verified vendor, pays vendor, receives & inspects -> NOW enters warehouse stock!
        $poRes = $this->asToken($adminToken)->postJson('/api/v1/admin/procurement', [
            'vendor_id' => $vendorId,
            'parts_request_id' => $prId,
            'items' => [['part_id' => $partId, 'ordered_quantity' => 2, 'negotiated_unit_price' => 1500, 'gst_rate' => 28]],
        ])->assertStatus(201);

        $poId = (int) $poRes->json('data.id');
        $poItemId = (int) $poRes->json('data.items.0.id');

        $this->asToken($adminToken)->postJson("/api/v1/admin/procurement/{$poId}/payments", [
            'payment_method' => 'BANK_TRANSFER',
            'transaction_reference' => 'NEFT-VND-9911',
            'payment_date' => now()->toDateString(),
            'amount' => 3840,
        ])->assertStatus(201);

        $this->asToken($adminToken)->postJson("/api/v1/admin/procurement/{$poId}/inspect", [
            'inspection_notes' => 'Genuine parts inspected, serials match.',
            'items' => [['purchase_order_item_id' => $poItemId, 'received_quantity' => 2, 'accepted_quantity' => 2]],
        ])->assertOk();

        $dashAfterProc = $this->asToken($adminToken)->getJson('/api/v1/admin/dashboard')->assertOk();
        $this->assertSame(2, $dashAfterProc->json('data.kpis.total_warehouse_stock'));

        // Invalid adjustment exceeding available stock rejected
        $this->asToken($adminToken)->postJson('/api/v1/admin/inventory/warehouse/adjust', [
            'part_id' => $partId,
            'adjustment_type' => 'ADJUSTMENT_OUT',
            'quantity' => 5,
            'reason' => 'Should fail insufficient stock',
        ])->assertStatus(422);

        // 13. Admin prepares & sends quotation
        $quoteRes = $this->asToken($adminToken)->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $prId,
            'courier_charges' => 200,
            'discount_amount' => 100,
            'send_immediately' => true,
            'items' => [[
                'parts_request_item_id' => $prItemId,
                'part_id' => $partId,
                'part_name' => 'Front Ceramic Brake Pad Set',
                'brand' => 'Brembo',
                'part_number' => 'BRK-HYU-9001',
                'quantity' => 2,
                'unit_price' => 2000,
                'gst_rate' => 28,
            ]],
        ])->assertStatus(201);

        $quoteId = (int) $quoteRes->json('data.id');
        // Grand total = (2*2000 = 4000) + (28% GST = 1120) + 200 courier - 100 discount = 5220
        $this->assertEquals(5220.0, (float) $quoteRes->json('data.grand_total'));

        // 14-15. Technician accepts quotation -> Order + reserved stock + Proforma Invoice PDF!
        $acceptRes = $this->asToken($techToken)->postJson("/api/v1/technician/quotations/{$quoteId}/respond", [
            'action' => 'ACCEPT',
        ])->assertOk();

        $orderId = (int) $acceptRes->json('data.order.id');
        $proformaId = (int) $acceptRes->json('data.proforma_invoice.id');
        $this->assertSame('PROFORMA', $acceptRes->json('data.proforma_invoice.invoice_type'));
        $this->assertSame('UNPAID', $acceptRes->json('data.proforma_invoice.payment_status'));

        // Duplicate accept blocked (422)
        $this->asToken($techToken)->postJson("/api/v1/technician/quotations/{$quoteId}/respond", [
            'action' => 'ACCEPT',
        ])->assertStatus(422);

        // Technician can download Proforma PDF
        $this->asToken($techToken)->get("/api/v1/invoices/{$proformaId}/pdf")->assertOk();

        // 16. Technician submits offline payment (NOT auto-verified!)
        // Disabled cash method must be rejected
        Setting::query()->where('key', 'payment_cash_enabled')->update(['value' => 'false']);
        $this->asToken($techToken)->postJson("/api/v1/technician/orders/{$orderId}/payments", [
            'payment_method' => 'CASH',
            'transaction_reference' => 'CASH-001',
            'payment_date' => now()->toDateString(),
            'amount' => 5220,
        ])->assertStatus(422);

        $payRes = $this->asToken($techToken)->postJson("/api/v1/technician/orders/{$orderId}/payments", [
            'payment_method' => 'UPI',
            'transaction_reference' => 'UPI-UTR-44556677',
            'payment_date' => now()->toDateString(),
            'amount' => 5220,
        ])->assertStatus(201);
        $paymentId = (int) $payRes->json('data.id');
        $this->assertSame('SUBMITTED', $payRes->json('data.status'));

        // Duplicate payment reference rejected (409)
        $this->asToken($techToken)->postJson("/api/v1/technician/orders/{$orderId}/payments", [
            'payment_method' => 'UPI',
            'transaction_reference' => 'UPI-UTR-44556677',
            'payment_date' => now()->toDateString(),
            'amount' => 5220,
        ])->assertStatus(409);

        // Technician cannot verify own payment (403)
        $this->asToken($techToken)->postJson("/api/v1/admin/payments/{$paymentId}/verify", [
            'decision' => 'VERIFIED',
            'bank_statement_reference' => 'FAKE',
        ])->assertStatus(403);

        // 17-18. Admin independently verifies payment -> Final Tax Invoice generated!
        $verifyRes = $this->asToken($adminToken)->postJson("/api/v1/admin/payments/{$paymentId}/verify", [
            'decision' => 'VERIFIED',
            'bank_statement_reference' => 'HDFC-STMT-20261223-99',
        ])->assertOk();

        $finalInvoiceId = (int) $verifyRes->json('data.final_invoice.id');
        $this->assertSame('FINAL', $verifyRes->json('data.final_invoice.invoice_type'));
        $this->assertSame('PAID', $verifyRes->json('data.final_invoice.payment_status'));

        // Duplicate payment verification blocked (422)
        $this->asToken($adminToken)->postJson("/api/v1/admin/payments/{$paymentId}/verify", [
            'decision' => 'VERIFIED',
            'bank_statement_reference' => 'DUPLICATE',
        ])->assertStatus(422);

        $this->asToken($techToken)->get("/api/v1/invoices/{$finalInvoiceId}/pdf")->assertOk();

        // 19. Admin uploads packing evidence & dispatches order (deducts reserved warehouse stock!)
        $this->asToken($adminToken)->post("/api/v1/admin/orders/{$orderId}/packing-evidence", [
            'evidence_type' => 'ACTUAL_PART_PHOTO',
            'part_verified' => 1,
            'part_number_verified' => 1,
            'quantity_verified' => 1,
            'condition_verified' => 1,
            'file' => UploadedFile::fake()->image('packed.jpg', 400, 400),
        ])->assertStatus(201);

        $this->asToken($adminToken)->postJson("/api/v1/admin/orders/{$orderId}/dispatch", [
            'courier_company' => 'BlueDart Express',
            'tracking_number' => 'BD9988776655',
            'dispatch_date' => now()->toDateString(),
        ])->assertStatus(201);

        // After dispatch, warehouse stock reduced from 2 -> 0
        $dashAfterDisp = $this->asToken($adminToken)->getJson('/api/v1/admin/dashboard')->assertOk();
        $this->assertSame(0, $dashAfterDisp->json('data.kpis.total_warehouse_stock'));

        // 20-21. Cannot confirm delivery without unboxing evidence -> upload evidence -> confirm -> COMPLETED!
        $this->asToken($techToken)->postJson("/api/v1/technician/orders/{$orderId}/confirm-delivery", [
            'quantity_ok' => true,
            'condition_ok' => true,
        ])->assertStatus(422);

        $this->asToken($techToken)->post("/api/v1/technician/orders/{$orderId}/delivery-evidence", [
            'evidence_type' => 'RECEIVED_PART_PHOTO',
            'file' => UploadedFile::fake()->image('received.jpg', 400, 400),
        ])->assertStatus(201);

        $this->asToken($techToken)->postJson("/api/v1/technician/orders/{$orderId}/confirm-delivery", [
            'quantity_ok' => true,
            'condition_ok' => true,
            'notes' => 'All parts received in perfect condition.',
        ])->assertOk()
            ->assertJsonPath('data.status', 'COMPLETED');

        // 22. Admin views reports & CSV export + audit history
        $this->asToken($adminToken)->getJson('/api/v1/admin/reports/orders')->assertOk();
        $this->asToken($adminToken)->get('/api/v1/admin/reports/invoices?export=csv')->assertOk();
        $this->asToken($adminToken)->getJson('/api/v1/admin/audit-logs')->assertOk();

        // Dispute workflow test on completed order
        $dspId = (int) $this->asToken($techToken)->postJson("/api/v1/technician/orders/{$orderId}/disputes", [
            'reason_type' => 'DAMAGED_PART',
            'description' => 'Outer seal intact but corner chip observed upon installation.',
        ])->assertStatus(201)->json('data.id');

        $this->asToken($adminToken)->postJson("/api/v1/admin/disputes/{$dspId}/resolve", [
            'status' => 'RESOLVED_REPLACEMENT',
            'admin_resolution_notes' => 'Replacement pad approved under warranty review.',
        ])->assertOk();
    }
}
