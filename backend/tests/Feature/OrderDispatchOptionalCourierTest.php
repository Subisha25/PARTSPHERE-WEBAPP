<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Order;
use App\Models\PackingEvidence;
use App\Models\PartsRequest;
use App\Models\Quotation;
use App\Models\Shipment;
use App\Models\TechnicianProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class OrderDispatchOptionalCourierTest extends TestCase
{
    use RefreshDatabase;

    private function createOrderFixture(bool $withPackingVideo = true): array
    {
        Storage::fake('private');

        $admin = User::query()->create([
            'name' => 'Admin Test',
            'email' => 'admin.disp@example.test',
            'mobile' => '9999900001',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('AdminPass123'),
        ]);
        $tech = User::query()->create([
            'name' => 'Tech Test',
            'email' => 'tech.disp@example.test',
            'mobile' => '9999900002',
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'password' => Hash::make('TechPass123'),
        ]);
        $tp = TechnicianProfile::query()->create([
            'user_id' => $tech->id,
            'workshop_name' => 'Test Workshop',
            'workshop_address' => '1 Test Rd',
            'city' => 'Chennai',
            'district' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600001',
            'years_of_experience' => 3,
            'verification_status' => VerificationStatus::VERIFIED,
            'verified_at' => now(),
        ]);
        $pr = PartsRequest::query()->create([
            'request_number' => 'PR-DISP-1',
            'technician_profile_id' => $tp->id,
            'equipment_name' => 'AC',
            'urgency' => 'NORMAL',
            'delivery_address' => '1 Test Rd',
            'contact_name' => $tech->name,
            'contact_mobile' => $tech->mobile,
            'status' => 'QUOTED',
        ]);
        $q = Quotation::query()->create([
            'quotation_number' => 'QT-DISP-1',
            'parts_request_id' => $pr->id,
            'technician_profile_id' => $tp->id,
            'subtotal' => 500,
            'gst_total' => 0,
            'courier_charges' => 0,
            'discount_amount' => 0,
            'grand_total' => 500,
            'status' => 'ACCEPTED',
            'valid_until' => now()->addDays(7)->toDateString(),
            'sent_at' => now(),
            'responded_at' => now(),
        ]);
        $order = Order::query()->create([
            'order_number' => 'ORD-DISP-1',
            'quotation_id' => $q->id,
            'parts_request_id' => $pr->id,
            'technician_profile_id' => $tp->id,
            'subtotal' => 500,
            'gst_total' => 0,
            'courier_charges' => 0,
            'discount_amount' => 0,
            'grand_total' => 500,
            'delivery_address' => '1 Test Rd',
            'contact_name' => $tech->name,
            'contact_mobile' => $tech->mobile,
            'status' => 'CONFIRMED',
            'payment_status' => 'PENDING',
            'confirmed_at' => now(),
        ]);

        $evidence = null;
        if ($withPackingVideo) {
            Storage::disk('private')->put("packing/{$order->id}/test.mp4", "\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom");
            $evidence = PackingEvidence::query()->create([
                'order_id' => $order->id,
                'evidence_type' => 'PACKING_VIDEO',
                'disk' => 'private',
                'file_path' => "packing/{$order->id}/test.mp4",
                'original_name' => 'test.mp4',
                'mime_type' => 'video/mp4',
                'file_size' => 24,
                'capture_source' => 'UPLOAD',
                'uploaded_by' => $admin->id,
            ]);
        }

        return [
            'admin' => $admin,
            'adminToken' => $admin->createToken('adm')->plainTextToken,
            'tech' => $tech,
            'techToken' => $tech->createToken('tech')->plainTextToken,
            'order' => $order,
            'evidence' => $evidence,
        ];
    }

    public function test_case_a_both_courier_and_tracking_omitted_succeeds(): void
    {
        $f = $this->createOrderFixture(true);

        $res = $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", [
                'dispatch_date' => '2026-12-24',
            ]);

        $res->assertStatus(201)
            ->assertJsonPath('data.courier_company', null)
            ->assertJsonPath('data.tracking_number', null)
            ->assertJsonPath('data.status', 'SHIPPED');

        $this->assertSame('SHIPPED', $f['order']->fresh()->status);
        $this->assertSame('2026-12-24', $f['order']->fresh()->shipped_at->toDateString());
        $this->assertDatabaseHas('notifications', ['user_id' => $f['tech']->id, 'event_type' => 'ORDER_DISPATCHED']);

        // Both Admin and owning Technician can play packing video
        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->get("/api/v1/packing-evidence/{$f['evidence']->id}/file")->assertOk();
        $this->withHeader('Authorization', "Bearer {$f['techToken']}")
            ->get("/api/v1/packing-evidence/{$f['evidence']->id}/file")->assertOk();
    }

    public function test_case_b_courier_only_succeeds(): void
    {
        $f = $this->createOrderFixture(true);

        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", [
                'courier_company' => 'BlueDart',
                'tracking_number' => '',
                'dispatch_date' => '2026-12-24',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.courier_company', 'BlueDart')
            ->assertJsonPath('data.tracking_number', null);
    }

    public function test_case_c_tracking_only_succeeds(): void
    {
        $f = $this->createOrderFixture(true);

        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", [
                'courier_company' => null,
                'tracking_number' => 'AWB-9988',
                'dispatch_date' => '2026-12-24',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.courier_company', null)
            ->assertJsonPath('data.tracking_number', 'AWB-9988');
    }

    public function test_case_d_both_provided_succeeds(): void
    {
        $f = $this->createOrderFixture(true);

        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", [
                'courier_company' => 'DTDC',
                'tracking_number' => 'DTDC-1234',
                'dispatch_date' => '2026-12-24',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.courier_company', 'DTDC')
            ->assertJsonPath('data.tracking_number', 'DTDC-1234');
    }

    public function test_case_e_missing_packing_video_rejected(): void
    {
        $f = $this->createOrderFixture(false);

        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", [
                'dispatch_date' => '2026-12-24',
            ])
            ->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    public function test_case_f_duplicate_dispatch_prevented(): void
    {
        $f = $this->createOrderFixture(true);

        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", ['dispatch_date' => '2026-12-24'])
            ->assertStatus(201);

        $this->withHeader('Authorization', "Bearer {$f['adminToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", ['dispatch_date' => '2026-12-24'])
            ->assertStatus(422);

        $this->assertSame(1, Shipment::query()->where('order_id', $f['order']->id)->count());
    }

    public function test_case_g_unauthorized_technician_rejected(): void
    {
        $f = $this->createOrderFixture(true);

        $this->withHeader('Authorization', "Bearer {$f['techToken']}")
            ->postJson("/api/v1/admin/orders/{$f['order']->id}/dispatch", ['dispatch_date' => '2026-12-24'])
            ->assertStatus(403);
    }
}
