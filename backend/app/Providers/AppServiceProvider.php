<?php

namespace App\Providers;

use App\Models\AuditLog;
use App\Models\Setting;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Policies\AuditLogPolicy;
use App\Policies\SettingPolicy;
use App\Policies\TechnicianPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Per-user generous limit for normal dashboard browsing; stricter per-route throttles stay on auth/OTP/mail.
        RateLimiter::for('api', function (Request $request) {
            if ($request->user()) {
                return Limit::perMinute(300)->by('user:'.$request->user()->id);
            }

            return Limit::perMinute(app()->environment('local') ? 240 : 120)->by('ip:'.$request->ip());
        });

        Gate::policy(TechnicianProfile::class, TechnicianPolicy::class);
        Gate::policy(TechnicianDocument::class, TechnicianPolicy::class);
        Gate::policy(Setting::class, SettingPolicy::class);
        Gate::policy(AuditLog::class, AuditLogPolicy::class);
    }
}
