<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Class SessionTimeout
 * 
 * Manages absolute and inactivity session timeouts to enhance security.
 */
class SessionTimeout
{
    /**
     * Handle an incoming request and check for session timeout.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!Auth::check()) {
            return $next($request);
        }

        $now = now();

        /*
        |--------------------------------------------------------------------------
        | Absolute Session Timeout (8 jam)
        |--------------------------------------------------------------------------
        */

        $absoluteTimeout = 480;

        if (!$request->session()->has('session_start_time')) {
            $request->session()->put('session_start_time', $now);
        }

        $startTime = $request->session()->get('session_start_time');
        $startTime = \Illuminate\Support\Carbon::parse($startTime);

        if ($now->diffInMinutes($startTime) > $absoluteTimeout) {

            Auth::logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()
                ->route('login')
                ->with('status', 'Session expired. Please login again.');
        }

        /*
        |--------------------------------------------------------------------------
        | Inactivity Timeout (30 menit)
        |--------------------------------------------------------------------------
        */

        $inactivityTimeout = 30;

        if ($request->session()->has('last_activity')) {

            $lastActivity = $request->session()->get('last_activity');
            $lastActivity = \Illuminate\Support\Carbon::parse($lastActivity);

            if ($now->diffInMinutes($lastActivity) > $inactivityTimeout) {

                Auth::logout();

                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()
                    ->route('login')
                    ->with('status', 'Session expired due to inactivity.');
            }
        }

        $request->session()->put('last_activity', $now);

        return $next($request);
    }
}
