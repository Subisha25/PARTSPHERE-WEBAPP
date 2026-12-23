<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorDocument extends Model
{
    protected $fillable = [
        'vendor_id', 'document_type', 'disk', 'file_path', 'original_name',
        'mime_type', 'file_size', 'capture_source', 'notes', 'uploaded_by',
    ];

    protected $hidden = ['file_path', 'disk'];

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
