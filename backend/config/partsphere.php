<?php

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),
    'max_video_upload_mb' => (int) env('PARTSPHERE_MAX_VIDEO_MB', 1024),
];
