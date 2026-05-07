<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

/**
 * Class AuditLogController
 * 
 * Provides a view for administrative users to monitor system activity logs.
 * 
 * @package App\Http\Controllers
 */
class AuditLogController extends Controller implements HasMiddleware
{
    /**
     * Define the middleware for the controller.
     * 
     * @return array
     */
    public static function middleware(): array
    {
        return [
            new Middleware(function ($request, $next) {
                if (!Auth::check() || Auth::user()->role !== 'admin') {
                    abort(403, 'Unauthorized access.');
                }
                return $next($request);
            }),
        ];
    }

    /**
     * Display a paginated listing of audit logs.
     * 
     * @return \Inertia\Response
     */
    public function index()
    {

        $logs = AuditLog::with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->paginate(50) // Showing 50 logs per page for better audit experience
            ->through(fn($log) => [
                'id' => $log->id,
                'userName' => $log->user?->name ?? 'System/Guest',
                'event' => $log->event,
                'target' => $log->auditable_type ? class_basename($log->auditable_type) : '-',
                'oldValues' => $log->old_values,
                'newValues' => $log->new_values,
                'ipAddress' => $log->ip_address,
                'userAgent' => $this->parseUserAgent($log->user_agent),
                'createdAt' => $log->created_at->diffForHumans(),
                'fullDate' => $log->created_at->format('Y-m-d H:i:s'),
            ]);

        return Inertia::render('AuditLogs', [
            'logs' => $logs,
        ]);
    }

    private function parseUserAgent(string $ua): string
    {
        if (str_contains($ua, 'MSIE') || str_contains($ua, 'Trident')) return 'Internet Explorer';
        if (str_contains($ua, 'Firefox')) return 'Firefox';
        if (str_contains($ua, 'Chrome')) return 'Chrome';
        if (str_contains($ua, 'Safari')) return 'Safari';
        if (str_contains($ua, 'Opera') || str_contains($ua, 'OPR')) return 'Opera';
        return 'Unknown Browser';
    }
}
