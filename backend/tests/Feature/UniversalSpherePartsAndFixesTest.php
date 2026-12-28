<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\TechnicianProfile;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class UniversalSpherePartsAndFixesTest extends TestCase
{
    use RefreshDatabase;

    private function asToken(string $token): self
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeader('Authorization', "Bearer {$token}");
    }

    private function makeAdmin(string $email = 'admin-test@partsphere.in', string $password = 'StrongPass@123'): array
    {
        $user = User::query()->create([
            'name' => 'Admin Tester',
            'email' => $email,
            'mobile' => '9876543210',
            'password' => Hash::make($password),
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'mobile_verification_status' => 'VERIFIED',
        ]);

        return [$user, $user->createToken('test-admin')->plainTextToken];
    }

    private function makeVerifiedTechnician(): array
    {
        $user = User::query()->create([
            'name' => 'Tech Tester',
            'email' => 'tech-test@partsphere.in',
            'mobile' => '9876543211',
            'password' => Hash::make('StrongPass@123'),
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'mobile_verification_status' => 'DEFERRED',
        ]);

        $profile = TechnicianProfile::query()->create([
            'user_id' => $user->id,
            'workshop_name' => 'Universal Repair Hub',
            'workshop_address' => '12 Main Road',
            'city' => 'Chennai',
            'district' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600001',
            'years_of_experience' => 5,
            'verification_status' => VerificationStatus::VERIFIED,
            'verified_at' => now(),
        ]);

        return [$user, $profile, $user->createToken('test-tech')->plainTextToken];
    }

    public function test_admin_can_create_edit_and_search_universal_sphere_parts_across_industries(): void
    {
        Storage::fake('private');
        [, $token] = $this->makeAdmin();

        // 1. Car spare part with multiple images, optional GST & optional part number
        $carRes = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'Front Brake Pad Set',
            'category_name' => 'Car Spare Parts',
            'brand' => 'Bosch',
            'part_number' => 'CAR-BP-100',
            'compatible_equipment' => 'Hyundai i20 / Venue',
            'model_type' => '2020-2024 Petrol',
            'description' => 'Low-dust ceramic front brake pad kit.',
            'condition_type' => 'OEM_NEW',
            'available_quantity' => 12,
            'unit' => 'Set',
            'selling_price' => 2450,
            'purchase_price' => 1800,
            'warranty_details' => '6 months manufacturing warranty',
            'storage_location' => 'Rack A1',
            'images' => [
                UploadedFile::fake()->image('brake1.jpg', 600, 400),
                UploadedFile::fake()->image('brake2.png', 600, 400),
            ],
        ]);
        $carRes->assertCreated()->assertJsonPath('data.available_stock', 12);
        $carId = $carRes->json('data.id');
        $this->assertCount(2, $carRes->json('data.images'));

        // Duplicate part number rejected when provided
        $dupRes = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'Duplicate Brake Pad',
            'category_name' => 'Car Spare Parts',
            'brand' => 'Bosch',
            'part_number' => 'CAR-BP-100',
            'description' => 'Duplicate test item.',
            'condition_type' => 'NEW',
            'available_quantity' => 5,
            'unit' => 'Set',
            'selling_price' => 2000,
            'images' => [UploadedFile::fake()->image('dup.jpg')],
        ]);
        $dupRes->assertStatus(422)->assertJsonValidationErrors(['part_number']);

        // 2. AC spare part WITHOUT part number and WITHOUT GST
        $acRes = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'Split AC Outdoor Fan Motor',
            'category_name' => 'Air Conditioner (AC)',
            'compatible_equipment' => 'Split AC 1.5 Ton Inverter',
            'description' => 'Brushless DC condenser fan motor.',
            'condition_type' => 'NEW',
            'available_quantity' => 8,
            'unit' => 'Nos',
            'selling_price' => 1850,
            'images' => [UploadedFile::fake()->image('ac-motor.jpg')],
        ]);
        $acRes->assertCreated();
        $this->assertNull($acRes->json('data.part_number'));

        // 3. Refrigerator spare part ALSO without part number (allowed!)
        $fridgeRes = $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'Defrost Thermostat Sensor',
            'category_name' => 'Refrigerator',
            'brand' => 'LG',
            'compatible_equipment' => 'Double Door Frost Free Fridge',
            'description' => 'Original bimetal defrost thermostat.',
            'condition_type' => 'OEM_NEW',
            'available_quantity' => 20,
            'unit' => 'Piece',
            'selling_price' => 420,
            'images' => [UploadedFile::fake()->image('fridge.webp')],
        ]);
        $fridgeRes->assertCreated();

        // Negative selling price rejected
        $this->asToken($token)->postJson('/api/v1/admin/sphere-parts', [
            'name' => 'Invalid Part',
            'category_name' => 'General',
            'description' => 'Testing negative price validation.',
            'condition_type' => 'NEW',
            'available_quantity' => -1,
            'unit' => 'Nos',
            'selling_price' => -50,
            'images' => [UploadedFile::fake()->image('bad.jpg')],
        ])->assertStatus(422)->assertJsonValidationErrors(['selling_price', 'available_quantity']);

        // Edit part
        $this->asToken($token)->putJson("/api/v1/admin/sphere-parts/{$carId}", [
            'selling_price' => 2600,
            'storage_location' => 'Rack B2',
        ])->assertOk()->assertJsonPath('data.selling_price', 2600)->assertJsonPath('data.storage_location', 'Rack B2');

        // Search & list
        $this->asToken($token)->getJson('/api/v1/admin/sphere-parts?search=Thermostat')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.category_name', 'Refrigerator');
    }

    public function test_verified_technician_can_submit_multi_item_universal_request_with_photos(): void
    {
        Storage::fake('private');
        [, , $techToken] = $this->makeVerifiedTechnician();

        $res = $this->asToken($techToken)->postJson('/api/v1/technician/parts-requests', [
            'equipment_name' => 'Daikin Split AC 1.5 Ton',
            'category_name' => 'Air Conditioner (AC)',
            'brand' => 'Daikin',
            'model_type' => 'Inverter FTKF50',
            'urgency' => 'HIGH',
            'expected_budget' => 4500,
            'remarks' => 'Customer needs urgent cooling restoration.',
            'delivery_address' => '45 Anna Salai, Chennai',
            'contact_name' => 'Tech Tester',
            'contact_mobile' => '9876543211',
            'items' => [
                [
                    'part_name' => 'Indoor Blower Motor',
                    'required_quantity' => 1,
                    'condition_preference' => 'OEM_NEW',
                    'description' => 'Blower motor bearing seized.',
                ],
                [
                    'part_name' => 'Outdoor PCB Control Board',
                    'required_quantity' => 1,
                    'condition_preference' => 'NEW',
                    'description' => 'Power surge damaged inverter PCB.',
                ],
            ],
        ]);

        $res->assertCreated()
            ->assertJsonPath('data.equipment_name', 'Daikin Split AC 1.5 Ton')
            ->assertJsonCount(2, 'data.items');

        $reqId = $res->json('data.id');
        $firstItemId = $res->json('data.items.0.id');

        $this->asToken($techToken)->postJson("/api/v1/technician/parts-requests/{$reqId}/items/{$firstItemId}/photo", [
            'photo_type' => 'reference_image',
            'file' => UploadedFile::fake()->image('blower.jpg'),
        ])->assertCreated();
    }

    public function test_vendor_self_registration_creates_pending_vendor_without_login_and_admin_can_approve_reject(): void
    {
        Storage::fake('private');
        [, $adminToken] = $this->makeAdmin();

        // Simplified public registration: ONLY Supplier Name, Email, Mobile!
        $payload = [
            'full_name' => 'Ramesh Kumar',
            'mobile' => '9840123456',
            'email' => 'metro-vendor@example.com',
        ];

        $reg = $this->withServerVariables(['REMOTE_ADDR' => '10.20.30.10'])
            ->postJson('/api/v1/suppliers/register', $payload);
        $reg->assertCreated()->assertJsonPath('data.status', 'PENDING');
        $vendorId = $reg->json('data.id');

        // Confirm NO login account was created for supplier
        $this->assertDatabaseMissing('users', ['email' => 'metro-vendor@example.com']);
        $this->assertDatabaseMissing('users', ['mobile' => '9840123456']);

        // Duplicate registration blocked (mobile & email)
        $this->withServerVariables(['REMOTE_ADDR' => '10.20.30.11'])
            ->postJson('/api/v1/suppliers/register', $payload)->assertStatus(422);

        $this->withServerVariables(['REMOTE_ADDR' => '10.20.30.12'])
            ->postJson('/api/v1/suppliers/register', [
                'full_name' => 'Other Supplier',
                'mobile' => '9840999888',
                'email' => 'metro-vendor@example.com',
            ])->assertStatus(422)->assertJsonValidationErrors(['email']);

        // Super Admin verifies with matching required business fields & activates
        $this->asToken($adminToken)->post("/api/v1/admin/vendors/{$vendorId}/verify-details", [
            'decision' => 'VERIFIED',
            'has_shop' => 1,
            'shop_name' => 'Metro Multi-Parts Supply',
            'state' => 'Tamil Nadu',
            'city' => 'Chennai',
            'address' => '18 Mount Road Industrial Estate',
            'pincode' => '600002',
            'supplier_photo' => UploadedFile::fake()->image('supplier.jpg'),
            'business_proof' => UploadedFile::fake()->image('proof.jpg'),
            'shop_photo' => UploadedFile::fake()->image('shop.jpg'),
        ])->assertOk()->assertJsonPath('data.status', 'VERIFIED');

        $this->assertSame('VERIFIED', Vendor::query()->findOrFail($vendorId)->status);
    }

    public function test_live_selfie_rejects_file_upload_and_accepts_camera_capture(): void
    {
        Storage::fake('private');
        $user = User::query()->create([
            'name' => 'Pending Tech',
            'email' => 'pending-selfie@partsphere.in',
            'mobile' => '9876543299',
            'password' => Hash::make('StrongPass@123'),
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'mobile_verification_status' => 'DEFERRED',
        ]);
        TechnicianProfile::query()->create([
            'user_id' => $user->id,
            'workshop_name' => 'Test Workshop',
            'workshop_address' => '1 Street',
            'city' => 'Madurai',
            'district' => 'Madurai',
            'state' => 'Tamil Nadu',
            'pincode' => '625001',
            'years_of_experience' => 2,
            'verification_status' => VerificationStatus::PENDING,
        ]);
        $token = $user->createToken('tech-selfie')->plainTextToken;

        // File upload rejected for LIVE_SELFIE
        $this->asToken($token)->postJson('/api/v1/technician/documents', [
            'document_type' => 'LIVE_SELFIE',
            'capture_source' => 'UPLOAD',
            'file' => UploadedFile::fake()->image('selfie.jpg'),
        ])->assertStatus(422);

        // Camera capture accepted
        $this->asToken($token)->postJson('/api/v1/technician/documents', [
            'document_type' => 'LIVE_SELFIE',
            'capture_source' => 'CAMERA',
            'camera_label' => 'Front Camera',
            'facing_mode' => 'user',
            'file' => UploadedFile::fake()->image('selfie-cam.jpg'),
        ])->assertCreated();
    }

    public function test_super_admin_email_update_persists_and_allows_relogin(): void
    {
        [$admin, $token] = $this->makeAdmin('old-subisha2002.m@gmail.com', 'OldSecret@123');

        // Missing password rejected
        $this->asToken($token)->putJson('/api/v1/profile', [
            'name' => 'Admin Tester',
            'email' => 'new-subisha2002.m@gmail.com',
            'mobile' => '9876543210',
        ])->assertStatus(422)->assertJsonValidationErrors(['current_password']);

        // Valid update with current password persists
        $res = $this->asToken($token)->putJson('/api/v1/profile', [
            'name' => 'Admin Updated',
            'email' => 'new-subisha2002.m@gmail.com',
            'mobile' => '9876543210',
            'current_password' => 'OldSecret@123',
        ]);
        $res->assertOk()
            ->assertJsonPath('data.email', 'new-subisha2002.m@gmail.com')
            ->assertJsonPath('data.name', 'Admin Updated');
        $this->assertArrayNotHasKey('password', $res->json('data'));

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'email' => 'new-subisha2002.m@gmail.com',
            'name' => 'Admin Updated',
        ]);

        // Re-login with updated email succeeds
        $this->app['auth']->forgetGuards();
        $this->withServerVariables(['REMOTE_ADDR' => '10.10.20.30'])
            ->postJson('/api/v1/auth/login', [
                'email' => 'new-subisha2002.m@gmail.com',
                'password' => 'OldSecret@123',
            ])
            ->assertOk()
            ->assertJsonPath('data.user.email', 'new-subisha2002.m@gmail.com');

        // Old email fails login
        $this->withServerVariables(['REMOTE_ADDR' => '10.10.20.31'])
            ->postJson('/api/v1/auth/login', [
                'email' => 'old-subisha2002.m@gmail.com',
                'password' => 'OldSecret@123',
            ])
            ->assertStatus(401);
    }
}
