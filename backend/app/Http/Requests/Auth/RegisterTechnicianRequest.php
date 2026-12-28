<?php

namespace App\Http\Requests\Auth;

use App\Services\SmsOtpService;
use Illuminate\Foundation\Http\FormRequest;

class RegisterTechnicianRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $mobile = preg_replace('/\D+/', '', (string) $this->input('mobile', '')) ?? '';
        if (strlen($mobile) === 12 && str_starts_with($mobile, '91')) {
            $mobile = substr($mobile, 2);
        }

        $this->merge([
            'mobile' => $mobile,
            'email' => strtolower(trim((string) $this->input('email', ''))),
            'pincode' => trim((string) $this->input('pincode', '')),
            'gstin' => $this->input('gstin') ? strtoupper(trim((string) $this->input('gstin'))) : null,
        ]);
    }

    public function rules(): array
    {
        $policy = app(SmsOtpService::class)->getRegistrationPolicy();
        $otpRequired = $policy['registration_allowed'] && $policy['otp_required'];

        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'mobile' => ['required', 'string', 'regex:/^[6-9]\d{9}$/', 'unique:users,mobile'],
            'otp_verification_token' => $otpRequired
                ? ['required', 'string', 'min:32', 'max:128']
                : ['nullable', 'string', 'max:128'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'workshop_name' => ['required', 'string', 'min:2', 'max:180'],
            'workshop_address' => ['required', 'string', 'min:5', 'max:1000'],
            'city' => ['required', 'string', 'min:2', 'max:100'],
            'district' => ['required', 'string', 'min:2', 'max:100'],
            'state' => ['required', 'string', 'min:2', 'max:100'],
            'pincode' => ['required', 'string', 'regex:/^[1-9]\d{5}$/'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'selected_address' => ['nullable', 'string', 'max:1000'],
            'years_of_experience' => ['required', 'integer', 'min:0', 'max:70'],
            'business_details' => ['nullable', 'string', 'max:2000'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'terms_accepted' => ['accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
            'mobile.unique' => 'An account with this mobile number is already registered.',
            'email.unique' => 'An account with this email address is already registered.',
            'pincode.regex' => 'Enter a valid 6-digit pincode.',
            'gstin.regex' => 'Enter a valid 15-character GSTIN format.',
            'terms_accepted.accepted' => 'தொடர VRepair Terms & Conditions மற்றும் Privacy Policy-ஐ ஏற்க வேண்டும். (Please accept Terms & Conditions and Privacy Policy.)',
        ];
    }
}
