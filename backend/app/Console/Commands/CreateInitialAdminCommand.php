<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateInitialAdminCommand extends Command
{
    protected $signature = 'admin:create {--must-change : Require password change on first login}';

    protected $description = 'Securely create the initial SUPER_ADMIN account in the database (one-time setup).';

    public function handle(): int
    {
        if (User::query()->where('role', UserRole::SUPER_ADMIN->value)->exists()) {
            $this->error('A SUPER_ADMIN account already exists. Duplicate initial Super Admin creation is blocked.');

            return self::FAILURE;
        }

        $name = trim((string) $this->ask('Full Name'));
        $email = strtolower(trim((string) $this->ask('Email Address')));
        $mobile = trim((string) $this->ask('Mobile Number (e.g. +91 9999999999)'));
        $password = (string) $this->secret('Password (hidden input)');
        $passwordConfirm = (string) $this->secret('Confirm Password (hidden input)');

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'mobile' => $mobile,
            'password' => $password,
            'password_confirmation' => $passwordConfirm,
        ], [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'mobile' => ['required', 'string', 'min:10', 'max:20', 'unique:users,mobile'],
            'password' => ['required', 'string', 'confirmed', Password::min(10)->mixedCase()->numbers()->symbols()],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $admin = User::query()->create([
            'name' => $name,
            'email' => $email,
            'mobile' => $mobile,
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'email_verified_at' => now(),
            'mobile_verified_at' => now(),
            'must_change_password' => (bool) $this->option('must-change'),
            'password' => Hash::make($password),
        ]);

        AuditLogger::log(
            action: 'ADMIN_CREATED_CLI',
            module: 'auth',
            description: "Initial SUPER_ADMIN account created via Artisan CLI for {$admin->email}.",
            actor: $admin,
            entityType: User::class,
            entityId: $admin->id,
        );

        $this->info("Initial SUPER_ADMIN account created successfully (ID: {$admin->id}, Email: {$admin->email}).");

        return self::SUCCESS;
    }
}
