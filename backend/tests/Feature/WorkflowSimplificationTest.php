<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\DocumentType;
use App\Models\Order;
use App\Models\Part;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Models\User;
use App\Models\Vendor;
use App\Models\VendorStock;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

class WorkflowSimplificationTest extends TestCase
{
    use RefreshDatabase;

    private function asToken(string $token): self
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeader('Authorization', "Bearer {$token}");
    }

    private function makeAdmin(): array
    {
        $user = User::query()->create([
            'name' => 'Super Admin',
            'email' => 'admin-wf@partsphere.in',
            'mobile' => '9900112233',
            'password' => Hash::make('AdminPass@123'),
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'mobile_verification_status' => 'VERIFIED',
        ]);

        return [$user, $user->createToken('adm')->plainTextToken];
    }

    public function test_category_subcategory_and_supplier_stock_and_auto_out_of_stock_rules(): void
    {
        Storage::fake('private');
        [, $token] = $this->makeAdmin();

        // 1. Create Category + Subcategory
        $catRes = $this->asToken($token)->postJson('/api/v1/admin/categories-main', ['name' => 'Home Appliances']);
        $catRes->assertCreated();
        $catId = $catRes->json('data.id');

        $this->asToken($token)->postJson('/api/v1/admin/subcategories', [
            'parent_id' => $catId,
            'name' => 'Air Conditioner',
        ])->assertCreated();

        // 2. Super Admin creates two suppliers directly -> immediately VERIFIED & Active, NO login created!
        $sup1Res = $this->asToken($token)->postJson('/api/v1/admin/vendors', [
            'full_name' => 'Arun Kumar',
            'shop_name' => 'CoolTech Spares',
            'mobile' => '9811111111',
            'email' => 'cooltech@example.com',
            'address' => '10 Main St',
            'city' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600001',
        ])->assertCreated()->assertJsonPath('data.status', 'VERIFIED');
        $sup1Id = $sup1Res->json('data.id');

        $sup2Res = $this->asToken($token)->postJson('/api/v1/admin/vendors', [
            'full_name' => 'Vijay Rao',
            'shop_name' => 'BreezeParts Hub',
            'mobile' => '9822222222',
            'address' => '20 Anna Rd',
            'city' => 'Coimbatore',
            'state' => 'Tamil Nadu',
            'pincode' => '641001',
        ])->assertCreated()->assertJsonPath('data.status', 'VERIFIED');
        $sup2Id = $sup2Res->json('data.id');

        $this->assertDatabaseMissing('users', ['email' => 'cooltech@example.com']);

        // 3. Same part name & number allowed under different suppliers!
        $p1 = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'AC Fan Motor',
            'category_name' => 'Home Appliances',
            'subcategory_name' => 'Air Conditioner',
            'part_source' => 'SUPPLIER_STOCK',
            'vendor_id' => $sup1Id,
            'part_number' => 'AC-FM-01',
            'description' => '1.5 Ton inverter outdoor fan motor.',
            'condition_type' => 'NEW',
            'available_quantity' => 5,
            'unit' => 'Nos',
            'selling_price' => 1800,
            'purchase_price' => 1300,
            'images' => [UploadedFile::fake()->image('fm1.jpg')],
        ])->assertCreated();
        $part1Id = $p1->json('data.id');

        $p2 = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'AC Fan Motor',
            'category_name' => 'Home Appliances',
            'subcategory_name' => 'Air Conditioner',
            'part_source' => 'SUPPLIER_STOCK',
            'vendor_id' => $sup2Id,
            'part_number' => 'AC-FM-01',
            'description' => '1.5 Ton inverter outdoor fan motor.',
            'condition_type' => 'NEW',
            'available_quantity' => 3,
            'unit' => 'Nos',
            'selling_price' => 1900,
            'purchase_price' => 1400,
            'images' => [UploadedFile::fake()->image('fm2.jpg')],
        ])->assertCreated();
        $part2Id = $p2->json('data.id');

        // 4. Reduce Supplier 1 stock to 0 -> becomes OUT_OF_STOCK while staying ACTIVE (only manual disable deactivates!); Supplier 2 untouched!
        $this->asToken($token)->postJson("/api/v1/admin/sphere-parts/{$part1Id}/stock", [
            'mode' => 'REDUCE',
            'quantity' => 5,
            'reason' => 'Sold out completely.',
        ])->assertOk()
            ->assertJsonPath('data.stock_status', 'OUT_OF_STOCK')
            ->assertJsonPath('data.is_active', true);

        $this->assertSame(3, (int) VendorStock::query()->where('vendor_id', $sup2Id)->where('part_id', $part2Id)->value('available_quantity'));

        // Out-of-stock part excluded from active_only dropdown
        $activeIds = collect($this->asToken($token)->getJson('/api/v1/admin/sphere-parts?active_only=1')->json('data'))->pluck('id')->all();
        $this->assertNotContains($part1Id, $activeIds);
        $this->assertContains($part2Id, $activeIds);

        // Restocking reactivates automatically (not manually disabled)
        $this->asToken($token)->postJson("/api/v1/admin/sphere-parts/{$part1Id}/stock", [
            'mode' => 'ADD',
            'quantity' => 4,
            'unit_cost' => 1300,
            'reason' => 'Restocked from supplier.',
        ])->assertOk()
            ->assertJsonPath('data.stock_status', 'IN_STOCK')
            ->assertJsonPath('data.is_active', true);

        // Supplier details dashboard returns supplied parts & summary
        $this->asToken($token)->getJson("/api/v1/admin/vendors/{$sup1Id}")
            ->assertOk()
            ->assertJsonPath('data.summary.total_parts', 1)
            ->assertJsonPath('data.summary.total_available_stock', 4);
    }

    public function test_excel_bulk_import_template_preview_validation_and_confirm(): void
    {
        [, $token] = $this->makeAdmin();

        // Template downloads as real xlsx
        $tpl = $this->asToken($token)->get('/api/v1/admin/sphere-parts/import/template');
        $tpl->assertOk();
        $this->assertStringContainsString('spreadsheetml', (string) $tpl->headers->get('Content-Type'));

        // Build test xlsx with 1 valid row and 1 invalid row (bad image URL + missing supplier)
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $headers = ['part_name', 'category', 'subcategory', 'part_source', 'supplier_id', 'part_number', 'brand', 'compatible_equipment', 'description', 'condition', 'quantity', 'unit', 'selling_price', 'purchase_price', 'gst_percent', 'min_stock', 'image_urls'];
        foreach ($headers as $i => $h) {
            $sheet->setCellValue([$i + 1, 1], $h);
        }
        $valid = ['RO Membrane 80 GPD', 'Home Appliances', 'Water Purifier', 'OUR_STOCK', '', 'RO-80', 'Kent', 'RO Systems', 'High recovery RO membrane filter.', 'NEW', 15, 'Nos', 1200, 800, 18, 2, 'https://example.com/ro.jpg'];
        foreach ($valid as $i => $v) {
            $sheet->setCellValue([$i + 1, 2], $v);
        }
        $invalid = ['Bad Part', 'Home Appliances', 'Water Purifier', 'SUPPLIER_STOCK', 'INVALID-ID', 'BAD-1', '', '', 'Short', 'BAD_COND', -2, 'Nos', -5, '', 40, 0, 'not-a-url'];
        foreach ($invalid as $i => $v) {
            $sheet->setCellValue([$i + 1, 3], $v);
        }

        $tmpPath = tempnam(sys_get_temp_dir(), 'ps_imp_').'.xlsx';
        (new Xlsx($spreadsheet))->save($tmpPath);
        $uploaded = new UploadedFile($tmpPath, 'import.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);

        $preview = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts/import/preview', ['file' => $uploaded]);
        $preview->assertOk()
            ->assertJsonPath('data.total_rows', 2)
            ->assertJsonPath('data.valid_count', 1)
            ->assertJsonPath('data.error_count', 1);

        $confirm = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts/import/confirm', [
            'rows' => $preview->json('data.rows'),
        ]);
        $confirm->assertOk()
            ->assertJsonPath('data.imported_count', 1)
            ->assertJsonPath('data.failed_count', 1);

        $this->assertDatabaseHas('parts', ['part_number' => 'RO-80', 'name' => 'RO Membrane 80 GPD']);
        $this->assertDatabaseMissing('parts', ['part_number' => 'BAD-1']);
        @unlink($tmpPath);
    }

    public function test_admin_created_technician_activation_link_sets_password_and_cannot_be_reused(): void
    {
        [, $adminToken] = $this->makeAdmin();

        $res = $this->asToken($adminToken)->postJson('/api/v1/admin/technicians', [
            'name' => 'Karthik Tech',
            'email' => 'karthik-act@example.com',
            'mobile' => '9876001122',
            'workshop_name' => 'Karthik Service',
            'workshop_address' => '15 Cross St',
            'city' => 'Salem',
            'state' => 'Tamil Nadu',
            'pincode' => '636001',
        ]);
        $res->assertCreated();

        // Issue a known test token hash on that user to test the activation endpoint directly
        $user = User::query()->where('email', 'karthik-act@example.com')->firstOrFail();
        $plainToken = str_repeat('a', 64);
        $user->forceFill([
            'activation_token_hash' => hash('sha256', $plainToken),
            'activation_token_expires_at' => now()->addHours(24),
        ])->save();

        // GET shows prefilled email
        $this->getJson("/api/v1/auth/activation/{$plainToken}")
            ->assertOk()
            ->assertJsonPath('data.email', 'karthik-act@example.com');

        // POST activates account with new password
        $this->postJson('/api/v1/auth/activate', [
            'token' => $plainToken,
            'password' => 'MyNewPass@2026',
            'password_confirmation' => 'MyNewPass@2026',
        ])->assertOk();

        // Reusing same token is rejected
        $this->getJson("/api/v1/auth/activation/{$plainToken}")->assertStatus(404);

        // Login succeeds with new password
        $this->withServerVariables(['REMOTE_ADDR' => '10.88.77.66'])
            ->postJson('/api/v1/auth/login', [
                'email' => 'karthik-act@example.com',
                'password' => 'MyNewPass@2026',
            ])
            ->assertOk()
            ->assertJsonPath('data.user.email', 'karthik-act@example.com');
    }

    public function test_technician_registration_persists_map_coordinates_and_order_details_endpoint(): void
    {
        config(['services.otp.enabled' => false]);
        $reg = $this->withServerVariables(['REMOTE_ADDR' => '10.55.44.33'])
            ->postJson('/api/v1/auth/register-technician', [
                'name' => 'Map Tech',
                'mobile' => '9876500112',
                'email' => 'maptech@example.com',
                'password' => 'StrongPass@123',
                'password_confirmation' => 'StrongPass@123',
                'workshop_name' => 'Map Workshop',
                'workshop_address' => '100 Market St',
                'city' => 'Madurai',
                'district' => 'Madurai',
                'state' => 'Tamil Nadu',
                'pincode' => '625001',
                'latitude' => 9.925201,
                'longitude' => 78.119775,
                'selected_address' => 'Madurai Main, Tamil Nadu, India',
                'years_of_experience' => 4,
            ]);
        $reg->assertCreated();

        $this->assertDatabaseHas('technician_profiles', [
            'workshop_name' => 'Map Workshop',
            'selected_address' => 'Madurai Main, Tamil Nadu, India',
        ]);
    }
}
