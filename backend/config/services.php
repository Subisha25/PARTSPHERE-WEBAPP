<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'otp' => [
        'enabled' => filter_var(env('OTP_VERIFICATION_ENABLED', false), FILTER_VALIDATE_BOOL),
        'allow_bypass_in_production' => filter_var(env('OTP_ALLOW_BYPASS_IN_PRODUCTION', false), FILTER_VALIDATE_BOOL),
        'driver' => env('OTP_SMS_DRIVER', 'disabled'), // http | local_test | disabled
        'allow_local_test' => filter_var(env('OTP_ALLOW_LOCAL_TEST', false), FILTER_VALIDATE_BOOL),
        'expiry_minutes' => (int) env('OTP_EXPIRY_MINUTES', 5),
        'max_attempts' => (int) env('OTP_MAX_ATTEMPTS', 5),
        'resend_cooldown_seconds' => (int) env('OTP_RESEND_COOLDOWN_SECONDS', 60),
        'endpoint' => env('OTP_SMS_ENDPOINT'),
        'api_key' => env('OTP_SMS_API_KEY'),
        'sender_id' => env('OTP_SMS_SENDER_ID', 'PRTSPH'),
    ],

    'partsphere' => [
        'frontend_url' => rtrim((string) env('FRONTEND_URL', 'http://localhost:5173'), '/'),
        'mail_queue_enabled' => filter_var(env('MAIL_QUEUE_ENABLED', false), FILTER_VALIDATE_BOOL),
    ],

];
