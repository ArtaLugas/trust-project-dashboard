<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Implementasikan logika permission di sini
    }

    public function rules(): array
    {
        return [
            'task_title' => 'required|string|max:255|min:3',
            'description' => 'nullable|string|max:5000',
            'comment' => 'required|string|max:1000',
            'project_name' => 'required|string|exists:projects,name', // Validasi relasi

            // Validasi Metadata Lampiran (Nested)
            'attachment_metadata' => 'nullable|array',
            'attachment_metadata.filename' => 'required_with:attachment_metadata|string|max:255',
            'attachment_metadata.size' => 'required_with:attachment_metadata|integer|min:1',
            'attachment_metadata.mime_type' => 'required_with:attachment_metadata|string|in:image/jpeg,image/png,application/pdf',
        ];
    }

    public function prepareForValidation()
    {
        // Contoh sanitasi khusus sebelum validasi berjalan
        $this->merge([
            'task_title' => ucfirst($this->task_title),
        ]);
    }
}
