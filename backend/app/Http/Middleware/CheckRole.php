<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = $request->user();
        if ($user->status === 'fired') {
            $user->tokens()->delete(); 
            return response()->json([
                'message' => 'Your contract has been terminated. Access denied.'
            ], 403);
        }
        if ($user && in_array($user->role->name, $roles)) {
            return $next($request);
        }
        return response()->json([
            'message' => 'Unauthorized. This action is reserved for: ' . implode(' or ', $roles)
        ], 403);
    }
}
