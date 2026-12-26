<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\PackingEvidence;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\TechnicianProfile;
use App\Models\User;
use App\Models\VendorStock;
use App\Models\WarehouseStock;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StockLifecycleAndConsistencyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local_private');
        Mail::fake();
    }

    private function makeAdmin(): array
    {
        $admin = User::query()->create([
            'name' => 'Stock Admin',
            'email' => 'stock-admin@example.com',
            'mobile' => '9999000011',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('AdminPass@123'),
        ]);

        return [$admin, $admin->createToken('adm', ['admin:*'])->plainTextToken];
    }

    private function makeVerifiedTech(string $email, string $mobile): array
    {
        $u = User::query()->create([
            'name' => 'Tech '.$mobile,
            'email' => $email,
            'mobile' => $mobile,
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'password' => Hash::make('TechPass@123'),
        ]);
        $p = TechnicianProfile::query()->create([
            'user_id' => $u->id,
            'workshop_name' => 'Workshop '.$mobile,
            'workshop_address' => '10 Test Road',
            'city' => 'Chennai',
            'district' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600001',
            'years_of_experience' => 5,
            'verification_status' => VerificationStatus::VERIFIED,
            'submitted_at' => now(),
            'verified_at' => now(),
        ]);

        return [$u, $p, $u->createToken('tech', ['technician:*'])->plainTextToken];
    }

    private function asToken(string $token): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders(['Authorization' => "Bearer {$token}"]);
    }

    public function test_complete_warehouse_and_supplier_stock_lifecycle_and_api_consistency(): void
    {
        [$admin, $adminToken] = $this->makeAdmin();
        [, , $techToken] = $this->makeVerifiedTech('t1@example.com', '9800000001');
        [, , $tech2Token] = $this->makeVerifiedTech('t2@example.com', '9800000002');

        // 1. Add new OUR_STOCK part with stock_quantity = 100 directly in Add Part form
        $createRes = $this->asToken($adminToken)->post('/api/v1/admin/sphere-parts', [
            'name' => 'Rotary AC Compressor',
            'category_name' => 'HVAC',
            'subcategory_name' => 'Compressors',
            'part_source' => 'OUR_STOCK',
            'condition_type' => 'NEW',
            'selling_price' => 4500,
            'purchase_price' => 3500,
            'stock_quantity' => 100,
            'images' => [UploadedFile::fake()->image('comp.jpg')],
        ])->assertCreated()
            ->assertJsonPath('data.is_active', true)
            ->assertJsonPath('data.stock_status', 'IN_STOCK')
            ->assertJsonPath('data.stock_quantity', 100)
            ->assertJsonPath('data.available_stock', 100)
            ->assertJsonPath('data.available_quantity', 100)
            ->assertJsonPath('data.quantity_on_hand', 100);
        $partId = (int) $createRes->json('data.id');

        // Edit stock_quantity to 80 directly via Edit Part form -> persists & logs movement!
        $this->asToken($adminToken)->putJson("/api/v1/admin/sphere-parts/{$partId}", [
            'stock_quantity' => 80,
        ])->assertOk()
            ->assertJsonPath('data.stock_quantity', 80)
            ->assertJsonPath('data.available_stock', 80)
            ->assertJsonPath('data.quantity_on_hand', 80)
            ->assertJsonPath('data.stock_status', 'IN_STOCK');

        // Edit back to 0 -> OUT_OF_STOCK while remaining Active & requestable
        $this->asToken($adminToken)->putJson("/api/v1/admin/sphere-parts/{$partId}", [
            'stock_quantity' => 0,
        ])->assertOk()
            ->assertJsonPath('data.available_stock', 0)
            ->assertJsonPath('data.stock_status', 'OUT_OF_STOCK')
            ->assertJsonPath('data.is_active', true);

        // 2. Technician catalogue still lists active OUT_OF_STOCK part & allows request
        $this->asToken($techToken)->getJson('/api/v1/technician/catalogue/active')
            ->assertOk()
            ->assertJsonPath('data.0.id', $partId)
            ->assertJsonPath('data.0.stock_status', 'OUT_OF_STOCK')
            ->assertJsonPath('data.0.available_stock', 0);

        $prRes = $this->asToken($techToken)->postJson('/api/v1/technician/parts-requests', [
            'equipment_name' => 'Split AC',
            'urgency' => 'NORMAL',
            'items' => [[
                'category_name' => 'HVAC',
                'subcategory_name' => 'Compressors',
                'part_name' => 'Rotary AC Compressor',
                'matched_part_id' => $partId,
                'required_quantity' => 1,
            ]],
        ])->assertCreated();
        $prId = (int) $prRes->json('data.id');
        $prItemId = (int) $prRes->json('data.items.0.id');

        // 3. Add 100 units into warehouse stock -> verify DB, catalogue, dashboard & movements ALL agree
        $this->asToken($adminToken)->postJson("/api/v1/admin/sphere-parts/{$partId}/stock", [
            'mode' => 'ADD',
            'quantity' => 100,
            'unit_cost' => 3500,
            'reason' => 'Initial warehouse purchase receipt',
        ])->assertOk()
            ->assertJsonPath('data.available_stock', 100)
            ->assertJsonPath('data.available_quantity', 100)
            ->assertJsonPath('data.quantity_on_hand', 100)
            ->assertJsonPath('data.stock_status', 'IN_STOCK');

        // Re-fetch (refresh) matches exact saved DB value
        $this->asToken($adminToken)->getJson("/api/v1/admin/sphere-parts/{$partId}")
            ->assertOk()
            ->assertJsonPath('data.available_stock', 100)
            ->assertJsonPath('data.quantity_on_hand', 100);

        $this->asToken($adminToken)->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.kpis.total_warehouse_stock', 100)
            ->assertJsonPath('data.kpis.warehouse_on_hand', 100)
            ->assertJsonPath('data.kpis.warehouse_reserved', 0)
            ->assertJsonPath('data.kpis.active_parts', 1);

        // 4. Create quotation & accept -> reserve 1 unit (available becomes 99!)
        $qRes = $this->asToken($adminToken)->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $prId,
            'validity_days' => 7,
            'courier_charges' => 0,
            'discount_amount' => 0,
            'items' => [[
                'parts_request_item_id' => $prItemId,
                'part_id' => $partId,
                'part_name' => 'Rotary AC Compressor',
                'quantity' => 1,
                'unit_price' => 4500,
                'gst_rate' => 18,
                'source_type' => 'WAREHOUSE',
            ]],
        ])->assertCreated();
        $quoteId = (int) $qRes->json('data.id');

        $acceptRes = $this->asToken($techToken)->postJson("/api/v1/technician/quotations/{$quoteId}/respond", [
            'action' => 'ACCEPT',
        ])->assertOk();
        $orderId = (int) $acceptRes->json('data.order.id');

        $this->asToken($adminToken)->getJson("/api/v1/admin/sphere-parts/{$partId}")
            ->assertOk()
            ->assertJsonPath('data.quantity_on_hand', 100)
            ->assertJsonPath('data.quantity_reserved', 1)
            ->assertJsonPath('data.available_stock', 99);

        $this->asToken($adminToken)->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.kpis.total_warehouse_stock', 99)
            ->assertJsonPath('data.kpis.warehouse_reserved', 1);

        // 5. Duplicate acceptance blocked -> still reserved once!
        $this->asToken($techToken)->postJson("/api/v1/technician/quotations/{$quoteId}/respond", [
            'action' => 'ACCEPT',
        ])->assertStatus(422);
        $this->assertSame(1, (int) WarehouseStock::where('part_id', $partId)->value('quantity_reserved'));

        // 6. Dispatch order -> deducts on-hand to 99 and releases reservation to 0 (available stays 99!)
        PackingEvidence::query()->create([
            'order_id' => $orderId,
            'evidence_type' => 'PACKING_VIDEO',
            'file_path' => 'packing/test.mp4',
            'original_name' => 'test.mp4',
            'mime_type' => 'video/mp4',
            'file_size' => 1024,
            'uploaded_by' => $admin->id,
        ]);

        $this->asToken($adminToken)->postJson("/api/v1/admin/orders/{$orderId}/dispatch", [
            'dispatch_date' => now()->toDateString(),
        ])->assertCreated();

        $ws = WarehouseStock::where('part_id', $partId)->firstOrFail();
        $this->assertSame(99, (int) $ws->quantity_on_hand);
        $this->assertSame(0, (int) $ws->quantity_reserved);
        $this->assertSame(99, (int) $ws->available_quantity);

        // 7. Test Supplier stock independently (never touches warehouse stock, never double deducted!)
        $supRes = $this->asToken($adminToken)->postJson('/api/v1/admin/vendors', [
            'full_name' => 'Independent Supplier',
            'shop_name' => 'Indep Spares',
            'mobile' => '9811002200',
            'email' => 'indep@example.com',
            'address' => '22 Lane',
            'city' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600001',
        ])->assertCreated();
        $supId = (int) $supRes->json('data.id');

        $spRes = $this->asToken($adminToken)->post('/api/v1/admin/sphere-parts', [
            'name' => 'Supplier Fan Motor',
            'category_name' => 'HVAC',
            'subcategory_name' => 'Motors',
            'part_source' => 'SUPPLIER_STOCK',
            'vendor_id' => $supId,
            'condition_type' => 'NEW',
            'selling_price' => 1200,
            'purchase_price' => 900,
            'stock_quantity' => 20,
            'images' => [UploadedFile::fake()->image('fan.jpg')],
        ])->assertCreated()
            ->assertJsonPath('data.stock_quantity', 20)
            ->assertJsonPath('data.available_stock', 20)
            ->assertJsonPath('data.stock_status', 'IN_STOCK');
        $spId = (int) $spRes->json('data.id');

        // Edit supplier stock_quantity down to 1 -> warehouse untouched!
        $this->asToken($adminToken)->putJson("/api/v1/admin/sphere-parts/{$spId}", [
            'stock_quantity' => 1,
        ])->assertOk()->assertJsonPath('data.available_stock', 1);

        // Warehouse stock for OUR_STOCK part completely unaffected (still 99)
        $this->assertSame(99, (int) WarehouseStock::where('part_id', $partId)->value('quantity_on_hand'));

        // Two requests competing for the last 1 supplier unit -> first wins, second rejected!
        $prA = $this->asToken($techToken)->postJson('/api/v1/technician/parts-requests', [
            'equipment_name' => 'AC A', 'urgency' => 'NORMAL',
            'items' => [['category_name' => 'HVAC', 'subcategory_name' => 'Motors', 'part_name' => 'Supplier Fan Motor', 'matched_part_id' => $spId, 'required_quantity' => 1]],
        ])->assertCreated();
        $prB = $this->asToken($tech2Token)->postJson('/api/v1/technician/parts-requests', [
            'equipment_name' => 'AC B', 'urgency' => 'NORMAL',
            'items' => [['category_name' => 'HVAC', 'subcategory_name' => 'Motors', 'part_name' => 'Supplier Fan Motor', 'matched_part_id' => $spId, 'required_quantity' => 1]],
        ])->assertCreated();

        $qA = (int) $this->asToken($adminToken)->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $prA->json('data.id'), 'validity_days' => 7, 'courier_charges' => 0, 'discount_amount' => 0,
            'items' => [['parts_request_item_id' => $prA->json('data.items.0.id'), 'part_id' => $spId, 'part_name' => 'Supplier Fan Motor', 'quantity' => 1, 'unit_price' => 1200, 'gst_rate' => 18, 'source_type' => 'VENDOR_PROCUREMENT']],
        ])->assertCreated()->json('data.id');
        $qB = (int) $this->asToken($adminToken)->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $prB->json('data.id'), 'validity_days' => 7, 'courier_charges' => 0, 'discount_amount' => 0,
            'items' => [['parts_request_item_id' => $prB->json('data.items.0.id'), 'part_id' => $spId, 'part_name' => 'Supplier Fan Motor', 'quantity' => 1, 'unit_price' => 1200, 'gst_rate' => 18, 'source_type' => 'VENDOR_PROCUREMENT']],
        ])->assertCreated()->json('data.id');

        $ordA = (int) $this->asToken($techToken)->postJson("/api/v1/technician/quotations/{$qA}/respond", ['action' => 'ACCEPT'])->assertOk()->json('data.order.id');
        $this->asToken($tech2Token)->postJson("/api/v1/technician/quotations/{$qB}/respond", ['action' => 'ACCEPT'])->assertStatus(422);

        $this->assertSame(0, (int) VendorStock::where('part_id', $spId)->where('vendor_id', $supId)->value('available_quantity'));

        // Dispatch Order A -> supplier stock MUST stay 0 (NOT deducted twice!)
        PackingEvidence::query()->create([
            'order_id' => $ordA, 'evidence_type' => 'PACKING_VIDEO', 'file_path' => 'packing/a.mp4',
            'original_name' => 'a.mp4', 'mime_type' => 'video/mp4', 'file_size' => 1024, 'uploaded_by' => $admin->id,
        ]);
        $this->asToken($adminToken)->postJson("/api/v1/admin/orders/{$ordA}/dispatch", ['dispatch_date' => now()->toDateString()])->assertCreated();
        $this->assertSame(0, (int) VendorStock::where('part_id', $spId)->where('vendor_id', $supId)->value('available_quantity'));

        // Manually disabled part stays inactive even after restocking
        $this->asToken($adminToken)->putJson("/api/v1/admin/sphere-parts/{$spId}", ['is_active' => false])->assertOk();
        $this->asToken($adminToken)->postJson("/api/v1/admin/sphere-parts/{$spId}/stock", [
            'mode' => 'ADD', 'quantity' => 5, 'unit_cost' => 900, 'reason' => 'Restocked supplier',
        ])->assertOk()->assertJsonPath('data.stock_status', 'IN_STOCK')->assertJsonPath('data.is_active', false);

        // storeVendorStock syncs parts.stock_status cleanly
        $this->asToken($adminToken)->postJson('/api/v1/admin/inventory/vendor', [
            'vendor_id' => $supId, 'part_id' => $spId, 'available_quantity' => 0,
            'purchase_price' => 900, 'stock_status' => 'OUT_OF_STOCK',
        ])->assertCreated();
        $this->assertSame('OUT_OF_STOCK', Part::findOrFail($spId)->stock_status);
    }
}
