<?php

namespace App\Http\Requests\Technician;

use App\Enums\DocumentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UploadTechnicianDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isTechnician() ?? false;
    }

    public function rules(): array
    {
        $type = DocumentType::tryFrom((string) $this->input('document_type'));
        $allowedMimes = ($type && ! $type->allowsPdf())
            ? 'mimes:jpg,jpeg,png,webp'
            : 'mimes:jpg,jpeg,png,webp,pdf';

        $allowedMimeTypes = ($type && ! $type->allowsPdf())
            ? 'mimetypes:image/jpeg,image/png,image/webp'
            : 'mimetypes:image/jpeg,image/png,image/webp,application/pdf';

        return [
            'document_type' => ['required', 'string', Rule::in(DocumentType::requiredValues())],
            'file' => ['required', 'file', 'max:5120', $allowedMimes, $allowedMimeTypes],
            'capture_source' => ['nullable', 'string', 'in:UPLOAD,CAMERA'],
            'camera_label' => ['nullable', 'string', 'max:150'],
            'facing_mode' => ['nullable', 'string', 'in:user,environment,unknown'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.max' => 'Document file size must not exceed 5 MB.',
            'file.mimes' => 'Invalid file format. Only JPG, PNG, WEBP images (and PDF for ID/Address/Visiting Card) are permitted.',
            'file.mimetypes' => 'Invalid file content type detected.',
        ];
    }
}
