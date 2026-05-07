<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Class AuditLogMiddleware
 * 
 * Logs security-relevant events like permission denials.
 */
class AuditLogMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // 1. Log Permission Denied (403)
        if ($response->getStatusCode() === 403) {
            AuditLog::create([
                'user_id' => Auth::id(),
                'event' => 'permission_denied',
                'auditable_type' => 'Route',
                'auditable_id' => null,
                'old_values' => ['url' => $request->fullUrl()],
                'new_values' => null,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        }

        // 2. Log Critical Admin Actions (DELETE/PATCH on specific routes)
        if (in_array($request->method(), ['DELETE', 'PATCH', 'PUT']) && Auth::check()) {
            // Kita bisa memfilter rute mana saja yang ingin dicatat secara otomatis di sini
            // Namun lebih disarankan menggunakan Model Observers untuk data yang lebih presisi.
        }

        return $response;
    }
}
