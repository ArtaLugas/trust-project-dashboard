<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Class SecurityHeaders
 * 
 * Enforces security headers like HSTS, CSP, and X-Frame-Options to protect the application.
 */
class SecurityHeaders
{
    /**
     * Handle an incoming request and add security headers to the response.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // HSTS - Force HTTPS (Only in Production AND Secure connections)
        if ($request->isSecure() && config('app.env') === 'production' && !config('app.debug')) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        }

        // Content Security Policy
        $scriptSrc = "'self' 'unsafe-inline' 'unsafe-eval'";
        $connectSrc = "'self'";
        $imgSrc = "'self' data: https:";

        // Izinkan Vite dev server jika tidak di production atau jika DEBUG aktif
        if (config('app.env') !== 'production' || config('app.debug')) {
            $viteUrls = "http://localhost:5173 http://127.0.0.1:5173 http://[::1]:5173 ws://localhost:5173 ws://127.0.0.1:5173 ws://[::1]:5173";
            $scriptSrc .= " " . $viteUrls;
            $connectSrc .= " " . $viteUrls;
            $imgSrc .= " http://localhost:5173 http://127.0.0.1:5173 http://[::1]:5173";
        }

        $csp = "default-src 'self'; " .
            "script-src $scriptSrc; " .
            "script-src-elem $scriptSrc; " .
            "style-src 'self' 'unsafe-inline' https://fonts.bunny.net; " .
            "img-src $imgSrc; " .
            "font-src 'self' https://fonts.bunny.net; " .
            "connect-src $connectSrc; " .
            "frame-ancestors 'none'; " .
            "object-src 'none';";

        $response->headers->set('Content-Security-Policy', $csp);
        $response->headers->set('X-Security-Version', '2.1');

        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        return $response;
    }
}
