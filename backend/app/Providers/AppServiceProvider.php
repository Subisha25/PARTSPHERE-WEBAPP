<?php

namespace App\Providers;

use App\Models\AuditLog;
use App\Models\Setting;
use App\Models\TechnicianDocument;
use App\Models\TechnicianProfile;
use App\Policies\AuditLogPolicy;
use App\Policies\SettingPolicy;
use App\Policies\TechnicianPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(TechnicianProfile::class, TechnicianPolicy::class);
        Gate::policy(TechnicianDocument::class, TechnicianPolicy::class);
        Gate::policy(Setting::class, SettingPolicy::class);
        Gate::policy(AuditLog::class, AuditLogPolicy::class);
    }
}
