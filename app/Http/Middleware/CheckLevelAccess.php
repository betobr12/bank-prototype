<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckLevelAccess
{
    /**
     * Handle an incoming request by verifying the authenticated user's level_access_id.
     *
     * @param Request $request
     * @param Closure $next
     * @param mixed ...$levels
     * @return mixed
     */
    public function handle(Request $request, Closure $next, ...$levels)
    {
        $user = auth()->user();

        if (!$user) {
            return response()->json(['error' => 'Não autenticado.'], 401);
        }

        $allowedLevels = array_map('intval', $levels);
        if (!in_array((int) ($user->level_access_id ?? 2), $allowedLevels, true)) {
            return response()->json([
                'error' => 'Acesso não autorizado para este nível de usuário.',
            ], 403);
        }

        return $next($request);
    }
}
