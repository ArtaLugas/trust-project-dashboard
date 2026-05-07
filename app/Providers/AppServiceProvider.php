<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        if (config('app.env') === 'production') {
            URL::forceScheme('https');
        }

        // 1. Login Protection (Brute Force Prevention)
        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(5)->by($request->email . $request->ip())
                ->response(fn() => response()->json(['message' => 'Too many login attempts. Please try again in 1 minute.'], 429));
        });

        // 2. Forgot Password Protection
        RateLimiter::for('password-reset', function (Request $request) {
            return Limit::perHour(3)->by($request->email . $request->ip())
                ->response(fn() => response()->json(['message' => 'Password reset requests limited. Check your email or try later.'], 429));
        });

        // 3. API & Search Protection (Mencegah Scraping/Bot)
        RateLimiter::for('api', function (Request $request) {
            return $request->user()?->role === 'admin'
                ? Limit::none() // Admin tidak dibatasi
                : Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        // 4. Global Web Protection
        RateLimiter::for('global', function (Request $request) {
            return Limit::perMinute(1000)->by($request->ip());
        });
    }
}
