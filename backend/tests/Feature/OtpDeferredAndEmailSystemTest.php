<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Mail\PartsphereNotificationMail;
use App\Models\AppNotification;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Tests\TestCase;

class OtpDeferredAndEmailSystemTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config([
            'services.otp.enabled' => false,
            'services.otp.allow_bypass_in_production' => false,
            'mail.default' => 'array',
        ]);
    }

    private function makeAdmin(): array
    {
        $admin = User::query()->create([
            'name' => 'Mail Admin',
            'email' => 'mail-subisha2002.m@gmail.com',
            'mobile' => '+91 9000000010',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('StrongAdmin@123'),
        ]);

        return [$admin, $admin->createToken('test', ['admin:*'])->plainTextToken];
    }

    public function test_registration_config_and_registration_without_otp_keeps_mobile_deferred(): void
    {
        $this->makeAdmin();

        $this->getJson('/api/v1/auth/registration-config')
            ->assertOk()
            ->assertJsonPath('data.otp_required', false)
            ->assertJsonPath('data.registration_allowed', true)
            ->assertJsonPath('data.mobile_verification_mode', 'DEFERRED');

        // OTP send endpoint refuses fake OTP generation when deferred
        $this->postJson('/api/v1/otp/send', ['mobile' => '9876501234'])
            ->assertStatus(409);

        // Mobile format validation still enforced
        $this->withServerVariables(['REMOTE_ADDR' => '10.8.1.1'])
            ->postJson('/api/v1/auth/register-technician', [
            'name' => 'Bad Mobile',
            'mobile' => '12345',
            'email' => 'bad@example.com',
            'password' => 'Workshop@123',
            'password_confirmation' => 'Workshop@123',
            'workshop_name' => 'Test Workshop',
            'workshop_address' => '12 Main Street',
            'city' => 'Pune',
            'district' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'years_of_experience' => 4,
        ])->assertStatus(422)->assertJsonValidationErrors(['mobile']);

        // Valid registration without OTP succeeds, keeps mobile_verified_at NULL and status DEFERRED/PENDING
        $res = $this->withServerVariables(['REMOTE_ADDR' => '10.8.1.2'])
            ->postJson('/api/v1/auth/register-technician', [
            'name' => 'Deferred Tech',
            'mobile' => '9876501234',
            'email' => 'deferred@example.com',
            'password' => 'Workshop@123',
            'password_confirmation' => 'Workshop@123',
            'workshop_name' => 'Deferred Motors',
            'workshop_address' => '12 Main Street',
            'city' => 'Pune',
            'district' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'years_of_experience' => 4,
        ])->assertStatus(201)
            ->assertJsonPath('data.mobile_verification_status', 'DEFERRED')
            ->assertJsonPath('data.user.technician_profile.verification_status', 'PENDING');

        $tech = User::query()->where('email', 'deferred@example.com')->firstOrFail();
        $this->assertNull($tech->mobile_verified_at);
        $this->assertSame('DEFERRED', $tech->mobile_verification_status);

        // Unverified technician still blocked from parts requests (403)
        $this->withHeaders(['Authorization' => 'Bearer '.$res->json('data.token')])
            ->getJson('/api/v1/technician/parts-requests/access-check')
            ->assertStatus(403);

        // No registration emails sent until Step 4 final submission!
        Mail::assertNothingSent();
    }

    public function test_production_blocks_unconfigured_otp_bypass(): void
    {
        $this->app->detectEnvironment(fn () => 'production');
        config([
            'services.otp.enabled' => false,
            'services.otp.allow_bypass_in_production' => false,
        ]);

        $this->getJson('/api/v1/auth/registration-config')
            ->assertOk()
            ->assertJsonPath('data.registration_allowed', false)
            ->assertJsonPath('data.mobile_verification_mode', 'BLOCKED_CONFIG_REQUIRED');

        $this->withServerVariables(['REMOTE_ADDR' => '10.8.1.3'])
            ->postJson('/api/v1/auth/register-technician', [
            'name' => 'Prod Blocked',
            'mobile' => '9876509999',
            'email' => 'prod-block@example.com',
            'password' => 'Workshop@123',
            'password_confirmation' => 'Workshop@123',
            'workshop_name' => 'Blocked Garage',
            'workshop_address' => '12 Main Street',
            'city' => 'Pune',
            'district' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'years_of_experience' => 4,
        ])->assertStatus(503);
    }

    public function test_email_failure_does_not_break_notification_or_transaction(): void
    {
        [$admin] = $this->makeAdmin();

        Mail::shouldReceive('to')->andThrow(new RuntimeException('SMTP connection refused password=supersecret'));

        $note = NotificationService::notifyUser(
            userId: $admin->id,
            eventType: 'QUOTATION_RECEIVED',
            title: 'Quotation Ready',
            message: 'Quotation QT-20261223-TEST issued.',
            severity: 'success',
        );

        $this->assertSame('FAILED', $note->fresh()->email_delivery_status);
        $this->assertStringNotContainsString('supersecret', (string) $note->fresh()->email_error);
        $this->assertDatabaseHas('notifications', ['id' => $note->id, 'event_type' => 'QUOTATION_RECEIVED']);

        // Non-email event in strict matrix must be SKIPPED
        $skipped = NotificationService::notifyUser(
            userId: $admin->id,
            eventType: 'ORDER_CONFIRMED',
            title: 'Order Confirmed',
            message: 'Order ORD-20261223-TEST confirmed.',
            severity: 'success',
        );
        $this->assertSame('SKIPPED', $skipped->fresh()->email_delivery_status);
    }

    public function test_admin_mail_status_and_test_email_endpoints_hide_secrets_and_enforce_rbac(): void
    {
        [$admin, $adminToken] = $this->makeAdmin();

        $tech = User::query()->create([
            'name' => 'Tech Mail Check',
            'email' => 'tech-mail@example.com',
            'mobile' => '9000000011',
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'password' => Hash::make('StrongTech@123'),
        ]);
        $techToken = $tech->createToken('test', ['technician:*'])->plainTextToken;

        // Technician forbidden from mail status & test endpoints
        $this->withHeaders(['Authorization' => "Bearer {$techToken}"])
            ->getJson('/api/v1/admin/mail/status')->assertStatus(403);
        $this->withHeaders(['Authorization' => "Bearer {$techToken}"])
            ->postJson('/api/v1/admin/mail/test', ['recipient_email' => 'x@example.com'])->assertStatus(403);

        config(['mail.mailers.smtp.password' => 'UltraSecretSmtpPass!']);

        // Admin mail status never leaks SMTP password
        $this->app['auth']->forgetGuards();
        $statusRes = $this->withHeaders(['Authorization' => "Bearer {$adminToken}"])
            ->getJson('/api/v1/admin/mail/status')
            ->assertOk();
        $this->assertStringNotContainsString('UltraSecretSmtpPass!', $statusRes->getContent());
        $this->assertArrayNotHasKey('password', $statusRes->json('data'));

        // Admin can send test email
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => "Bearer {$adminToken}"])
            ->postJson('/api/v1/admin/mail/test', ['recipient_email' => 'qa@example.com'])
            ->assertOk();

        Mail::assertSent(PartsphereNotificationMail::class, fn ($m) => $m->hasTo('qa@example.com'));

        // subisha2002.m@gmail.com must be explicitly rejected as a recipient
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => "Bearer {$adminToken}"])
            ->postJson('/api/v1/admin/mail/test', ['recipient_email' => 'subisha2002.m@gmail.com'])
            ->assertStatus(422);

        // Verify duplicate prevention within 30 seconds
        NotificationService::notifyUser($admin->id, 'PAYMENT_SUBMITTED', 'Dup Title', 'Dup Message');
        NotificationService::notifyUser($admin->id, 'PAYMENT_SUBMITTED', 'Dup Title', 'Dup Message');
        $this->assertSame(1, AppNotification::query()->where('event_type', 'PAYMENT_SUBMITTED')->count());
    }

    public function test_super_admin_notifications_use_central_config_email_only(): void
    {
        Mail::fake();
        $this->makeAdmin();

        // Create a second active Super Admin to prove only ONE email goes to central config email
        User::query()->create([
            'name' => 'Second Admin',
            'email' => 'second-login@example.com',
            'mobile' => '9000000098',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('StrongAdmin@123'),
        ]);

        config(['partsphere.super_admin_email' => 'client-central@example.com']);

        NotificationService::notifySuperAdmins(
            eventType: 'PARTS_REQUEST_SUBMITTED',
            title: 'Central Routing Test',
            message: 'Request PR-20261226-CNTRL submitted.',
            severity: 'warning',
            actionUrl: '/admin/parts-requests',
        );

        // Email goes ONLY to config('partsphere.super_admin_email') and only once
        Mail::assertSent(PartsphereNotificationMail::class, 1);
        Mail::assertSent(PartsphereNotificationMail::class, fn ($m) => $m->hasTo('client-central@example.com'));
        Mail::assertNotSent(PartsphereNotificationMail::class, fn ($m) => $m->hasTo('second-login@example.com'));
    }
}
