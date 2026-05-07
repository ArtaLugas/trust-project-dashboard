<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Class SanitizeInput
 * 
 * Automatically trims whitespace and strips HTML tags from all incoming request data.
 */
class SanitizeInput
{
    /**
     * Handle an incoming request and sanitize input data.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        $input = $request->all();

        array_walk_recursive($input, function (&$item, $key) {
            // Do NOT sanitize passwords or fields that require special characters
            if (is_string($item) && !in_array($key, ['password', 'password_confirmation', 'current_password'])) {
                // 1. Trim whitespace
                $item = trim($item);

                // 2. Anti-XSS: Strip tags for general input.
                $item = strip_tags($item);
            }
        });

        $request->merge($input);

        return $next($request);
    }
}
