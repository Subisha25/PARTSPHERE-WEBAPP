<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use App\Services\AuditLogger;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class VendorRegistrationController extends Controller
{
    /**
     * Simplified Public Supplier Registration.
     * Collects ONLY: Supplier Name, Email Address, Mobile Number.
     * IMPORTANT: Does NOT create any login account or password for the supplier!
     */
    public function register(Request $request): JsonResponse
    {
        $mobileDigits = preg_replace('/\D+/', '', (string) $request->input('mobile', '')) ?? '';
        if (strlen($mobileDigits) === 12 && str_starts_with($mobileDigits, '91')) {
            $mobileDigits = substr($mobileDigits, 2);
        }
        $request->merge([
            'mobile' => $mobileDigits,
            'email' => strtolower(trim((string) $request->input('email', ''))),
        ]);

        $v = $request->validate([
            'full_name' => ['required', 'string', 'min:2', 'max:150'],
            'email' => ['required', 'email', 'max:255'],
            'mobile' => ['required', 'string', 'regex:/^[6-9]\d{9}$/'],
        ], [
            'full_name.required' => 'Supplier Name is required.',
            'email.required' => 'Email Address is required.',
            'email.email' => 'Enter a valid email address.',
            'mobile.required' => 'Mobile Number is required.',
            'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
        ]);

        // Prevent duplicate supplier registration by mobile or email
        $dupMobile = Vendor::query()->where('mobile', $v['mobile'])->exists();
        if ($dupMobile) {
            return response()->json([
                'success' => false,
                'message' => 'A supplier registration with this mobile number already exists.',
                'errors' => ['mobile' => ['This mobile number is already registered as a supplier.']],
            ], 422);
        }

        $dupEmail = Vendor::query()->whereRaw('LOWER(email) = ?', [$v['email']])->exists();
        if ($dupEmail) {
            return response()->json([
                'success' => false,
                'message' => 'A supplier registration with this email address already exists.',
                'errors' => ['email' => ['This email address is already registered as a supplier.']],
            ], 422);
        }

        $vendor = DB::transaction(function () use ($v, $request) {
            $code = 'SUP-'.now()->format('Y').'-'.strtoupper(Str::random(5));

            $vendor = Vendor::query()->create([
                'vendor_code' => $code,
                'shop_name' => trim($v['full_name']),
                'full_name' => trim($v['full_name']),
                'mobile' => $v['mobile'],
                'email' => $v['email'],
                'address' => 'Pending verification',
                'city' => 'Pending',
                'state' => 'Pending',
                'status' => 'PENDING',
                'application_source' => 'SELF_REGISTRATION',
            ]);

            AuditLogger::log(
                'SUPPLIER_APPLICATION_SUBMITTED',
                'suppliers',
                "Supplier application {$code} ({$vendor->full_name}) submitted publicly. No login account created.",
                null,
                Vendor::class,
                $vendor->id,
                null,
                $request,
            );

            NotificationService::notifySuperAdmins(
                'SUPPLIER_APPLICATION_SUBMITTED',
                'New Supplier Registration',
                "Supplier: {$vendor->full_name} ({$vendor->mobile}) submitted application {$code}.",
                'warning',
                "/admin/supplier-verifications?tab=PENDING&highlight={$vendor->id}",
            );

            return $vendor;
        });

        NotificationService::sendBrandedEmailSafely(
            toEmail: $vendor->email,
            recipientName: $vendor->full_name,
            eventTitle: 'Supplier Registration Received',
            eventMessage: "Thank you for registering with PARTSPHERE. Your supplier application ({$vendor->vendor_code}) has been submitted for Super Admin verification. Note: Suppliers do not receive login credentials.",
            eventType: 'SUPPLIER_APPLICATION_SUBMITTED',
            severity: 'info',
            details: [
                'Supplier Reference' => $vendor->vendor_code,
                'Status' => 'Pending Verification',
            ],
        );

        return response()->json([
            'success' => true,
            'message' => 'Your supplier application has been submitted for verification. Our team will review your details shortly. No supplier login account is created.',
            'data' => [
                'id' => $vendor->id,
                'vendor_code' => $vendor->vendor_code,
                'full_name' => $vendor->full_name,
                'status' => $vendor->status,
            ],
        ], 201);
    }
}
