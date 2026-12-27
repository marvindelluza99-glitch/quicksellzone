<?php
namespace App\Http\Controllers;

use App\Models\{User, Order};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ExtraController extends Controller
{
    private function isStaff(Request $r) { return in_array($r->user()->role, ['owner', 'admin']); }
    private function staff(Request $r) { abort_unless($this->isStaff($r), 403, 'Staff only'); }

    public function accounts(Request $r) {
        $this->staff($r);
        return User::select('id', 'name', 'email', 'role', 'status', 'gender', 'age', 'phone', 'address', 'created_at')
            ->whereNull('archived_at')->when($r->user()->role === 'admin', fn ($q) => $q->where('role', 'customer'))->latest('id')->get();
    }
    // Whoever decides first wins: only a pending account can change.
    public function decide(Request $r, User $user) {
        $this->staff($r);
        $d = $r->validate(['status' => 'required|in:approved,rejected']);
        $ok = User::where('id', $user->id)->where('role', 'customer')->where('status', 'pending')->update($d);
        abort_unless($ok, 422, 'Another staff member already handled this account.');
        return ['ok' => true];
    }
    public function audit(Request $r) {
        $this->staff($r);
        return DB::table('audit_logs')->latest('id')->limit(500)->get();
    }
    public function chat(Request $r) {
        $id = $this->isStaff($r) ? (int) $r->query('customer') : $r->user()->id;
        DB::table('messages')->where('customer_id', $id)->where('sender_id', $this->isStaff($r) ? '=' : '!=', $id)
            ->whereNull('read_at')->update(['read_at' => now()]);
        return DB::table('messages')->join('users', 'users.id', '=', 'messages.sender_id')->where('customer_id', $id)
            ->orderBy('messages.id')->get(['messages.id', 'sender_id', 'users.name', 'body', 'messages.created_at']);
    }
    public function send(Request $r) {
        $d = $r->validate(['body' => 'required|string|max:1000', 'customer' => 'nullable|integer|exists:users,id']);
        $id = $this->isStaff($r) ? $d['customer'] : $r->user()->id;
        DB::table('messages')->insert(['customer_id' => $id, 'sender_id' => $r->user()->id, 'body' => $d['body'], 'created_at' => now(), 'updated_at' => now()]);
        return ['ok' => true];
    }
    // Owner creates an admin or a customer; accounts made this way are approved already.
    public function create(Request $r) {
        abort_unless($r->user()->role === 'owner', 403);
        $need = $r->input('role') === 'customer' ? 'required' : 'nullable';
        $d = $r->validate([
            'role' => 'required|in:admin,customer', 'name' => 'required|max:80', 'email' => 'required|email|unique:users',
            'password' => 'required|min:8', 'gender' => "$need|in:Female,Male,Prefer not to say",
            'age' => "$need|integer|between:7,100", 'phone' => "$need|max:20", 'address' => "$need|max:255",
        ]);
        $d['password'] = \Illuminate\Support\Facades\Hash::make($d['password']);
        (new User)->forceFill($d + ['status' => 'approved'])->save();
        return ['ok' => true];
    }
    public function conversations(Request $r) {
        $staff = $this->isStaff($r); $me = $r->user()->id;
        $rows = DB::table('messages')->when(!$staff, fn ($q) => $q->where('customer_id', $me))->orderByDesc('id')->limit(2000)->get()->groupBy('customer_id');
        $names = User::whereIn('id', $rows->keys())->pluck('name', 'id');
        return $rows->map(fn ($m, $id) => [
            'id' => (int) $id, 'name' => $staff ? ($names[$id] ?? 'Customer') : 'QuickSellZone support',
            'last' => mb_strimwidth($m->first()->body, 0, 60, '…'), 'at' => $m->first()->created_at,
            'unread' => $m->whereNull('read_at')->where('sender_id', $staff ? '==' : '!=', $id)->count(),
        ])->values();
    }
    public function archived(Request $r) {
        $this->staff($r);
        $users = User::whereNotNull('archived_at')->when($r->user()->role === 'admin', fn ($q) => $q->where('role', 'customer'))->get()
            ->map(fn ($u) => ['id' => "u$u->id", 'ref' => $u->id, 'type' => 'accounts', 'label' => "$u->name ($u->email)", 'at' => (string) $u->archived_at]);
        $orders = Order::with('user', 'product')->whereNotNull('archived_at')->get()
            ->map(fn ($o) => ['id' => "o$o->id", 'ref' => $o->id, 'type' => 'orders', 'label' => "#$o->id {$o->product->name} for {$o->user->name}", 'at' => (string) $o->archived_at]);
        return $users->concat($orders)->sortByDesc('at')->values();
    }
    // Archive or restore. Records are kept, never erased.
    public function archive(Request $r, string $type, int $id) {
        $this->staff($r);
        $at = $r->boolean('restore') ? null : now();
        if ($type === 'accounts') {
            $u = User::findOrFail($id);
            abort_if($u->role === 'owner' || ($u->role === 'admin' && $r->user()->role !== 'owner'), 403, 'Not allowed');
            $u->forceFill(['archived_at' => $at])->save();
            if ($at) $u->tokens()->delete();
        } else {
            $o = Order::findOrFail($id);
            abort_unless(in_array($o->status, ['cancelled', 'refunded']), 422, 'Only cancelled or refunded orders can be archived.');
            $o->forceFill(['archived_at' => $at])->save();
        }
        return ['ok' => true];
    }
    public function notifications(Request $r) {
        $me = $r->user(); $list = collect(); $staff = $this->isStaff($r);
        $item = fn ($key, $text, $view, $at, $n = 1) => compact('key', 'text', 'view', 'n') + ['at' => (string) $at];
        if ($staff) {
            foreach (User::whereNull('archived_at')->where('role', 'customer')->where('status', 'pending')->latest()->limit(30)->get() as $u)
                $list->push($item("u$u->id", "$u->name registered and needs approval", 'accounts', $u->created_at->toIso8601ZuluString()));
            foreach (Order::with('user', 'product')->whereNull('archived_at')->where('status', 'pending_payment')->latest()->limit(30)->get() as $o)
                $list->push($item("o$o->id", "{$o->user->name} ordered {$o->product->name}", 'orders', $o->created_at->toIso8601ZuluString()));
        }
        $q = DB::table('messages')->join('users', 'users.id', '=', 'messages.sender_id')->whereNull('read_at');
        $staff ? $q->whereColumn('sender_id', 'customer_id') : $q->where('customer_id', $me->id)->where('sender_id', '!=', $me->id);
        foreach ($q->groupBy('sender_id', 'users.name')->selectRaw('sender_id, users.name, count(*) as n, max(messages.created_at) as at')->get() as $m)
            $list->push($item("m$m->sender_id", "$m->n new message(s) from $m->name", 'chat', $m->at, (int) $m->n));
        return $list->sortByDesc('at')->values();
    }
}
