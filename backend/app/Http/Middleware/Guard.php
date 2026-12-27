<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class Guard
{
    public function handle(Request $r, Closure $next) {
        $u = $r->user('sanctum');
        if ($r->isMethod('post') && $r->is('api/orders') && $u && $u->role === 'customer' && $u->status !== 'approved') {
            return response()->json(['message' => 'Your account is still waiting for approval.'], 403);
        }
        $res = $next($r);
        if ($r->isMethod('post') && !$r->is('api/chat') && $res->getStatusCode() < 400) {
            DB::table('audit_logs')->insert([
                'who' => $u->email ?? (string) $r->input('email', 'guest'),
                'action' => substr($r->path(), 4),
                'details' => substr(json_encode($r->only('status', 'role', 'name', 'title', 'email', 'product_id')), 0, 250),
                'ip' => $r->ip(), 'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        return $res;
    }
}
