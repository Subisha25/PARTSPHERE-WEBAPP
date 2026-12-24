<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Conversation;
use App\Models\TechnicianProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ChatSystemTest extends TestCase
{
    use RefreshDatabase;

    private function makeAdmin(): User
    {
        return User::factory()->create([
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'mobile' => '9999999900',
        ]);
    }

    private function makeTechnician(string $suffix, VerificationStatus $status = VerificationStatus::VERIFIED, bool $active = true): User
    {
        $user = User::factory()->create([
            'name' => "Tech {$suffix}",
            'email' => "tech.{$suffix}@example.test",
            'mobile' => '9800000'.str_pad($suffix, 3, '0', STR_PAD_LEFT),
            'role' => UserRole::TECHNICIAN,
            'is_active' => $active,
        ]);

        TechnicianProfile::query()->create([
            'user_id' => $user->id,
            'workshop_name' => "Workshop {$suffix}",
            'workshop_address' => '10 Main St',
            'city' => 'Chennai',
            'district' => 'Chennai',
            'state' => 'Tamil Nadu',
            'pincode' => '600001',
            'years_of_experience' => 4,
            'verification_status' => $status,
        ]);

        return $user;
    }

    public function test_unauthenticated_users_cannot_access_chat(): void
    {
        $this->getJson('/api/v1/chat/conversations')->assertStatus(401);
        $this->getJson('/api/v1/chat/group')->assertStatus(401);
        $this->getJson('/api/v1/chat/unread-summary')->assertStatus(401);
    }

    public function test_direct_chat_is_strictly_isolated_between_technicians(): void
    {
        Storage::fake('private');
        $admin = $this->makeAdmin();
        $techA = $this->makeTechnician('101');
        $techB = $this->makeTechnician('102');

        // Admin starts direct chat with Tech A and sends private message + image attachment
        Sanctum::actingAs($admin);
        $convAId = $this->postJson('/api/v1/chat/direct', ['technician_user_id' => $techA->id])
            ->assertOk()
            ->json('data.id');

        $convBId = $this->postJson('/api/v1/chat/direct', ['technician_user_id' => $techB->id])
            ->assertOk()
            ->json('data.id');

        $this->assertNotEquals($convAId, $convBId);

        $msgRes = $this->post('/api/v1/chat/conversations/'.$convAId.'/messages', [
            'body' => 'Private pricing for Tech A only',
            'attachments' => [UploadedFile::fake()->image('quote-a.png', 100, 100)],
        ], ['Accept' => 'application/json'])->assertCreated();

        $attachmentId = $msgRes->json('data.attachments.0.id');
        $this->assertNotNull($attachmentId);

        // Tech A can read message, see unread count = 1, download attachment, and mark read
        Sanctum::actingAs($techA);
        $this->getJson('/api/v1/chat/unread-summary')
            ->assertOk()
            ->assertJsonPath('data.direct_unread', 1);

        $this->getJson("/api/v1/chat/conversations/{$convAId}/messages")
            ->assertOk()
            ->assertJsonFragment(['body' => 'Private pricing for Tech A only']);

        $this->get("/api/v1/chat/attachments/{$attachmentId}")->assertOk();

        $this->postJson("/api/v1/chat/conversations/{$convAId}/read")
            ->assertOk()
            ->assertJsonPath('data.direct_unread', 0);

        // Tech B MUST BE BLOCKED from Tech A's private messages and attachment!
        Sanctum::actingAs($techB);
        $this->getJson("/api/v1/chat/conversations/{$convAId}/messages")->assertStatus(403);
        $this->postJson("/api/v1/chat/conversations/{$convAId}/messages", ['body' => 'Intrude'])->assertStatus(403);
        $this->get("/api/v1/chat/attachments/{$attachmentId}")->assertStatus(403);
    }

    public function test_group_chat_allows_approved_members_supports_pin_and_blocks_removed_or_pending_techs(): void
    {
        $admin = $this->makeAdmin();
        $techA = $this->makeTechnician('201', VerificationStatus::VERIFIED);
        $techB = $this->makeTechnician('202', VerificationStatus::VERIFIED);
        $pending = $this->makeTechnician('203', VerificationStatus::PENDING);

        // Pending technician blocked from All Technicians group
        Sanctum::actingAs($pending);
        $this->getJson('/api/v1/chat/group')->assertStatus(403);

        // Admin opens group, sends & pins announcement
        Sanctum::actingAs($admin);
        $groupId = $this->getJson('/api/v1/chat/group')->assertOk()->json('data.id');
        $announcementId = $this->postJson("/api/v1/chat/conversations/{$groupId}/messages", [
            'body' => 'Warehouse closed Sunday.',
        ])->assertCreated()->json('data.id');

        $this->postJson("/api/v1/chat/messages/{$announcementId}/pin")
            ->assertOk()
            ->assertJsonPath('data.is_pinned', true);

        // Also send a private DM to Tech A and assert it does NOT leak into Group Chat!
        $dmId = $this->postJson('/api/v1/chat/direct', ['technician_user_id' => $techA->id])->json('data.id');
        $this->postJson("/api/v1/chat/conversations/{$dmId}/messages", ['body' => 'SECRET_DM_DO_NOT_LEAK'])->assertCreated();

        // Tech B reads group, sees pinned announcement, does NOT see SECRET_DM_DO_NOT_LEAK, and replies
        Sanctum::actingAs($techB);
        $groupMsgs = $this->getJson("/api/v1/chat/conversations/{$groupId}/messages")
            ->assertOk()
            ->assertJsonFragment(['body' => 'Warehouse closed Sunday.']);
        $this->assertStringNotContainsString('SECRET_DM_DO_NOT_LEAK', $groupMsgs->getContent());

        $this->postJson("/api/v1/chat/conversations/{$groupId}/messages", [
            'body' => 'Noted, thanks!',
            'reply_to_id' => $announcementId,
        ])->assertCreated()->assertJsonPath('data.reply_to.id', $announcementId);

        // Admin removes Tech B from group -> Tech B loses access immediately
        Sanctum::actingAs($admin);
        $this->postJson('/api/v1/chat/group/members', [
            'user_id' => $techB->id,
            'action' => 'REMOVE',
        ])->assertOk();

        Sanctum::actingAs($techB);
        $this->getJson("/api/v1/chat/conversations/{$groupId}/messages")->assertStatus(403);
        $this->postJson("/api/v1/chat/conversations/{$groupId}/messages", ['body' => 'Should fail'])->assertStatus(403);
    }

    public function test_executable_attachment_is_rejected_and_status_reports_polling_honestly(): void
    {
        $admin = $this->makeAdmin();
        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/chat/status')
            ->assertOk()
            ->assertJsonPath('data.mode', 'polling')
            ->assertJsonPath('data.websocket_configured', false);

        $groupId = $this->getJson('/api/v1/chat/group')->assertOk()->json('data.id');
        $this->post('/api/v1/chat/conversations/'.$groupId.'/messages', [
            'attachments' => [UploadedFile::fake()->create('evil.php', 10, 'application/x-php')],
        ], ['Accept' => 'application/json'])->assertStatus(422);

        $this->assertDatabaseHas('conversations', ['id' => $groupId, 'slug' => 'all-technicians']);
        $this->assertInstanceOf(Conversation::class, Conversation::find($groupId));
    }
}
