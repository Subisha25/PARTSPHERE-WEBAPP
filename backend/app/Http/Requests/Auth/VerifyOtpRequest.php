<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class VerifyOtpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'mobile' => ['required', 'string', 'regex:/^(\+?91[\s-]?)?[6-9]\d{9}$/'],
            'otp' => ['required', 'string', 'digits:6'],
            'purpose' => ['nullable', 'string', 'in:TECHNICIAN_REGISTRATION'],
        ];
    }

    public function messages(): array
    {
        return [
            'mobile.regex' => 'Enter a valid 10-digit Indian mobile number.',
            'otp.digits' => 'OTP must be a 6-digit numeric code.',
        ];
    }
}
