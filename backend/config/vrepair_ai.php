<?php

return [
    /*
    |--------------------------------------------------------------------------
    | VRepair AI Provider Configuration
    |--------------------------------------------------------------------------
    | Supports: 'openai' | 'gemini' | 'none'
    | Never hardcode API keys here. Configure them in backend/.env only.
    */
    'provider' => env('AI_PROVIDER', 'none'),
    'api_key' => env('AI_API_KEY'),
    'base_url' => env('AI_BASE_URL'),
    'model' => env('AI_MODEL', 'gpt-4o-mini'),
    'stt_model' => env('AI_STT_MODEL', 'whisper-1'),
    'timeout_seconds' => (int) env('AI_TIMEOUT_SECONDS', 30),
    'max_audio_upload_mb' => (int) env('AI_MAX_AUDIO_UPLOAD_MB', 25),
    'terms_version' => env('VREPAIR_TERMS_VERSION', 'v1.0'),
];
