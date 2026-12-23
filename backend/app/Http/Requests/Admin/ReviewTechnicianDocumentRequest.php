<?php

namespace App\Http\Requests\Admin;

use App\Enums\DocumentReviewStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReviewTechnicianDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'review_status' => [
                'required',
                'string',
                Rule::in(array_map(fn (DocumentReviewStatus $s) => $s->value, DocumentReviewStatus::cases())),
            ],
            'review_notes' => ['nullable', 'string', 'max:1000', 'required_if:review_status,REJECTED,REUPLOAD_REQUIRED'],
        ];
    }

    public function messages(): array
    {
        return [
            'review_notes.required_if' => 'Provide clear review notes when rejecting or requesting a re-upload.',
        ];
    }
}
