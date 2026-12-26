<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\AppNotification;
use App\Models\Setting;
use App\Models\TechnicianProfile;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class Phase1AuthAndRbacTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_endpoint_reports_database_connected(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.database_connected', true)
            ->assertJsonPath('data.phase', 7);
    }

    public function test_all_required_normalized_tables_exist(): void
    {
        $expectedTables = [
            'users',
            'technician_profiles',
            'technician_documents',
            'technician_verifications',
            'vendors',
            'vendor_documents',
            'vendor_visits',
            'vehicle_brands',
            'vehicle_models',
            'vehicle_variants',
            'parts',
            'part_categories',
            'part_compatibilities',
            'warehouse_stock',
            'vendor_stock',
            'stock_movements',
            'parts_requests',
            'parts_request_items',
            'quotations',
            'quotation_items',
            'purchase_orders',
            'purchase_order_items',
            'vendor_payments',
            'orders',
            'order_items',
            'payments',
            'payment_verifications',
            'invoices',
            'invoice_items',
            'shipments',
            'packing_evidence',
            'delivery_evidence',
            'disputes',
            'notifications',
            'audit_logs',
            'settings',
        ];

        foreach ($expectedTables as $table) {
            $this->assertTrue(Schema::hasTable($table), "Expected table [{$table}] to exist.");
        }

        // Vendor table must never contain a login user_id column.
        $this->assertFalse(Schema::hasColumn('vendors', 'user_id'));
        $this->assertFalse(Schema::hasColumn('vendors', 'password'));
    }

    public function test_seeder_creates_super_admin_and_reference_data_without_vendor_logins(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(1, User::query()->where('role', UserRole::SUPER_ADMIN->value)->count());
        $this->assertSame(0, User::query()->where('role', UserRole::VENDOR->value)->count());
        $this->assertSame(0, User::query()->where('role', UserRole::TECHNICIAN->value)->count());
        $this->assertGreaterThan(0, Setting::query()->count());
        $this->assertDatabaseHas('part_categories', ['slug' => 'braking-system']);
        $this->assertDatabaseHas('vehicle_brands', ['slug' => 'hyundai']);
    }

    public function test_super_admin_can_login_view_dashboard_settings_audit_logs_and_logout(): void
    {
        $password = env('SEED_ADMIN_PASSWORD') ?: 'ChangeMe@12345';
        $this->seed(DatabaseSeeder::class);

        $loginResponse = $this->postJson('/api/v1/auth/login', [
            'email' => env('SEED_ADMIN_EMAIL') ?: 'admin@partsphere.local',
            'password' => $password,
        ]);

        $loginResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'SUPER_ADMIN');

        $token = $loginResponse->json('data.token');
        $headers = ['Authorization' => "Bearer {$token}"];

        $this->withHeaders($headers)
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.kpis.total_technicians', 0)
            ->assertJsonPath('data.kpis.total_vendors', 0)
            ->assertJsonPath('data.kpis.total_warehouse_stock', 0)
            ->assertJsonPath('data.kpis.vendor_stock', 0);

        $this->withHeaders($headers)
            ->getJson('/api/v1/admin/audit-logs')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->withHeaders($headers)
            ->getJson('/api/v1/admin/settings')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->withHeaders($headers)
            ->putJson('/api/v1/admin/settings', [
                'settings' => [
                    ['key' => 'payment_cash_enabled', 'value' => 'true'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('settings', [
            'key' => 'payment_cash_enabled',
            'value' => 'true',
        ]);

        $this->withHeaders($headers)
            ->getJson('/api/v1/admin/module-status/warehouse-inventory')
            ->assertOk()
            ->assertJsonPath('data.phase', 'Phase 3');

        $this->withHeaders($headers)
            ->postJson('/api/v1/auth/logout')
            ->assertOk()
            ->assertJsonPath('success', true);

        // Verify token was actually revoked in the database
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_vendor_role_is_strictly_blocked_from_logging_in(): void
    {
        User::query()->create([
            'name' => 'Blocked Vendor',
            'email' => 'vendor-test@partsphere.local',
            'role' => UserRole::VENDOR,
            'is_active' => true,
            'password' => Hash::make('Secret@12345'),
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'vendor-test@partsphere.local',
            'password' => 'Secret@12345',
        ])->assertStatus(403)
            ->assertJsonPath('success', false);
    }

    public function test_technician_cannot_access_admin_endpoints_and_sees_own_dashboard(): void
    {
        $tech = User::query()->create([
            'name' => 'Sample Technician',
            'email' => 'tech@partsphere.local',
            'mobile' => '9876543210',
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'password' => Hash::make('TechPass@123'),
        ]);

        TechnicianProfile::query()->create([
            'user_id' => $tech->id,
            'workshop_name' => 'Precision Auto Care',
            'workshop_address' => '12 Industrial Estate',
            'city' => 'Pune',
            'district' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'years_of_experience' => 6,
            'verification_status' => VerificationStatus::PENDING,
        ]);

        AppNotification::query()->create([
            'user_id' => $tech->id,
            'event_type' => 'TECHNICIAN_REGISTERED',
            'title' => 'Registration received',
            'message' => 'Awaiting Super Admin document review.',
            'severity' => 'info',
        ]);

        // PENDING technician must be blocked from login until Super Admin approves
        $this->postJson('/api/v1/auth/login', [
            'email' => 'tech@partsphere.local',
            'password' => 'TechPass@123',
        ])->assertStatus(403);

        // Once verified, login succeeds and RBAC still blocks admin endpoints
        TechnicianProfile::query()->where('user_id', $tech->id)->update([
            'verification_status' => VerificationStatus::VERIFIED,
        ]);

        $token = $this->postJson('/api/v1/auth/login', [
            'email' => 'tech@partsphere.local',
            'password' => 'TechPass@123',
        ])->assertOk()->json('data.token');

        $headers = ['Authorization' => "Bearer {$token}"];

        // Technician must be forbidden from all admin endpoints
        $this->withHeaders($headers)->getJson('/api/v1/admin/dashboard')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/audit-logs')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/settings')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/module-status/vendors')->assertStatus(403);

        // Technician dashboard returns verified status and ordering access
        $this->withHeaders($headers)
            ->getJson('/api/v1/technician/dashboard')
            ->assertOk()
            ->assertJsonPath('data.verification_status', 'VERIFIED')
            ->assertJsonPath('data.can_request_parts', true);

        // Notifications mark read
        $noteId = $this->withHeaders($headers)
            ->getJson('/api/v1/notifications')
            ->assertOk()
            ->json('data.0.id');

        $this->withHeaders($headers)
            ->postJson("/api/v1/notifications/{$noteId}/read")
            ->assertOk();
    }

    public function test_invalid_credentials_return_401_and_are_audit_logged(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@partsphere.local',
            'password' => 'WrongPassword!',
        ])->assertStatus(401)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'AUTH_LOGIN_FAILED',
            'module' => 'auth',
        ]);
    }

    public function test_inactive_user_cannot_authenticate(): void
    {
        User::query()->create([
            'name' => 'Inactive Tech',
            'email' => 'inactive@partsphere.local',
            'role' => UserRole::TECHNICIAN,
            'is_active' => false,
            'password' => Hash::make('Secret@12345'),
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'inactive@partsphere.local',
            'password' => 'Secret@12345',
        ])->assertStatus(403)
            ->assertJsonPath('success', false);
    }
}
