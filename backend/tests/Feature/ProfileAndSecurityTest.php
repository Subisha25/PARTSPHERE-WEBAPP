<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileAndSecurityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('private');
    }

    private function asToken(string $token): self
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders(['Authorization' => "Bearer {$token}"]);
    }

    public function test_profile_update_requires_reauth_for_email_or_mobile_change(): void
    {
        $admin = User::query()->create([
            'name' => 'Admin One',
            'email' => 'admin1@partsphere.in',
            'mobile' => '+91 9999999901',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'must_change_password' => true,
            'password' => Hash::make('OldStrongPass@123'),
        ]);

        $token = $admin->createToken('web-1', ['admin:*'])->plainTextToken;

        // Name-only update works without current_password
        $this->asToken($token)->putJson('/api/v1/profile', [
            'name' => 'Admin Updated',
            'email' => 'admin1@partsphere.in',
            'mobile' => '+91 9999999901',
        ])->assertOk()->assertJsonPath('data.name', 'Admin Updated');

        // Email change without current_password fails (422)
        $this->asToken($token)->putJson('/api/v1/profile', [
            'name' => 'Admin Updated',
            'email' => 'newadmin@partsphere.in',
            'mobile' => '+91 9999999901',
        ])->assertStatus(422);

        // Email change WITH valid current_password succeeds
        $this->asToken($token)->putJson('/api/v1/profile', [
            'name' => 'Admin Updated',
            'email' => 'newadmin@partsphere.in',
            'mobile' => '+91 9999999901',
            'current_password' => 'OldStrongPass@123',
        ])->assertOk()->assertJsonPath('data.email', 'newadmin@partsphere.in');

        // Profile response must NEVER expose password hash
        $res = $this->asToken($token)->getJson('/api/v1/profile')->assertOk();
        $this->assertArrayNotHasKey('password', $res->json('data'));
        $this->assertArrayNotHasKey('profile_photo_path', $res->json('data'));
    }

    public function test_profile_photo_upload_stream_delete_and_security_validation(): void
    {
        $admin = User::query()->create([
            'name' => 'Photo Admin',
            'email' => 'photo@partsphere.in',
            'mobile' => '+91 9999999902',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('StrongPass@123'),
        ]);
        $token = $admin->createToken('web', ['admin:*'])->plainTextToken;

        // Executable rejected
        $bad = UploadedFile::fake()->create('evil.php', 10, 'text/x-php');
        $this->asToken($token)->post('/api/v1/profile/photo', ['photo' => $bad])->assertStatus(422);

        // Valid image uploaded, streamed, and deleted
        $img = UploadedFile::fake()->image('avatar.jpg', 200, 200);
        $this->asToken($token)->post('/api/v1/profile/photo', ['photo' => $img])
            ->assertOk()->assertJsonPath('data.has_profile_photo', true);

        $this->asToken($token)->get('/api/v1/profile/photo')->assertOk();
        $this->asToken($token)->deleteJson('/api/v1/profile/photo')
            ->assertOk()->assertJsonPath('data.has_profile_photo', false);
    }

    public function test_change_password_revokes_other_sessions_and_clears_must_change_flag(): void
    {
        $admin = User::query()->create([
            'name' => 'Security Admin',
            'email' => 'sec@partsphere.in',
            'mobile' => '+91 9999999903',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'must_change_password' => true,
            'password' => Hash::make('TempPass@123'),
        ]);

        $tokenCurrent = $admin->createToken('current-device', ['admin:*'])->plainTextToken;
        $tokenOther = $admin->createToken('other-device', ['admin:*'])->plainTextToken;

        // Same password rejected
        $this->asToken($tokenCurrent)->postJson('/api/v1/profile/change-password', [
            'current_password' => 'TempPass@123',
            'new_password' => 'TempPass@123',
            'new_password_confirmation' => 'TempPass@123',
        ])->assertStatus(422);

        // Valid change clears must_change_password and revokes other session
        $this->asToken($tokenCurrent)->postJson('/api/v1/profile/change-password', [
            'current_password' => 'TempPass@123',
            'new_password' => 'NewBrandPass@456',
            'new_password_confirmation' => 'NewBrandPass@456',
        ])->assertOk()->assertJsonPath('data.must_change_password', false);

        // Current token still works; other token is now 401
        $this->asToken($tokenCurrent)->getJson('/api/v1/profile/security')
            ->assertOk()->assertJsonCount(1, 'data.sessions');

        $this->asToken($tokenOther)->getJson('/api/v1/profile')->assertStatus(401);

        // Audit log contains PASSWORD_CHANGED and never plaintext password
        $this->assertDatabaseHas('audit_logs', ['action' => 'PASSWORD_CHANGED']);
        $logRow = \App\Models\AuditLog::query()->where('action', 'PASSWORD_CHANGED')->first();
        $this->assertStringNotContainsString('NewBrandPass@456', json_encode($logRow->toArray()));
        $this->assertStringNotContainsString('TempPass@123', json_encode($logRow->toArray()));
    }

    public function test_artisan_admin_create_blocks_duplicate_super_admin(): void
    {
        User::query()->create([
            'name' => 'Existing Admin',
            'email' => 'exists@partsphere.in',
            'mobile' => '+91 9999999904',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('StrongPass@123'),
        ]);

        $this->artisan('admin:create')
            ->expectsOutput('A SUPER_ADMIN account already exists. Duplicate initial Super Admin creation is blocked.')
            ->assertExitCode(1);
    }
}
