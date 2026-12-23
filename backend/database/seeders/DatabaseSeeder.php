<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seeds ONLY the required initial Super Admin account, system settings, and reference data.
     * Intentionally does NOT seed fake business orders, fake vendors, or any vendor login account.
     */
    public function run(): void
    {
        $this->seedSuperAdmin();
        $this->seedSettings();
        $this->seedReferenceData();
    }

    private function seedSuperAdmin(): void
    {
        // Preserve any existing SUPER_ADMIN account in the database — everyday credentials live in MySQL, never .env.
        if (User::query()->where('role', UserRole::SUPER_ADMIN->value)->exists()) {
            return;
        }

        $email = env('SEED_ADMIN_EMAIL') ?: 'admin@partsphere.local';
        $password = env('SEED_ADMIN_PASSWORD');

        if (! $password || trim($password) === '') {
            if (app()->isProduction()) {
                throw new \RuntimeException('SEED_ADMIN_PASSWORD must be set before seeding in production. Prefer php artisan admin:create.');
            }
            $password = 'ChangeMe@12345';
        }

        User::query()->create([
            'name' => env('SEED_ADMIN_NAME') ?: 'PARTSPHERE Super Admin',
            'mobile' => env('SEED_ADMIN_MOBILE') ?: '9999999999',
            'email' => strtolower($email),
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'email_verified_at' => now(),
            'mobile_verified_at' => now(),
            'must_change_password' => true,
            'password' => Hash::make($password),
        ]);
    }

    private function seedSettings(): void
    {
        $defaults = [
            ['key' => 'company_name', 'group' => 'company', 'value' => 'PARTSPHERE', 'type' => 'string', 'label' => 'Company Name', 'description' => 'Displayed on quotations, proforma invoices, and final tax invoices.', 'is_public' => true],
            ['key' => 'company_tagline', 'group' => 'company', 'value' => 'Verified Parts. Trusted Supply.', 'type' => 'string', 'label' => 'Company Tagline', 'description' => 'Brand tagline used across documents.', 'is_public' => true],
            ['key' => 'company_gstin', 'group' => 'company', 'value' => '', 'type' => 'string', 'label' => 'Company GSTIN', 'description' => '15-character Goods and Services Tax Identification Number.', 'is_public' => false],
            ['key' => 'company_address', 'group' => 'company', 'value' => '', 'type' => 'string', 'label' => 'Registered Office Address', 'description' => 'Legal billing address shown on invoices.', 'is_public' => false],
            ['key' => 'default_gst_rate', 'group' => 'tax_invoicing', 'value' => '18', 'type' => 'decimal', 'label' => 'Default GST Rate (%)', 'description' => 'Fallback GST percentage for spare parts.', 'is_public' => false],
            ['key' => 'proforma_invoice_prefix', 'group' => 'tax_invoicing', 'value' => 'PS-PI-', 'type' => 'string', 'label' => 'Proforma Invoice Prefix', 'description' => 'Unique prefix for pre-payment proforma invoices.', 'is_public' => false],
            ['key' => 'final_invoice_prefix', 'group' => 'tax_invoicing', 'value' => 'PS-INV-', 'type' => 'string', 'label' => 'Final Invoice Prefix', 'description' => 'Unique prefix for post-payment final tax invoices.', 'is_public' => false],
            ['key' => 'quotation_validity_days', 'group' => 'operations', 'value' => '7', 'type' => 'integer', 'label' => 'Quotation Validity (Days)', 'description' => 'Default number of days a quotation remains valid.', 'is_public' => false],
            ['key' => 'payment_upi_enabled', 'group' => 'offline_payments', 'value' => 'true', 'type' => 'boolean', 'label' => 'Allow UPI Offline Payments', 'description' => 'Requires manual Super Admin verification against actual bank/UPI statement.', 'is_public' => true],
            ['key' => 'payment_bank_transfer_enabled', 'group' => 'offline_payments', 'value' => 'true', 'type' => 'boolean', 'label' => 'Allow Bank Transfer (NEFT/RTGS/IMPS)', 'description' => 'Requires manual Super Admin transaction verification.', 'is_public' => true],
            ['key' => 'payment_cash_enabled', 'group' => 'offline_payments', 'value' => 'false', 'type' => 'boolean', 'label' => 'Allow Cash Payments', 'description' => 'Optional offline payment method controlled strictly by Super Admin.', 'is_public' => true],
        ];

        foreach ($defaults as $item) {
            Setting::query()->updateOrCreate(['key' => $item['key']], $item);
        }
    }

    private function seedReferenceData(): void
    {
        $categories = [
            ['name' => 'Engine & Timing', 'default_hsn_code' => '8409', 'default_gst_rate' => 28.00],
            ['name' => 'Braking System', 'default_hsn_code' => '870830', 'default_gst_rate' => 28.00],
            ['name' => 'Suspension & Steering', 'default_hsn_code' => '870880', 'default_gst_rate' => 28.00],
            ['name' => 'Transmission & Clutch', 'default_hsn_code' => '870893', 'default_gst_rate' => 28.00],
            ['name' => 'Electrical & Sensors', 'default_hsn_code' => '8511', 'default_gst_rate' => 18.00],
            ['name' => 'Filters & Fluids', 'default_hsn_code' => '842123', 'default_gst_rate' => 18.00],
            ['name' => 'Cooling & HVAC', 'default_hsn_code' => '870891', 'default_gst_rate' => 28.00],
            ['name' => 'Body & Lighting', 'default_hsn_code' => '851220', 'default_gst_rate' => 28.00],
        ];

        foreach ($categories as $cat) {
            DB::table('part_categories')->updateOrInsert(
                ['slug' => Str::slug($cat['name'])],
                [
                    'name' => $cat['name'],
                    'default_hsn_code' => $cat['default_hsn_code'],
                    'default_gst_rate' => $cat['default_gst_rate'],
                    'is_active' => true,
                    'updated_at' => now(),
                    'created_at' => now(),
                ],
            );
        }

        $brands = [
            ['name' => 'Maruti Suzuki', 'country' => 'India / Japan'],
            ['name' => 'Hyundai', 'country' => 'South Korea'],
            ['name' => 'Tata Motors', 'country' => 'India'],
            ['name' => 'Mahindra', 'country' => 'India'],
            ['name' => 'Toyota', 'country' => 'Japan'],
            ['name' => 'Honda', 'country' => 'Japan'],
            ['name' => 'Volkswagen', 'country' => 'Germany'],
            ['name' => 'Skoda', 'country' => 'Czech Republic'],
            ['name' => 'Kia', 'country' => 'South Korea'],
            ['name' => 'Renault', 'country' => 'France'],
        ];

        foreach ($brands as $brand) {
            DB::table('vehicle_brands')->updateOrInsert(
                ['slug' => Str::slug($brand['name'])],
                [
                    'name' => $brand['name'],
                    'country' => $brand['country'],
                    'is_active' => true,
                    'updated_at' => now(),
                    'created_at' => now(),
                ],
            );
        }
    }
}
