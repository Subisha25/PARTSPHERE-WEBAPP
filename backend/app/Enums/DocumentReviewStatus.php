<?php

namespace App\Enums;

enum DocumentReviewStatus: string
{
    case PENDING = 'PENDING';
    case APPROVED = 'APPROVED';
    case REJECTED = 'REJECTED';
    case REUPLOAD_REQUIRED = 'REUPLOAD_REQUIRED';
}
