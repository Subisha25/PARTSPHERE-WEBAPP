<?php

namespace App\Http\Requests\Admin;

use App\Enums\VerificationStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTechnicianStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'status' => [
                'required',
                'string',
                Rule::in(array_map(fn (VerificationStatus $s) => $s->value, VerificationStatus::cases())),
            ],
            'reason' => ['nullable', 'string', 'max:1500', 'required_if:status,REJECTED,MORE_INFO_REQUIRED,SUSPENDED'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'reason.required_if' => 'A reason or instruction is mandatory when rejecting, requesting more information, or suspending a technician.',
        ];
    }
}
