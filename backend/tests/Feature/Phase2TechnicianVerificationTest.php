<?php

namespace Tests\Feature;

use App\Enums\DocumentType;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Mail\PartsphereNotificationMail;
use App\Models\OtpVerification;
use App\Models\TechnicianProfile;
use App\Models\User;
use App\Services\SmsOtpService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Phase2TechnicianVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('private');
        RateLimiter::clear('throttle');
        config([
            'services.otp.enabled' => true,
            'services.otp.driver' => 'local_test',
            'services.otp.allow_local_test' => true,
            'services.otp.expiry_minutes' => 5,
            'services.otp.max_attempts' => 3,
            'services.otp.resend_cooldown_seconds' => 60,
        ]);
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

    private function makeSuperAdmin(): User
    {
        return User::query()->create([
            'name' => 'Test Super Admin',
            'email' => 'admin-p2@partsphere.local',
            'mobile' => '9000000001',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('AdminPass@123'),
        ]);
    }

    private function issueVerifiedOtpToken(string $mobile): string
    {
        $plainOtp = '482913';
        OtpVerification::query()->create([
            'mobile' => $mobile,
            'purpose' => SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION,
            'otp_hash' => Hash::make($plainOtp),
            'expires_at' => now()->addMinutes(5),
            'attempts' => 0,
            'max_attempts' => 3,
            'resend_available_at' => now()->addSeconds(60),
            'provider' => 'local_test',
            'delivery_status' => 'DEV_LOCAL_ONLY',
        ]);

        $response = $this->asGuest()
            ->withServerVariables(['REMOTE_ADDR' => '10.1.'.random_int(1, 250).'.'.random_int(1, 250)])
            ->postJson('/api/v1/otp/verify', [
                'mobile' => $mobile,
                'otp' => $plainOtp,
            ])->assertOk();

        return (string) $response->json('data.otp_verification_token');
    }

    private function registerTechnicianWithOtp(string $mobile = '9876543210', string $email = 'workshop@example.com'): array
    {
        $token = $this->issueVerifiedOtpToken($mobile);

        $res = $this->withServerVariables(['REMOTE_ADDR' => '10.0.'.random_int(1, 250).'.'.random_int(1, 250)])
            ->postJson('/api/v1/auth/register-technician', [
            'name' => 'Ramesh Kumar',
            'mobile' => $mobile,
            'otp_verification_token' => $token,
            'email' => $email,
            'workshop_name' => 'Kumar Auto Garage',
            'workshop_address' => '45 MG Road Industrial Area',
            'city' => 'Pune',
            'district' => 'Pune',
            'state' => 'Maharashtra',
            'pincode' => '411001',
            'years_of_experience' => 8,
            'business_details' => 'Multi-brand passenger cars',
            'gstin' => '27ABCDE1234F1Z5',
        ])->assertStatus(201);

        return [
            'token' => (string) $res->json('data.token'),
            'user_id' => (int) $res->json('data.user.id'),
            'profile_id' => (int) $res->json('data.user.technician_profile.id'),
        ];
    }

    private function uploadAllFiveDocuments(string $techToken): void
    {
        $headers = ['Authorization' => "Bearer {$techToken}"];

        foreach (DocumentType::requiredCases() as $type) {
            $file = UploadedFile::fake()->image(strtolower($type->value).'.jpg', 400, 400);
            $this->withHeaders($headers)
                ->post('/api/v1/technician/documents', [
                    'document_type' => $type->value,
                    'file' => $file,
                    'capture_source' => $type === DocumentType::LIVE_SELFIE ? 'CAMERA' : 'UPLOAD',
                ])
                ->assertStatus(201);
        }
    }

    public function test_otp_send_hashes_code_never_exposes_plaintext_and_enforces_cooldown(): void
    {
        $response = $this->postJson('/api/v1/otp/send', [
            'mobile' => '9811122233',
        ])->assertOk()
            ->assertJsonPath('success', true);

        $this->assertArrayNotHasKey('otp', $response->json('data') ?? []);
        $this->assertDatabaseHas('otp_verifications', [
            'mobile' => '9811122233',
            'delivery_status' => 'DEV_LOCAL_ONLY',
        ]);

        // Cooldown prevents immediate resend
        $this->postJson('/api/v1/otp/send', [
            'mobile' => '9811122233',
        ])->assertStatus(429);
    }

    public function test_otp_rejects_expired_and_invalid_codes_and_enforces_max_attempts(): void
    {
        // Expired OTP
        OtpVerification::query()->create([
            'mobile' => '9811100001',
            'purpose' => SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION,
            'otp_hash' => Hash::make('123456'),
            'expires_at' => now()->subMinute(),
            'attempts' => 0,
            'max_attempts' => 3,
            'resend_available_at' => now(),
            'provider' => 'local_test',
            'delivery_status' => 'DEV_LOCAL_ONLY',
        ]);

        $this->postJson('/api/v1/otp/verify', [
            'mobile' => '9811100001',
            'otp' => '123456',
        ])->assertStatus(422);

        // Max attempts enforcement
        OtpVerification::query()->create([
            'mobile' => '9811100002',
            'purpose' => SmsOtpService::PURPOSE_TECHNICIAN_REGISTRATION,
            'otp_hash' => Hash::make('654321'),
            'expires_at' => now()->addMinutes(5),
            'attempts' => 0,
            'max_attempts' => 3,
            'resend_available_at' => now(),
            'provider' => 'local_test',
            'delivery_status' => 'DEV_LOCAL_ONLY',
        ]);

        $this->postJson('/api/v1/otp/verify', ['mobile' => '9811100002', 'otp' => '000000'])->assertStatus(422);
        $this->postJson('/api/v1/otp/verify', ['mobile' => '9811100002', 'otp' => '000000'])->assertStatus(422);
        $this->postJson('/api/v1/otp/verify', ['mobile' => '9811100002', 'otp' => '000000'])->assertStatus(429);

        // Even the real code is blocked after max attempts reached
        $this->postJson('/api/v1/otp/verify', ['mobile' => '9811100002', 'otp' => '654321'])->assertStatus(429);
    }

    public function test_otp_disabled_driver_returns_503_honestly(): void
    {
        config(['services.otp.driver' => 'disabled']);

        $this->postJson('/api/v1/otp/send', [
            'mobile' => '9811199999',
        ])->assertStatus(503)
            ->assertJsonPath('success', false);
    }

    public function test_technician_registration_and_duplicate_mobile_email_prevention(): void
    {
        $first = $this->registerTechnicianWithOtp('9876543210', 'dup@example.com');
        $this->assertDatabaseHas('technician_profiles', [
            'id' => $first['profile_id'],
            'verification_status' => 'PENDING',
        ]);
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'TECHNICIAN_REGISTERED',
        ]);

        // Duplicate mobile blocked at OTP send (test from distinct IP so rate limit doesn't mask 422)
        $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.21'])
            ->postJson('/api/v1/otp/send', [
                'mobile' => '9876543210',
            ])->assertStatus(422);

        // Duplicate email blocked at registration
        $newMobileToken = $this->issueVerifiedOtpToken('9876543211');
        $this->withServerVariables(['REMOTE_ADDR' => '10.2.0.55'])
            ->postJson('/api/v1/auth/register-technician', [
            'name' => 'Another Tech',
            'mobile' => '9876543211',
            'otp_verification_token' => $newMobileToken,
            'email' => 'dup@example.com',
            'password' => 'SecurePass@123',
            'password_confirmation' => 'SecurePass@123',
            'workshop_name' => 'Second Garage',
            'workshop_address' => '12 Station Road',
            'city' => 'Mumbai',
            'district' => 'Mumbai',
            'state' => 'Maharashtra',
            'pincode' => '400001',
            'years_of_experience' => 3,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_document_upload_validation_and_private_access_control(): void
    {
        $tech1 = $this->registerTechnicianWithOtp('9876543210', 'tech1@example.com');
        $tech2 = $this->registerTechnicianWithOtp('9876543211', 'tech2@example.com');

        // Executable file rejected
        $phpFile = UploadedFile::fake()->create('shell.php', 10, 'text/x-php');
        $this->withHeaders(['Authorization' => "Bearer {$tech1['token']}"])
            ->post('/api/v1/technician/documents', [
                'document_type' => DocumentType::IDENTITY_PROOF->value,
                'file' => $phpFile,
            ])->assertStatus(422);

        // PDF rejected for LIVE_SELFIE
        $pdfSelfie = UploadedFile::fake()->create('selfie.pdf', 100, 'application/pdf');
        $this->withHeaders(['Authorization' => "Bearer {$tech1['token']}"])
            ->post('/api/v1/technician/documents', [
                'document_type' => DocumentType::LIVE_SELFIE->value,
                'file' => $pdfSelfie,
            ])->assertStatus(422);

        // Oversized file (>5MB) rejected
        $hugeImage = UploadedFile::fake()->create('big.jpg', 6000, 'image/jpeg');
        $this->withHeaders(['Authorization' => "Bearer {$tech1['token']}"])
            ->post('/api/v1/technician/documents', [
                'document_type' => DocumentType::WORKSHOP_FRONT->value,
                'file' => $hugeImage,
            ])->assertStatus(422);

        // Valid upload stored on private disk
        $validImg = UploadedFile::fake()->image('id.jpg', 300, 300);
        $uploadRes = $this->withHeaders(['Authorization' => "Bearer {$tech1['token']}"])
            ->post('/api/v1/technician/documents', [
                'document_type' => DocumentType::IDENTITY_PROOF->value,
                'file' => $validImg,
            ])->assertStatus(201);

        $docId = (int) $uploadRes->json('data.id');

        // Cross-technician access strictly forbidden (403)
        $this->asToken($tech2['token'])
            ->get("/api/v1/technician/documents/{$docId}/file")
            ->assertStatus(403);

        // Unauthenticated access strictly blocked (401)
        $this->asGuest()
            ->getJson("/api/v1/technician/documents/{$docId}/file")
            ->assertStatus(401);

        // Owner can download own document
        $this->asToken($tech1['token'])
            ->get("/api/v1/technician/documents/{$docId}/file")
            ->assertOk();
    }

    public function test_full_admin_verification_lifecycle_and_parts_request_gate(): void
    {
        $admin = $this->makeSuperAdmin();
        $adminToken = $admin->createToken('test', ['admin:*'])->plainTextToken;
        $adminHeaders = ['Authorization' => "Bearer {$adminToken}"];

        $tech = $this->registerTechnicianWithOtp('9822334455', 'lifecycle@example.com');
        $techHeaders = ['Authorization' => "Bearer {$tech['token']}"];

        // Technician blocked from admin endpoints (403)
        $this->asToken($tech['token'])->getJson('/api/v1/admin/technicians')->assertStatus(403);

        // Unverified technician blocked from parts-request access gate (403)
        $this->asToken($tech['token'])->getJson('/api/v1/technician/parts-requests/access-check')->assertStatus(403);

        // Cannot submit before all 5 documents are uploaded
        $this->asToken($tech['token'])->postJson('/api/v1/technician/verification/submit')->assertStatus(422);

        $this->uploadAllFiveDocuments($tech['token']);

        // Submit moves initial completed registration to PENDING
        $this->asToken($tech['token'])
            ->postJson('/api/v1/technician/verification/submit')
            ->assertOk()
            ->assertJsonPath('data.verification_status', 'PENDING');

        // Still blocked while PENDING
        $this->asToken($tech['token'])->getJson('/api/v1/technician/parts-requests/access-check')->assertStatus(403);

        // Admin views pending queue & details
        $this->asToken($adminToken)
            ->getJson('/api/v1/admin/technicians/pending')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);

        $detail = $this->asToken($adminToken)
            ->getJson("/api/v1/admin/technicians/{$tech['profile_id']}")
            ->assertOk();
        $docId = (int) $detail->json('data.checklist.0.document.id');

        // Admin streams private document
        $this->asToken($adminToken)
            ->get("/api/v1/admin/technicians/{$tech['profile_id']}/documents/{$docId}/file")
            ->assertOk();

        // Admin requests more info (mandatory reason enforced)
        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech['profile_id']}/status", [
                'status' => VerificationStatus::MORE_INFO_REQUIRED->value,
            ])->assertStatus(422);

        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech['profile_id']}/status", [
                'status' => VerificationStatus::MORE_INFO_REQUIRED->value,
                'reason' => 'Please upload a clearer workshop signboard photo.',
            ])->assertOk();

        // Technician resubmits
        $this->asToken($tech['token'])
            ->postJson('/api/v1/technician/verification/submit')
            ->assertOk()
            ->assertJsonPath('data.verification_status', 'UNDER_REVIEW');

        // Admin approves individual document & approves technician
        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech['profile_id']}/documents/{$docId}/review", [
                'review_status' => 'APPROVED',
                'review_notes' => 'Clear and matches workshop.',
            ])->assertOk();

        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech['profile_id']}/status", [
                'status' => VerificationStatus::VERIFIED->value,
            ])->assertOk();

        // Now VERIFIED technician IS allowed through the parts request backend gate!
        $this->asToken($tech['token'])
            ->getJson('/api/v1/technician/parts-requests/access-check')
            ->assertOk()
            ->assertJsonPath('data.can_request_parts', true);

        // Admin suspends technician (reason required) -> gate immediately blocks again!
        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech['profile_id']}/status", [
                'status' => VerificationStatus::SUSPENDED->value,
            ])->assertStatus(422);

        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech['profile_id']}/status", [
                'status' => VerificationStatus::SUSPENDED->value,
                'reason' => 'Routine compliance audit hold.',
            ])->assertOk();

        $this->asToken($tech['token'])
            ->getJson('/api/v1/technician/parts-requests/access-check')
            ->assertStatus(403);

        // Rejection path test on a fresh technician
        $tech2 = $this->registerTechnicianWithOtp('9822334466', 'reject@example.com');
        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech2['profile_id']}/status", [
                'status' => VerificationStatus::REJECTED->value,
            ])->assertStatus(422);

        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$tech2['profile_id']}/status", [
                'status' => VerificationStatus::REJECTED->value,
                'reason' => 'Workshop address could not be verified.',
            ])->assertOk();

        $this->assertSame(VerificationStatus::REJECTED, TechnicianProfile::find($tech2['profile_id'])->verification_status);
        $this->assertDatabaseHas('audit_logs', ['action' => 'TECHNICIAN_APPROVED']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'TECHNICIAN_SUSPENDED']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'TECHNICIAN_REJECTED']);
        $this->assertDatabaseHas('audit_logs', ['action' => 'TECHNICIAN_MORE_INFO_REQUESTED']);
    }

    public function test_passwordless_registration_approval_emailed_password_change_and_rejection_flow(): void
    {
        Mail::fake();
        config(['services.otp.enabled' => false]);
        config(['partsphere.super_admin_email' => 'central-admin@example.com']);

        $admin = $this->makeSuperAdmin();
        $adminToken = $admin->createToken('admin-flow', ['admin:*'])->plainTextToken;

        // 1. Register WITHOUT password or password_confirmation
        $regRes = $this->postJson('/api/v1/auth/register-technician', [
            'name' => 'Ravi Mechanic',
            'mobile' => '9876501234',
            'email' => 'ravi-nopw@example.com',
            'workshop_name' => 'Ravi Motors',
            'workshop_address' => '45 Station Road',
            'city' => 'Madurai',
            'district' => 'Madurai',
            'state' => 'Tamil Nadu',
            'pincode' => '625001',
            'years_of_experience' => 7,
        ])->assertStatus(201);

        $techToken = (string) $regRes->json('data.token');
        $profileId = (int) $regRes->json('data.user.technician_profile.id');
        $techUserId = (int) $regRes->json('data.user.id');

        // Confirm password is NOT exposed in API response
        $this->assertArrayNotHasKey('password', $regRes->json('data.user'));

        // 2. NO registration emails sent at Step 2 before final submission!
        Mail::assertNothingSent();

        // Incomplete draft technician must NOT appear in Super Admin technician list yet
        $this->asToken($adminToken)->getJson('/api/v1/admin/technicians')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // 3. Technician CANNOT log in while PENDING
        $this->postJson('/api/v1/auth/login', [
            'email' => 'ravi-nopw@example.com',
            'password' => 'Anything@123',
        ])->assertStatus(401);

        // Upload 4 required documents and submit (Step 4)
        $this->app['auth']->forgetGuards();
        $this->uploadAllFiveDocuments($techToken);
        $this->asToken($techToken)->postJson('/api/v1/technician/verification/submit')
            ->assertOk()
            ->assertJsonPath('data.verification_status', 'PENDING');

        // Exactly ONE email to Super Admin and ONE to Technician after final submission
        Mail::assertSent(PartsphereNotificationMail::class, 2);
        Mail::assertSent(PartsphereNotificationMail::class, fn ($m) => $m->hasTo('central-admin@example.com'));
        Mail::assertSent(PartsphereNotificationMail::class, function ($mail) {
            return $mail->hasTo('ravi-nopw@example.com')
                && ! isset($mail->details['Generated Password'])
                && str_contains($mail->eventMessage, 'waiting for Super Admin approval');
        });

        // 4. Super Admin approves technician -> auto-generates password, syncs docs to APPROVED, must_change_password = false
        Mail::fake();
        $approveRes = $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$profileId}/status", [
                'status' => VerificationStatus::VERIFIED->value,
            ])->assertOk();

        // Never expose password in API response
        $this->assertStringNotContainsString('Generated Password', $approveRes->getContent());

        // All uploaded documents synchronized to APPROVED
        $this->assertSame(0, \App\Models\TechnicianDocument::where('technician_profile_id', $profileId)->where('review_status', 'PENDING')->count());

        // 5 & 6. Capture generated password from the email sent ONLY to Technician (NOT Super Admin!)
        $capturedTempPassword = null;
        Mail::assertSent(PartsphereNotificationMail::class, function ($mail) use (&$capturedTempPassword) {
            if ($mail->hasTo('ravi-nopw@example.com') && isset($mail->details['Generated Password'])) {
                $capturedTempPassword = $mail->details['Generated Password'];

                return ! empty($mail->details['Login URL'])
                    && ($mail->details['Login Email'] ?? null) === 'ravi-nopw@example.com';
            }

            return false;
        });
        Mail::assertNotSent(PartsphereNotificationMail::class, fn ($m) => $m->hasTo('central-admin@example.com'));
        $this->assertNotNull($capturedTempPassword);
        $this->assertGreaterThanOrEqual(12, strlen($capturedTempPassword));

        $user = User::findOrFail($techUserId);
        $this->assertFalse((bool) $user->must_change_password);
        $this->assertNotSame($capturedTempPassword, $user->password);
        $this->assertTrue(Hash::check($capturedTempPassword, $user->password));

        // Duplicate retry blocked when approval email already succeeded (409)
        $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$profileId}/resend-credentials")
            ->assertStatus(409);

        // 7. Log in using emailed generated password (no forced password change!)
        $loginRes = $this->postJson('/api/v1/auth/login', [
            'email' => 'ravi-nopw@example.com',
            'password' => $capturedTempPassword,
        ])->assertOk();
        $sessionToken = (string) $loginRes->json('data.token');
        $this->assertFalse((bool) $loginRes->json('data.user.must_change_password'));

        // 8. Change password successfully
        $this->asToken($sessionToken)->postJson('/api/v1/profile/change-password', [
            'current_password' => $capturedTempPassword,
            'new_password' => 'BrandNewPass@2026',
            'new_password_confirmation' => 'BrandNewPass@2026',
        ])->assertOk();

        // 9. Verify old temp password NO LONGER works (401) and new password works (200)
        $this->postJson('/api/v1/auth/login', [
            'email' => 'ravi-nopw@example.com',
            'password' => $capturedTempPassword,
        ])->assertStatus(401);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'ravi-nopw@example.com',
            'password' => 'BrandNewPass@2026',
        ])->assertOk()->assertJsonPath('data.user.must_change_password', false);

        // 10. Rejection sends NO password and keeps account unable to log in
        Mail::fake();
        $rejReg = $this->postJson('/api/v1/auth/register-technician', [
            'name' => 'Rejected Tech',
            'mobile' => '9876509999',
            'email' => 'rej-nopw@example.com',
            'workshop_name' => 'Reject Motors',
            'workshop_address' => '99 Test Road',
            'city' => 'Salem',
            'district' => 'Salem',
            'state' => 'Tamil Nadu',
            'pincode' => '636001',
            'years_of_experience' => 2,
        ])->assertStatus(201);
        $rejProfileId = (int) $rejReg->json('data.user.technician_profile.id');

        Mail::fake();
        $this->asToken($adminToken)->postJson("/api/v1/admin/technicians/{$rejProfileId}/status", [
            'status' => VerificationStatus::REJECTED->value,
            'reason' => 'Documents did not match workshop.',
        ])->assertOk();

        Mail::assertSent(PartsphereNotificationMail::class, function ($mail) {
            return $mail->hasTo('rej-nopw@example.com')
                && ! isset($mail->details['Temporary Password'])
                && str_contains($mail->eventMessage, 'Documents did not match workshop.');
        });
        $this->assertFalse((bool) User::where('email', 'rej-nopw@example.com')->first()->is_active);
    }

    public function test_failed_approval_email_reports_failure_and_allows_safe_retry(): void
    {
        config(['services.otp.enabled' => false]);
        $admin = $this->makeSuperAdmin();
        $adminToken = $admin->createToken('admin-retry', ['admin:*'])->plainTextToken;

        $reg = $this->postJson('/api/v1/auth/register-technician', [
            'name' => 'Retry Tech',
            'mobile' => '9876504444',
            'email' => 'retry-tech@example.com',
            'workshop_name' => 'Retry Workshop',
            'workshop_address' => '12 Main St',
            'city' => 'Erode',
            'district' => 'Erode',
            'state' => 'Tamil Nadu',
            'pincode' => '638001',
            'years_of_experience' => 3,
        ])->assertStatus(201);
        $techToken = (string) $reg->json('data.token');
        $profileId = (int) $reg->json('data.user.technician_profile.id');
        $this->uploadAllFiveDocuments($techToken);
        $this->asToken($techToken)->postJson('/api/v1/technician/verification/submit')->assertOk();

        // Simulate SMTP failure during approval
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('SMTP connection timed out'));

        $approveRes = $this->asToken($adminToken)
            ->postJson("/api/v1/admin/technicians/{$profileId}/status", [
                'status' => VerificationStatus::VERIFIED->value,
            ])->assertOk()
            ->assertJsonPath('data.email_status', 'FAILED')
            ->assertJsonPath('data.can_retry_credentials', true);

        $this->assertStringContainsString('FAILED', (string) $approveRes->json('message'));

        // Detail endpoint surfaces retry state cleanly
        $this->asToken($adminToken)
            ->getJson("/api/v1/admin/technicians/{$profileId}")
            ->assertOk()
            ->assertJsonPath('data.approval_email_status', 'FAILED')
            ->assertJsonPath('data.can_retry_credentials', true);
    }
}
