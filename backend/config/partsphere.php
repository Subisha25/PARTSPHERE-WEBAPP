<?php

return [
    'frontend_url' => rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/'),
    'super_admin_email' => env('SUPER_ADMIN_EMAIL'),
    'mail_queue_enabled' => filter_var(env('MAIL_QUEUE_ENABLED', false), FILTER_VALIDATE_BOOL),
    'max_video_upload_mb' => (int) env('PARTSPHERE_MAX_VIDEO_MB', 1024),
];
