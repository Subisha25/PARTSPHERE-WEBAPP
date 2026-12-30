<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\PartsRequest;
use App\Models\Quotation;
use App\Models\TechnicianProfile;
use App\Models\User;
use App\Models\WarehouseStock;
use App\Services\PrivateMediaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class VoiceAiGstAndTermsTest extends TestCase
{
    use RefreshDatabase;

    private function makeAdmin(): User
    {
        return User::query()->create([
            'name' => 'VRepair Admin',
            'email' => 'admin-test@example.com',
            'mobile' => '9000000001',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('Secret@12345'),
        ]);
    }

    private function makeVerifiedTechnician(string $suffix = '1'): array
    {
        $user = User::query()->create([
            'name' => "Tech {$suffix}",
            'email' => "tech{$suffix}@example.com",
            'mobile' => "900000001{$suffix}",
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'password' => Hash::make('Tech@12345'),
        ]);

        $profile = TechnicianProfile::query()->create([
            'user_id' => $user->id,
            'workshop_name' => "Workshop {$suffix}",
            'workshop_address' => '12 Anna Salai',
            'city' => 'Chennai',
            'district' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600002',
            'years_of_experience' => 5,
            'verification_status' => VerificationStatus::VERIFIED,
            'verified_at' => now(),
            'submitted_at' => now(),
            'terms_accepted_at' => now(),
            'terms_version' => 'v1.0',
        ]);

        return [$user, $profile];
    }

    public function test_technician_registration_requires_terms_and_conditions_acceptance(): void
    {
        config(['otp.verification_enabled' => false]);

        $payload = [
            'name' => 'Arun Kumar',
            'mobile' => '9876543210',
            'email' => 'arun-tc@example.com',
            'workshop_name' => 'Arun Cooling Care',
            'workshop_address' => '45 GST Road, Guindy',
            'city' => 'Chennai',
            'district' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600032',
            'years_of_experience' => 4,
        ];

        $this->postJson('/api/v1/auth/register-technician', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['terms_accepted']);

        $okRes = $this->postJson('/api/v1/auth/register-technician', [
            ...$payload,
            'terms_accepted' => true,
        ])->assertCreated();

        $profile = TechnicianProfile::query()->where('user_id', $okRes->json('data.user.id'))->firstOrFail();
        $this->assertNotNull($profile->terms_accepted_at);
        $this->assertSame('v1.0', $profile->terms_version);
    }

    public function test_ai_status_and_fallback_are_honest_when_unconfigured(): void
    {
        config(['vrepair_ai.provider' => 'none', 'vrepair_ai.api_key' => null]);
        [$tech] = $this->makeVerifiedTechnician('2');
        Sanctum::actingAs($tech, ['technician:*']);

        $this->getJson('/api/v1/technician/ai/status')
            ->assertOk()
            ->assertJsonPath('data.configured', false)
            ->assertJsonPath('data.provider', 'none');

        // Test A: LG AC compressor இரண்டு வேண்டும்
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'எனக்கு LG AC compressor இரண்டு வேண்டும்.',
        ])->assertOk()
            ->assertJsonPath('data.extraction.brand', 'LG')
            ->assertJsonPath('data.extraction.appliance_category', 'Air Conditioner')
            ->assertJsonPath('data.extraction.part_name', 'AC Compressor')
            ->assertJsonPath('data.extraction.quantity', 2);

        // Exact regression #1: 23.5 inch dimension MUST NOT become quantity 23!
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'எனக்கு  எல்ஜி பிராண்ட் ல ஏசி கம்போசர் வேணும் அதோட இன்ச் 23.5  இன்செஸ்ட் 2 குவான்டிட்டி',
        ])->assertOk()
            ->assertJsonPath('data.extraction.brand', 'LG')
            ->assertJsonPath('data.extraction.appliance_category', 'Air Conditioner')
            ->assertJsonPath('data.extraction.part_name', 'AC Compressor')
            ->assertJsonPath('data.extraction.quantity', 2)
            ->assertJsonPath('data.extraction.dimension_warning', true);

        // Exact regression #2: keyword before Tamil number word ("குவாண்டிட்டி இரண்டு")
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'எல்ஜி பிரான்ட்ல ஏசி கம்ப்ரஸர் வேணும் குவாண்டிட்டி இரண்டு',
        ])->assertOk()
            ->assertJsonPath('data.extraction.brand', 'LG')
            ->assertJsonPath('data.extraction.appliance_category', 'Air Conditioner')
            ->assertJsonPath('data.extraction.part_name', 'AC Compressor')
            ->assertJsonPath('data.extraction.quantity', 2);

        // Test B: Samsung washing machine drain pump ஒன்று வேண்டும்
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'Samsung washing machine drain pump ஒன்று வேண்டும்.',
        ])->assertOk()
            ->assertJsonPath('data.extraction.brand', 'Samsung')
            ->assertJsonPath('data.extraction.appliance_category', 'Washing Machine')
            ->assertJsonPath('data.extraction.part_name', 'Drain Pump')
            ->assertJsonPath('data.extraction.quantity', 1);

        // Test D: Editing transcript from 3 to 2 updates extracted quantity to 2
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'எனக்கு LG AC compressor மூன்று வேண்டும்.',
        ])->assertOk()->assertJsonPath('data.extraction.quantity', 3);

        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'எனக்கு LG AC compressor இரண்டு வேண்டும்.',
        ])->assertOk()->assertJsonPath('data.extraction.quantity', 2);

        // Unrecognized generic text does not invent extraction fields
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'வணக்கம்',
        ])->assertOk()
            ->assertJsonPath('data.ai_configured', false)
            ->assertJsonPath('data.extraction', null);
    }

    public function test_voice_request_idempotency_private_audio_access_and_admin_correction(): void
    {
        Storage::fake(PrivateMediaService::DISK);
        $admin = $this->makeAdmin();
        [$tech1] = $this->makeVerifiedTechnician('3');
        [$tech2] = $this->makeVerifiedTechnician('4');

        Sanctum::actingAs($tech1, ['technician:*']);
        $payload = [
            'submission_mode' => 'VOICE_AI',
            'request_language' => 'ta',
            'category_name' => 'Washing Machines',
            'brand' => 'LG',
            'voice_transcript' => 'எனக்கு LG washing machine drain pump வேண்டும்',
            'client_request_key' => 'idem-key-12345',
            'items' => [
                [
                    'category_name' => 'Washing Machines',
                    'brand' => 'LG',
                    'part_name' => '',
                    'required_quantity' => 2,
                    'ai_suggested_fields' => ['part_name' => 'Drain Pump', 'confidence' => 'low'],
                ],
            ],
        ];

        $r1 = $this->postJson('/api/v1/technician/parts-requests', $payload)->assertCreated();
        $prId = $r1->json('data.id');
        $itemId = $r1->json('data.items.0.id');

        // Duplicate submit with same client_request_key returns existing record without creating a duplicate
        $r2 = $this->postJson('/api/v1/technician/parts-requests', $payload)->assertOk();
        $this->assertSame($prId, $r2->json('data.id'));
        $this->assertSame(1, PartsRequest::query()->count());

        // Upload voice recording linked to item
        $audio = UploadedFile::fake()->create('tamil-note.wav', 120, 'audio/wav');
        $vRes = $this->post("/api/v1/technician/parts-requests/{$prId}/voice", [
            'file' => $audio,
            'item_id' => $itemId,
            'transcript' => 'இந்த pump தான் வேண்டும்',
            'duration_seconds' => 6,
        ], ['Accept' => 'application/json'])->assertCreated();
        $voiceId = $vRes->json('data.id');

        // Cross-technician access MUST be blocked (403)
        Sanctum::actingAs($tech2, ['technician:*']);
        $this->get("/api/v1/parts-requests/{$prId}/voice/{$voiceId}")->assertStatus(403);

        // Super Admin can stream audio & correct item while keeping ai_suggested_fields intact
        Sanctum::actingAs($admin, ['*']);
        $this->get("/api/v1/parts-requests/{$prId}/voice/{$voiceId}")->assertOk();

        $this->postJson("/api/v1/admin/parts-requests/{$prId}/items/{$itemId}/correct-details", [
            'part_name' => 'LG Drain Pump OEM',
            'brand' => 'LG',
            'part_number' => 'LG-DP-01',
            'required_quantity' => 2,
        ])->assertOk()
            ->assertJsonPath('data.part_name', 'LG Drain Pump OEM')
            ->assertJsonPath('data.ai_suggested_fields.part_name', 'Drain Pump');
    }

    public function test_non_gst_and_gst_quotations_invoices_and_completion_email_guard(): void
    {
        Storage::fake(PrivateMediaService::DISK);
        Mail::fake();

        $admin = $this->makeAdmin();
        [$tech] = $this->makeVerifiedTechnician('5');

        $cat = PartCategory::query()->create(['name' => 'Air Conditioners', 'slug' => 'ac', 'is_active' => true]);
        $part = Part::query()->create([
            'part_category_id' => $cat->id,
            'category_name' => 'Air Conditioners',
            'name' => 'AC Compressor',
            'part_number' => 'VR-AC-TEST',
            'part_source' => 'OUR_STOCK',
            'stock_status' => 'IN_STOCK',
            'unit' => 'Nos',
            'selling_price' => 1000,
            'gst_rate' => 18,
            'is_active' => true,
        ]);
        WarehouseStock::query()->create([
            'part_id' => $part->id,
            'quantity_on_hand' => 10,
            'quantity_reserved' => 0,
            'quantity_damaged' => 0,
            'average_cost_price' => 800,
            'default_selling_price' => 1000,
            'condition_status' => 'INSPECTED',
        ]);

        // Technician creates request
        Sanctum::actingAs($tech, ['technician:*']);
        $prRes = $this->postJson('/api/v1/technician/parts-requests', [
            'category_name' => 'Air Conditioners',
            'equipment_name' => 'AC 1.5 Ton',
            'urgency' => 'NORMAL',
            'items' => [['part_name' => 'AC Compressor', 'matched_part_id' => $part->id, 'required_quantity' => 1]],
        ])->assertCreated();
        $prId = $prRes->json('data.id');
        $prItemId = $prRes->json('data.items.0.id');

        // Admin creates Non-GST quotation (must force gst_total = 0 and upload item photo)
        Sanctum::actingAs($admin, ['*']);
        $qRes = $this->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $prId,
            'gst_applicable' => false,
            'gstin' => '33AAAAA0000A1Z5',
            'courier_charges' => 100,
            'send_immediately' => true,
            'items' => [[
                'parts_request_item_id' => $prItemId,
                'part_id' => $part->id,
                'part_name' => 'AC Compressor',
                'quantity' => 1,
                'unit_price' => 1000,
                'gst_rate' => 18,
            ]],
        ])->assertCreated()
            ->assertJsonPath('data.gst_applicable', false)
            ->assertJsonPath('data.gstin', null);

        $qId = $qRes->json('data.id');
        $qItemId = $qRes->json('data.items.0.id');
        $this->assertSame(0.0, (float) $qRes->json('data.gst_total'));
        $this->assertSame(1100.0, (float) $qRes->json('data.grand_total'));

        // Upload quotation line-item image
        $img = UploadedFile::fake()->image('compressor.jpg', 200, 200);
        $this->post("/api/v1/admin/quotations/{$qId}/items/{$qItemId}/photo", ['file' => $img], ['Accept' => 'application/json'])
            ->assertCreated();

        // Technician accepts quotation -> Order + Non-GST Invoice
        Sanctum::actingAs($tech, ['technician:*']);
        $accRes = $this->postJson("/api/v1/technician/quotations/{$qId}/respond", ['action' => 'ACCEPT'])->assertOk();
        $orderId = $accRes->json('data.order.id');
        $invoiceId = $accRes->json('data.invoice.id');

        $invoice = Invoice::query()->findOrFail($invoiceId);
        $this->assertFalse($invoice->gst_applicable);
        $this->assertSame(0.0, (float) $invoice->gst_total);
        $this->assertNull($invoice->gstin);
        $this->assertNotNull($invoice->pdf_path);
        Storage::disk(PrivateMediaService::DISK)->assertExists($invoice->pdf_path);

        // Completion blocked before DELIVERED & payment SUCCESS
        Sanctum::actingAs($admin, ['*']);
        $this->postJson("/api/v1/admin/orders/{$orderId}/complete")->assertStatus(422);

        // Simulate DELIVERED + payment confirmed SUCCESS
        $order = Order::query()->findOrFail($orderId);
        $order->forceFill(['status' => 'DELIVERED', 'payment_status' => 'SUCCESS', 'delivered_at' => now()])->save();

        $this->postJson("/api/v1/admin/orders/{$orderId}/complete")->assertOk();
        $this->assertSame(1, Invoice::query()->where('order_id', $orderId)->count());

        // Retrying completion is rejected cleanly (no duplicate invoice)
        $this->postJson("/api/v1/admin/orders/{$orderId}/complete")->assertStatus(422);
        $this->assertSame(1, Invoice::query()->where('order_id', $orderId)->count());
    }

    public function test_chat_audio_attachment_upload_and_authorization(): void
    {
        Storage::fake(PrivateMediaService::DISK);

        $admin = $this->makeAdmin();
        [$tech1] = $this->makeVerifiedTechnician('6');
        [$tech2] = $this->makeVerifiedTechnician('7');

        // Technician opens Direct Chat with Super Admin
        Sanctum::actingAs($tech1, ['technician:*']);
        $convRes = $this->postJson('/api/v1/chat/direct')->assertOk();
        $convId = $convRes->json('data.id');

        // Technician sends a voice message (audio attachment)
        $techAudio = UploadedFile::fake()->create('tech-voice.wav', 80, 'audio/wav');
        $sendTechRes = $this->post("/api/v1/chat/conversations/{$convId}/messages", [
            'attachments' => [$techAudio],
        ], ['Accept' => 'application/json'])->assertCreated();

        $attachmentId = $sendTechRes->json('data.attachments.0.id');
        $this->assertNotNull($attachmentId);
        $this->assertTrue((bool) $sendTechRes->json('data.attachments.0.is_audio'));

        // Super Admin can stream the audio attachment (200) and reply with their own voice message
        Sanctum::actingAs($admin, ['*']);
        $this->get("/api/v1/chat/attachments/{$attachmentId}")->assertOk();

        $adminAudio = UploadedFile::fake()->create('admin-reply.wav', 64, 'audio/wav');
        $sendAdminRes = $this->post("/api/v1/chat/conversations/{$convId}/messages", [
            'body' => 'Audio reply',
            'attachments' => [$adminAudio],
        ], ['Accept' => 'application/json'])->assertCreated();

        $adminAttachmentId = $sendAdminRes->json('data.attachments.0.id');
        $this->assertTrue((bool) $sendAdminRes->json('data.attachments.0.is_audio'));

        // Technician 1 can stream Admin's reply (200)
        Sanctum::actingAs($tech1, ['technician:*']);
        $this->get("/api/v1/chat/attachments/{$adminAttachmentId}")->assertOk();

        // Unauthorized Technician 2 MUST be blocked (403) from streaming either voice attachment
        Sanctum::actingAs($tech2, ['technician:*']);
        $this->get("/api/v1/chat/attachments/{$attachmentId}")->assertStatus(403);
        $this->get("/api/v1/chat/attachments/{$adminAttachmentId}")->assertStatus(403);
    }

    public function test_thanglish_and_complete_lifecycle_sync_between_chatbot_and_my_orders(): void
    {
        Storage::fake(PrivateMediaService::DISK);
        Mail::fake();

        $admin = $this->makeAdmin();
        [$tech1] = $this->makeVerifiedTechnician('8');
        [$tech2] = $this->makeVerifiedTechnician('9');

        // 1. Thanglish parsing (LG AC compressor rendu venum + Samsung washing machine drain pump onnu venum)
        Sanctum::actingAs($tech1, ['technician:*']);
        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'Enakku LG AC compressor rendu venum.',
        ])->assertOk()
            ->assertJsonPath('data.extraction.brand', 'LG')
            ->assertJsonPath('data.extraction.appliance_category', 'Air Conditioner')
            ->assertJsonPath('data.extraction.part_name', 'AC Compressor')
            ->assertJsonPath('data.extraction.quantity', 2);

        $this->postJson('/api/v1/technician/ai/analyze', [
            'language' => 'ta',
            'text' => 'Samsung washing machine drain pump onnu venum.',
        ])->assertOk()
            ->assertJsonPath('data.extraction.brand', 'Samsung')
            ->assertJsonPath('data.extraction.appliance_category', 'Washing Machine')
            ->assertJsonPath('data.extraction.part_name', 'Drain Pump')
            ->assertJsonPath('data.extraction.quantity', 1);

        // 2. Submit ONE request with voice + transcript + multiple images
        $prRes = $this->postJson('/api/v1/technician/parts-requests', [
            'submission_mode' => 'VOICE_AI',
            'request_language' => 'ta',
            'category_name' => 'Air Conditioner',
            'brand' => 'LG',
            'voice_transcript' => 'எனக்கு LG AC compressor இரண்டு வேண்டும்.',
            'ai_extraction' => [
                'original_transcript' => 'Enakku LG AC compressor rendu venum.',
                'corrected_transcript' => 'எனக்கு LG AC compressor இரண்டு வேண்டும்.',
                'brand' => 'LG',
                'part_name' => 'AC Compressor',
                'quantity' => 2,
            ],
            'client_request_key' => 'e2e-lifecycle-001',
            'items' => [[
                'category_name' => 'Air Conditioner',
                'brand' => 'LG',
                'part_name' => 'AC Compressor',
                'required_quantity' => 2,
            ]],
        ])->assertCreated();
        $prId = $prRes->json('data.id');
        $itemId = $prRes->json('data.items.0.id');

        $audio = UploadedFile::fake()->create('req.wav', 60, 'audio/wav');
        $voiceId = $this->post("/api/v1/technician/parts-requests/{$prId}/voice", [
            'file' => $audio,
            'item_id' => $itemId,
            'transcript' => 'Enakku LG AC compressor rendu venum.',
            'duration_seconds' => 4,
        ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

        $img1 = UploadedFile::fake()->image('part1.jpg', 200, 200);
        $img2 = UploadedFile::fake()->image('part2.jpg', 200, 200);
        $this->post("/api/v1/technician/parts-requests/{$prId}/items/{$itemId}/photo", ['photo_type' => 'reference_image', 'file' => $img1], ['Accept' => 'application/json'])->assertCreated();
        $this->post("/api/v1/technician/parts-requests/{$prId}/items/{$itemId}/photo", ['photo_type' => 'damaged_part', 'file' => $img2], ['Accept' => 'application/json'])->assertCreated();

        // Check chat received EXACTLY ONE [[PARTS_REQUEST:{id}]] message WITH the real audio MessageAttachment linked!
        $convId = $this->postJson('/api/v1/chat/direct')->assertOk()->json('data.id');
        $chatMsgs = $this->getJson("/api/v1/chat/conversations/{$convId}/messages")->assertOk()->json('data.messages');
        $matchingPrMsgs = collect($chatMsgs)->filter(fn ($m) => str_contains((string) $m['body'], "[[PARTS_REQUEST:{$prId}]]"));
        $this->assertSame(1, $matchingPrMsgs->count());
        $prChatMsg = $matchingPrMsgs->first();
        $this->assertNotEmpty($prChatMsg['attachments']);
        $linkedAttId = $prChatMsg['attachments'][0]['id'];
        $this->assertTrue((bool) $prChatMsg['attachments'][0]['is_audio']);

        // Super Admin can stream the linked audio attachment; unauthorized tech gets 403!
        Sanctum::actingAs($admin, ['*']);
        $this->get("/api/v1/chat/attachments/{$linkedAttId}")->assertOk();
        Sanctum::actingAs($tech2, ['technician:*']);
        $this->get("/api/v1/chat/attachments/{$linkedAttId}")->assertStatus(403);

        // 3. Super Admin reviews request (sees user contact details, audio, images) & sends quotation -> [[QUOTATION:{id}]] posted
        Sanctum::actingAs($admin, ['*']);
        $adminList = $this->getJson('/api/v1/admin/parts-requests?queue=pending')->assertOk()->json('data.data');
        $foundReq = collect($adminList)->firstWhere('id', $prId);
        $this->assertNotNull($foundReq);
        $this->assertSame('Tech 8', $foundReq['technician_profile']['user']['name']);

        $qRes = $this->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $prId,
            'gst_applicable' => true,
            'courier_charges' => 150,
            'send_immediately' => true,
            'items' => [[
                'parts_request_item_id' => $itemId,
                'part_name' => 'AC Compressor',
                'brand' => 'LG',
                'quantity' => 2,
                'unit_price' => 3000,
                'gst_rate' => 18,
            ]],
        ])->assertCreated();
        $qId = $qRes->json('data.id');

        // 4. Technician sees [[QUOTATION:{id}]] in chat, accepts once, duplicate accept blocked
        Sanctum::actingAs($tech1, ['technician:*']);
        $chatMsgs = $this->getJson("/api/v1/chat/conversations/{$convId}/messages")->assertOk()->json('data.messages');
        $this->assertTrue(collect($chatMsgs)->contains(fn ($m) => str_contains((string) $m['body'], "[[QUOTATION:{$qId}]]")));

        $acc = $this->postJson("/api/v1/technician/quotations/{$qId}/respond", ['action' => 'ACCEPT'])->assertOk();
        $orderId = $acc->json('data.order.id');
        $this->postJson("/api/v1/technician/quotations/{$qId}/respond", ['action' => 'ACCEPT'])->assertStatus(422);

        // My Orders & Chat both reflect the exact same Order ID
        $myOrders = $this->getJson('/api/v1/technician/orders')->assertOk()->json('data');
        $this->assertTrue(collect($myOrders)->contains(fn ($o) => $o['id'] === $orderId));
        $chatMsgs = $this->getJson("/api/v1/chat/conversations/{$convId}/messages")->assertOk()->json('data.messages');
        $this->assertTrue(collect($chatMsgs)->contains(fn ($m) => str_contains((string) $m['body'], "[[ORDER:{$orderId}]]")));

        // 5. Cross-technician blocked from voice recording, order, and unboxing upload
        Sanctum::actingAs($tech2, ['technician:*']);
        $this->get("/api/v1/parts-requests/{$prId}/voice/{$voiceId}")->assertStatus(403);
        $this->getJson("/api/v1/technician/orders/{$orderId}")->assertStatus(403);
        $this->post("/api/v1/technician/orders/{$orderId}/delivery-evidence", [
            'evidence_type' => 'UNBOXING_VIDEO',
            'file' => UploadedFile::fake()->create('hack.mp4', 100, 'video/mp4'),
            'duration_seconds' => 5,
        ], ['Accept' => 'application/json'])->assertStatus(403);

        // 6. Super Admin uploads packing video & dispatches -> [[PACKING_VIDEO:{id}]]
        Sanctum::actingAs($admin, ['*']);
        $this->post("/api/v1/admin/orders/{$orderId}/packing-evidence", [
            'evidence_type' => 'PACKING_VIDEO',
            'file' => UploadedFile::fake()->create('pack.mp4', 120, 'video/mp4'),
            'duration_seconds' => 8,
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->postJson("/api/v1/admin/orders/{$orderId}/dispatch", [
            'courier_company' => 'DTDC',
            'tracking_number' => 'TRK123456',
        ])->assertCreated();

        // 7. Technician uploads unboxing video & confirms delivery -> DELIVERED (not COMPLETED!)
        Sanctum::actingAs($tech1, ['technician:*']);
        $this->post("/api/v1/technician/orders/{$orderId}/delivery-evidence", [
            'evidence_type' => 'UNBOXING_VIDEO',
            'file' => UploadedFile::fake()->create('unbox.mp4', 120, 'video/mp4'),
            'duration_seconds' => 7,
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->postJson("/api/v1/technician/orders/{$orderId}/confirm-delivery", [
            'review' => 'Parts received safely and intact.',
        ])->assertOk();
        $this->assertSame('DELIVERED', Order::query()->findOrFail($orderId)->status);

        // 8. Admin cannot complete before payment SUCCESS; confirming payment on a DELIVERED order AUTO-COMPLETES to COMPLETED + [[INVOICE:{id}]]
        Sanctum::actingAs($admin, ['*']);
        $this->postJson("/api/v1/admin/orders/{$orderId}/complete")->assertStatus(422);
        $paidRes = $this->postJson("/api/v1/admin/orders/{$orderId}/confirm-payment")->assertOk();
        $this->assertSame('COMPLETED', $paidRes->json('data.order.status'));
        $invId = $paidRes->json('data.invoice.id');
        $this->assertNotNull($invId);
        // Calling /complete again is rejected because order is already automatically COMPLETED
        $this->postJson("/api/v1/admin/orders/{$orderId}/complete")->assertStatus(422);

        // Verify mutually exclusive buckets: COMPLETED order is NOT in delivered tab, ONLY in completed tab
        $this->getJson('/api/v1/admin/orders?tab=delivered')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/admin/orders?tab=completed')->assertOk()->assertJsonCount(1, 'data');

        // Verify Admin Parts Requests Form vs Voice tab filters & counts
        $this->getJson('/api/v1/admin/parts-requests?queue=voice')->assertOk()->assertJsonPath('data.counts.voice', 1);

        Sanctum::actingAs($tech1, ['technician:*']);
        $fullChat = $this->getJson("/api/v1/chat/conversations/{$convId}/messages")->assertOk();
        $chatMsgs = $fullChat->json('data.messages');
        $lastId = (int) $fullChat->json('data.last_message_id');
        $this->assertGreaterThan(0, $lastId);
        $this->assertTrue(collect($chatMsgs)->contains(fn ($m) => str_contains((string) $m['body'], "[[INVOICE:{$invId}]]")));
        // Incremental cursor polling returns 0 duplicates when no new messages exist
        $this->getJson("/api/v1/chat/conversations/{$convId}/messages?after_id={$lastId}")
            ->assertOk()
            ->assertJsonCount(0, 'data.messages');
        $this->getJson("/api/v1/technician/orders?tab=delivered")->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/v1/technician/orders?tab=completed")->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/v1/technician/orders/{$orderId}")->assertOk()->assertJsonPath('data.status', 'COMPLETED');
    }

    public function test_editable_quotation_quantity_gst_logic_profile_gstin_and_excel_reports(): void
    {
        Storage::fake(PrivateMediaService::DISK);
        Mail::fake();

        $admin = $this->makeAdmin();
        [$techWithGstin, $profWithGstin] = $this->makeVerifiedTechnician('10');
        $profWithGstin->forceFill(['gstin' => '33ABCDE1234F1Z5'])->save();
        [$techNoGstin] = $this->makeVerifiedTechnician('11');

        // 1. Tech with GSTIN submits request for qty = 2
        Sanctum::actingAs($techWithGstin, ['technician:*']);
        $pr1 = $this->postJson('/api/v1/technician/parts-requests', [
            'brand' => 'LG',
            'items' => [['part_name' => 'AC Compressor', 'brand' => 'LG', 'required_quantity' => 2]],
        ])->assertCreated();
        $pr1Id = $pr1->json('data.id');
        $pr1ItemId = $pr1->json('data.items.0.id');

        // 2. Tech without GSTIN submits request for qty = 1
        Sanctum::actingAs($techNoGstin, ['technician:*']);
        $pr2 = $this->postJson('/api/v1/technician/parts-requests', [
            'brand' => 'Samsung',
            'items' => [['part_name' => 'Drain Pump', 'brand' => 'Samsung', 'required_quantity' => 1]],
        ])->assertCreated();
        $pr2Id = $pr2->json('data.id');
        $pr2ItemId = $pr2->json('data.items.0.id');

        // 3. Admin changes qty from 2 -> 5 and selects Non-GST (even though tech has GSTIN!)
        Sanctum::actingAs($admin, ['*']);
        $qNonGst = $this->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $pr1Id,
            'gst_applicable' => false,
            'courier_charges' => 100,
            'discount_amount' => 50,
            'send_immediately' => true,
            'items' => [[
                'parts_request_item_id' => $pr1ItemId,
                'part_name' => 'AC Compressor',
                'brand' => 'LG',
                'quantity' => 5,
                'unit_price' => 1000,
                'gst_rate' => 18, // backend MUST ignore & force 0!
            ]],
        ])->assertCreated()
            ->assertJsonPath('data.gst_applicable', false)
            ->assertJsonPath('data.gst_total', '0.00')
            ->assertJsonPath('data.gstin', '33ABCDE1234F1Z5')
            ->assertJsonPath('data.items.0.quantity', 5)
            ->assertJsonPath('data.subtotal', '5000.00')
            ->assertJsonPath('data.grand_total', '5050.00');

        // Original requested qty preserved as 2 for audit!
        $this->assertSame(2, \App\Models\PartsRequestItem::query()->findOrFail($pr1ItemId)->required_quantity);

        // 4. Admin creates GST quotation for tech WITHOUT GSTIN
        $qGst = $this->postJson('/api/v1/admin/quotations', [
            'parts_request_id' => $pr2Id,
            'gst_applicable' => true,
            'courier_charges' => 50,
            'send_immediately' => true,
            'items' => [[
                'parts_request_item_id' => $pr2ItemId,
                'part_name' => 'Drain Pump',
                'brand' => 'Samsung',
                'quantity' => 2,
                'unit_price' => 500,
                'gst_rate' => 18,
            ]],
        ])->assertCreated()
            ->assertJsonPath('data.gst_applicable', true)
            ->assertJsonPath('data.gstin', null)
            ->assertJsonPath('data.subtotal', '1000.00')
            ->assertJsonPath('data.gst_total', '180.00')
            ->assertJsonPath('data.grand_total', '1230.00');

        // 5. Accept both quotations
        Sanctum::actingAs($techWithGstin, ['technician:*']);
        $o1 = $this->postJson("/api/v1/technician/quotations/{$qNonGst->json('data.id')}/respond", ['action' => 'ACCEPT'])->assertOk();
        $inv1 = Invoice::query()->findOrFail($o1->json('data.invoice.id'));
        $this->assertFalse($inv1->gst_applicable);
        $this->assertSame(0.0, (float) $inv1->gst_total);
        $this->assertSame('33ABCDE1234F1Z5', $inv1->gstin);
        $this->assertSame(5, $inv1->items()->first()->quantity);

        Sanctum::actingAs($techNoGstin, ['technician:*']);
        $o2 = $this->postJson("/api/v1/technician/quotations/{$qGst->json('data.id')}/respond", ['action' => 'ACCEPT'])->assertOk();
        $inv2 = Invoice::query()->findOrFail($o2->json('data.invoice.id'));
        $this->assertTrue($inv2->gst_applicable);
        $this->assertSame(180.0, (float) $inv2->gst_total);
        $this->assertNull($inv2->gstin);
        $this->assertSame(2, $inv2->items()->first()->quantity);

        // 6. Reports filtering (All, GST, Non-GST) & real XLSX export
        Sanctum::actingAs($admin, ['*']);
        $this->getJson('/api/v1/admin/reports/invoices?gst_filter=all')
            ->assertOk()
            ->assertJsonPath('meta.summary.invoice_count', 2)
            ->assertJsonPath('meta.summary.gst_count', 1)
            ->assertJsonPath('meta.summary.non_gst_count', 1)
            ->assertJsonPath('meta.summary.total_gst', 180)
            ->assertJsonPath('meta.summary.total_grand_total', 6280);

        $this->getJson('/api/v1/admin/reports/invoices?gst_filter=gst')
            ->assertOk()
            ->assertJsonPath('meta.summary.invoice_count', 1)
            ->assertJsonPath('meta.summary.total_grand_total', 1230);

        $this->getJson('/api/v1/admin/reports/invoices?gst_filter=non_gst')
            ->assertOk()
            ->assertJsonPath('meta.summary.invoice_count', 1)
            ->assertJsonPath('meta.summary.total_gst', 0)
            ->assertJsonPath('meta.summary.total_grand_total', 5050);

        $xlsx = $this->get('/api/v1/admin/reports/invoices?gst_filter=all&export=xlsx')->assertOk();
        $this->assertStringContainsString(
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            (string) $xlsx->headers->get('Content-Type'),
        );

        // 7. VRepair branding on health endpoint
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('message', 'VRepair API is healthy.');
    }

    public function test_all_requests_tab_video_duration_limit_and_payment_delivery_invoice_sequences(): void
    {
        Storage::fake(PrivateMediaService::DISK);
        Mail::fake();

        $admin = $this->makeAdmin();
        [$tech] = $this->makeVerifiedTechnician('12');

        // Helper to create + accept + ship an order cleanly
        $makeShippedOrder = function (string $key) use ($admin, $tech): array {
            Sanctum::actingAs($tech, ['technician:*']);
            $pr = $this->postJson('/api/v1/technician/parts-requests', [
                'brand' => 'LG',
                'client_request_key' => $key,
                'items' => [['part_name' => 'Fan Motor', 'brand' => 'LG', 'required_quantity' => 1]],
            ])->assertCreated();
            $prId = $pr->json('data.id');
            $itemId = $pr->json('data.items.0.id');

            Sanctum::actingAs($admin, ['*']);
            $q = $this->postJson('/api/v1/admin/quotations', [
                'parts_request_id' => $prId,
                'gst_applicable' => false,
                'send_immediately' => true,
                'items' => [[
                    'parts_request_item_id' => $itemId,
                    'part_name' => 'Fan Motor',
                    'brand' => 'LG',
                    'quantity' => 1,
                    'unit_price' => 1200,
                    'gst_rate' => 0,
                ]],
            ])->assertCreated();
            $qId = $q->json('data.id');

            Sanctum::actingAs($tech, ['technician:*']);
            $acc = $this->postJson("/api/v1/technician/quotations/{$qId}/respond", ['action' => 'ACCEPT'])->assertOk();
            $orderId = $acc->json('data.order.id');

            // 18-second packing video MUST be rejected by backend validation!
            Sanctum::actingAs($admin, ['*']);
            $this->post("/api/v1/admin/orders/{$orderId}/packing-evidence", [
                'evidence_type' => 'PACKING_VIDEO',
                'file' => UploadedFile::fake()->create('too-long.mp4', 120, 'video/mp4'),
                'duration_seconds' => 18,
            ], ['Accept' => 'application/json'])->assertStatus(422);

            $this->post("/api/v1/admin/orders/{$orderId}/packing-evidence", [
                'evidence_type' => 'PACKING_VIDEO',
                'file' => UploadedFile::fake()->create('ok-pack.mp4', 100, 'video/mp4'),
                'duration_seconds' => 12,
            ], ['Accept' => 'application/json'])->assertCreated();

            $this->postJson("/api/v1/admin/orders/{$orderId}/dispatch", [
                'courier_company' => 'BlueDart',
                'tracking_number' => "BD-{$orderId}",
            ])->assertCreated();

            return [$prId, $orderId];
        };

        // --- Scenario A: PAYMENT FIRST -> DELIVERY SECOND ---
        [, $orderA] = $makeShippedOrder('seq-a-001');
        Sanctum::actingAs($admin, ['*']);
        $this->postJson("/api/v1/admin/orders/{$orderA}/confirm-payment")->assertOk();
        $invA = Invoice::query()->where('order_id', $orderA)->firstOrFail();
        $this->assertFalse((bool) $invA->is_locked); // NOT finalized yet until delivery!
        $this->assertSame('SUCCESS', $invA->payment_status);

        Sanctum::actingAs($tech, ['technician:*']);
        // 18s unboxing video rejected by backend!
        $this->post("/api/v1/technician/orders/{$orderA}/delivery-evidence", [
            'evidence_type' => 'UNBOXING_VIDEO',
            'file' => UploadedFile::fake()->create('long-unbox.mp4', 100, 'video/mp4'),
            'duration_seconds' => 18,
        ], ['Accept' => 'application/json'])->assertStatus(422);

        $this->post("/api/v1/technician/orders/{$orderA}/delivery-evidence", [
            'evidence_type' => 'UNBOXING_VIDEO',
            'file' => UploadedFile::fake()->create('ok-unbox.mp4', 100, 'video/mp4'),
            'duration_seconds' => 14,
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->postJson("/api/v1/technician/orders/{$orderA}/confirm-delivery", [
            'review' => 'Good condition and sealed well.',
        ])->assertOk();

        $invA->refresh();
        $this->assertTrue((bool) $invA->is_locked);
        $this->assertSame(1, Invoice::query()->where('order_id', $orderA)->count());

        // --- Scenario B: DELIVERY FIRST -> PAYMENT SECOND ---
        [, $orderB] = $makeShippedOrder('seq-b-001');
        Sanctum::actingAs($tech, ['technician:*']);
        $this->post("/api/v1/technician/orders/{$orderB}/delivery-evidence", [
            'evidence_type' => 'UNBOXING_VIDEO',
            'file' => UploadedFile::fake()->create('ok-unbox-b.mp4', 100, 'video/mp4'),
            'duration_seconds' => 10,
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->postJson("/api/v1/technician/orders/{$orderB}/confirm-delivery", [
            'review' => 'Received safely, pending payment.',
        ])->assertOk();

        $invB = Invoice::query()->where('order_id', $orderB)->firstOrFail();
        $this->assertFalse((bool) $invB->is_locked); // STILL NOT paid/locked yet!
        $this->assertSame('PENDING', $invB->payment_status);

        Sanctum::actingAs($admin, ['*']);
        $this->postJson("/api/v1/admin/orders/{$orderB}/confirm-payment")->assertOk();
        // Duplicate payment confirmation rejected & no duplicate invoice!
        $this->postJson("/api/v1/admin/orders/{$orderB}/confirm-payment")->assertStatus(422);
        $invB->refresh();
        $this->assertTrue((bool) $invB->is_locked);
        $this->assertSame('SUCCESS', $invB->payment_status);
        $this->assertSame(1, Invoice::query()->where('order_id', $orderB)->count());

        // --- Check "All" tab includes ALL requests + accurate counts ---
        Sanctum::actingAs($tech, ['technician:*']);
        $this->postJson('/api/v1/technician/parts-requests', [
            'brand' => 'Samsung',
            'client_request_key' => 'seq-pending-001',
            'items' => [['part_name' => 'Drain Pump', 'brand' => 'Samsung', 'required_quantity' => 1]],
        ])->assertCreated();

        Sanctum::actingAs($admin, ['*']);
        $allRes = $this->getJson('/api/v1/admin/parts-requests?queue=all')->assertOk();
        $this->assertSame(3, $allRes->json('data.counts.all'));
        $this->assertSame(1, $allRes->json('data.counts.pending'));
        $this->assertSame(2, $allRes->json('data.counts.closed'));
        $this->assertCount(3, $allRes->json('data.data'));

        // Check chat contains "You paid for this order successfully." and [[INVOICE:{id}]]
        Sanctum::actingAs($tech, ['technician:*']);
        $convId = $this->postJson('/api/v1/chat/direct')->assertOk()->json('data.id');
        $msgs = collect($this->getJson("/api/v1/chat/conversations/{$convId}/messages")->assertOk()->json('data.messages'));
        $this->assertTrue($msgs->contains(fn ($m) => str_contains((string) $m['body'], 'You paid for this order successfully.') && str_contains((string) $m['body'], "[[INVOICE:{$invA->id}]]")));
        $this->assertTrue($msgs->contains(fn ($m) => str_contains((string) $m['body'], 'You paid for this order successfully.') && str_contains((string) $m['body'], "[[INVOICE:{$invB->id}]]")));
    }

    public function test_completed_orders_kpi_requires_both_delivered_and_payment_success(): void
    {
        $admin = $this->makeAdmin();
        [$tech, $profile] = $this->makeVerifiedTechnician('15');

        $pr = PartsRequest::query()->create([
            'request_number' => 'PR-KPI-001',
            'technician_profile_id' => $profile->id,
            'vehicle_brand_name' => 'LG',
            'vehicle_model_name' => 'AC',
            'delivery_address' => '12 Anna Salai, Chennai',
            'contact_name' => $tech->name,
            'contact_mobile' => $tech->mobile,
            'status' => 'ACCEPTED',
        ]);

        $mkOrder = function (string $no, string $status, string $payStatus) use ($pr, $profile): void {
            $q = Quotation::query()->create([
                'quotation_number' => "QT-{$no}",
                'parts_request_id' => $pr->id,
                'technician_profile_id' => $profile->id,
                'subtotal' => 100,
                'gst_total' => 0,
                'grand_total' => 100,
                'status' => 'ACCEPTED',
                'created_by' => 1,
            ]);
            Order::query()->create([
                'order_number' => "ORD-{$no}",
                'quotation_id' => $q->id,
                'parts_request_id' => $pr->id,
                'technician_profile_id' => $profile->id,
                'subtotal' => 100,
                'gst_total' => 0,
                'grand_total' => 100,
                'delivery_address' => '12 Anna Salai, Chennai',
                'contact_name' => 'Tech',
                'contact_mobile' => '9000000000',
                'status' => $status,
                'payment_status' => $payStatus,
            ]);
        };

        $mkOrder('K1', 'DELIVERED', 'PENDING'); // NOT completed!
        $mkOrder('K2', 'SHIPPED', 'SUCCESS');   // NOT completed!
        $mkOrder('K3', 'DELIVERED', 'SUCCESS'); // COMPLETED!
        $mkOrder('K4', 'COMPLETED', 'SUCCESS'); // COMPLETED!
        $mkOrder('K5', 'CANCELLED', 'SUCCESS'); // NEVER completed!

        Sanctum::actingAs($tech, ['technician:*']);
        $this->getJson('/api/v1/technician/dashboard')
            ->assertOk()
            ->assertJsonPath('data.counts.delivered_orders', 1)
            ->assertJsonPath('data.counts.completed_orders', 2)
            ->assertJsonPath('data.counts.pending_payments', 1)
            ->assertJsonPath('data.counts.dispatched_orders', 1);

        Sanctum::actingAs($admin, ['*']);
        $this->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.kpis.delivered_orders', 1)
            ->assertJsonPath('data.kpis.completed_orders', 2);
    }

    public function test_voice_and_form_request_flexible_photo_upload_formats(): void
    {
        Storage::fake(PrivateMediaService::DISK);
        Mail::fake();

        $admin = $this->makeAdmin();
        [$tech] = $this->makeVerifiedTechnician('55');

        // Minimal genuine binary headers so finfo/mime detection recognizes real image formats
        $gifBytes = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');
        $webpBytes = base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=');

        Sanctum::actingAs($tech, ['technician:*']);

        // 1. Voice Request created once
        $vr = $this->postJson('/api/v1/technician/parts-requests', [
            'submission_mode' => 'VOICE_AI',
            'request_language' => 'ta',
            'category_name' => 'Air Conditioners',
            'voice_transcript' => 'LG AC compressor rendu venum',
            'items' => [[
                'category_name' => 'Air Conditioners',
                'part_name' => 'AC Compressor',
                'brand' => 'LG',
                'required_quantity' => 2,
                'is_manual_part' => true,
            ]],
        ])->assertCreated();
        $reqId = $vr->json('data.id');
        $itemId = $vr->json('data.items.0.id');

        // Upload JPG (reference_image), JPEG (omitted photo_type -> defaults to 'reference'), PNG, WEBP, GIF
        $upJpg = $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'photo_type' => 'reference_image',
            'file' => UploadedFile::fake()->image('part.jpg', 100, 100),
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->assertSame('reference_image', $upJpg->json('data.photos.0.photo_type'));

        $upJpeg = $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'file' => UploadedFile::fake()->image('part.jpeg', 100, 100),
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->assertSame('reference', $upJpeg->json('data.photos.1.photo_type'));

        $upPng = $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'photo_type' => 'damaged_part',
            'file' => UploadedFile::fake()->image('part.png', 100, 100),
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->assertSame('image/png', $upPng->json('data.photos.2.mime_type'));

        $upWebp = $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'file' => UploadedFile::fake()->createWithContent('part.webp', $webpBytes),
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->assertSame('image/webp', $upWebp->json('data.photos.3.mime_type'));

        $upGif = $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'file' => UploadedFile::fake()->createWithContent('part.gif', $gifBytes),
        ], ['Accept' => 'application/json'])->assertCreated();
        $this->assertSame('image/gif', $upGif->json('data.photos.4.mime_type'));

        // Legacy uppercase photo_type no longer causes 422 either
        $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'photo_type' => 'DAMAGED_PART_PHOTO',
            'file' => UploadedFile::fake()->image('legacy.png', 60, 60),
        ], ['Accept' => 'application/json'])->assertCreated();

        // Missing file -> 422 clear error
        $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['file']);

        // Invalid non-image file (.txt) -> 422 rejected safely
        $this->post("/api/v1/technician/parts-requests/{$reqId}/items/{$itemId}/photo", [
            'file' => UploadedFile::fake()->create('malicious.txt', 10, 'text/plain'),
        ], ['Accept' => 'application/json'])->assertStatus(422);

        // Attach voice recording to same request
        $voiceRes = $this->post("/api/v1/technician/parts-requests/{$reqId}/voice", [
            'file' => UploadedFile::fake()->create('voice.webm', 50, 'audio/webm'),
            'language' => 'ta',
            'duration_seconds' => 4,
            'transcript' => 'LG AC compressor rendu venum',
        ], ['Accept' => 'application/json'])->assertCreated();
        $voiceId = $voiceRes->json('data.id');

        // Form Request + Custom Part photo upload
        $fr = $this->postJson('/api/v1/technician/parts-requests', [
            'submission_mode' => 'FORM',
            'category_name' => 'Washing Machines',
            'items' => [[
                'category_name' => 'Washing Machines',
                'part_name' => 'Custom Drain Hose',
                'brand' => 'IFB',
                'required_quantity' => 1,
                'is_manual_part' => true,
            ]],
        ])->assertCreated();
        $this->post("/api/v1/technician/parts-requests/{$fr->json('data.id')}/items/{$fr->json('data.items.0.id')}/photo", [
            'photo_type' => 'reference_image',
            'file' => UploadedFile::fake()->image('custom.jpg', 80, 80),
        ], ['Accept' => 'application/json'])->assertCreated();

        // Super Admin can stream all uploaded images & original voice recording
        Sanctum::actingAs($admin, ['*']);
        $detail = $this->getJson("/api/v1/admin/parts-requests/{$reqId}")->assertOk();
        $photos = $detail->json('data.request.items.0.photos');
        $this->assertCount(6, $photos);
        foreach ($photos as $ph) {
            $this->get("/api/v1/parts-requests/{$reqId}/items/{$itemId}/photos/{$ph['id']}")->assertOk();
        }
        $this->get("/api/v1/parts-requests/{$reqId}/voice/{$voiceId}")->assertOk();
    }
}
