<?php
namespace App\Http\Controllers;

use App\Models\{Category, Product, Order, Review, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{DB, Hash};

class ShopController extends Controller
{
    const TIMES = ['20 minutes', '1 hour', '5 hours', '12 hours', '1 day', '3 days'];
    const FLOW = [
        'pending_payment' => ['paid', 'cancelled'],
        'paid' => ['delivered', 'refunded'],
        'delivering' => ['delivered', 'refunded'],
        'delivered' => ['completed', 'refunded'],
    ];

    private function session(User $u) {
        return ['token' => $u->createToken('web')->plainTextToken, 'role' => $u->role];
    }
    private function admin(Request $r) { abort_unless(in_array($r->user()->role, ['owner', 'admin']), 403, 'Staff only'); }

    public function register(Request $r) {
        $d = $r->validate(['name' => 'required|max:80', 'email' => 'required|email|unique:users', 'password' => 'required|min:8',
            'gender' => 'required|in:Female,Male,Prefer not to say', 'age' => 'required|integer|between:7,100',
            'phone' => 'required|max:20', 'address' => 'required|max:255', 'consent' => 'accepted', 'country' => 'required|max:60']);
        unset($d['consent']);
        $d['password'] = Hash::make($d['password']);
        $u = (new User)->forceFill($d);
        $u->save();
        return $this->session($u->refresh());
    }
    public function login(Request $r) {
        $u = User::where('email', $r->email)->first();
        abort_unless($u && Hash::check((string) $r->password, $u->password), 422, 'Wrong email or password');
        abort_if($u->archived_at, 403, 'This account has been archived.');
        return $this->session($u);
    }

    public function me(Request $r) { return $r->user()->only('id', 'name', 'email', 'role', 'status'); }
    public function owner(Request $r) {
        abort_unless($r->user()->role === 'owner', 403);
        return [
            'sales' => Order::whereIn('status', ['paid', 'delivering', 'delivered', 'completed'])->sum('price'),
            'users' => User::select('name', 'email', 'role')->get(),
        ];
    }
    public function addAdmin(Request $r) {
        abort_unless($r->user()->role === 'owner', 403);
        $d = $r->validate(['name' => 'required|max:80', 'email' => 'required|email|unique:users', 'password' => 'required|min:8']);
        (new User)->forceFill($d + ['role' => 'admin'])->save();
        return ['ok' => true];
    }
    public function setRole(Request $r) {
        abort_unless($r->user()->role === 'owner', 403);
        $d = $r->validate(['email' => 'required|email|exists:users', 'role' => 'required|in:admin,customer']);
        User::where('email', $d['email'])->where('role', '!=', 'owner')->update(['role' => $d['role']]);
        return ['ok' => true];
    }

    public function shop() {
        return [
            'categories' => Category::orderBy('name')->get(),
            'products' => Product::with('category')->latest()->get(),
            'average' => round((float) Review::avg('rating'), 1),
            'total' => Review::count(),
            'reviews' => Review::with('order.user')->latest()->take(20)->get()->map(fn ($v) => [
                'id' => $v->id, 'rating' => $v->rating, 'comment' => $v->comment,
                'name' => substr($v->order->user->name, 0, 1) . '***',
            ]),
        ];
    }

    public function addCategory(Request $r) {
        $this->admin($r);
        return Category::create($r->validate(['name' => 'required|max:60|unique:categories']));
    }
    public function addProduct(Request $r) {
        $this->admin($r);
        $d = $r->validate([
            'category_id' => 'required|exists:categories,id', 'name' => 'required|max:120',
            'description' => 'nullable|max:1000', 'price' => 'required|numeric|min:1',
            'stock' => 'required|integer|min:0', 'delivery_time' => 'required|in:' . implode(',', self::TIMES),
            'image' => 'required|image|max:4096',
        ]);
        $d['image'] = $r->file('image')->store('products', 'public');
        return Product::create($d);
    }

    public function buy(Request $r) {
        $d = $r->validate(['product_id' => 'required|exists:products,id', 'roblox_username' => 'required|max:40']);
        $p = Product::findOrFail($d['product_id']);
        abort_if($p->stock < 1, 422, 'Out of stock');
        return Order::create($d + ['user_id' => $r->user()->id, 'price' => $p->price, 'delivery_time' => $p->delivery_time]);
    }
    public function orders(Request $r) {
        $q = Order::with('product', 'review', 'user:id,name,email')->whereNull('archived_at')->latest();
        return in_array($r->user()->role, ['owner', 'admin']) ? $q->get() : $q->where('user_id', $r->user()->id)->get();
    }
    public function status(Request $r, Order $order) {
        $new = (string) $r->status;
        $isAdmin = in_array($r->user()->role, ['owner', 'admin']);
        $isReceipt = $order->user_id === $r->user()->id && $order->status === 'delivered' && $new === 'completed';
        abort_unless($isAdmin || $isReceipt, 403);
        $pay = $new === 'paid' ? $r->validate(['payment_method' => 'required|in:GCash,Maya,Bank transfer,PayPal,Wise', 'reference_no' => 'required|max:60']) : [];
        if ($new === 'refunded') $pay = $r->validate(['refund_reason' => 'required|max:255']);
        return DB::transaction(function () use ($order, $new, $pay) {
            $o = Order::lockForUpdate()->findOrFail($order->id);
            abort_unless(in_array($new, self::FLOW[$o->status] ?? []), 422, 'Invalid status change');
            if ($new === 'paid') {
                $ok = Product::where('id', $o->product_id)->where('stock', '>', 0)->decrement('stock');
                abort_unless($ok, 422, 'Out of stock');
            }
            $o->forceFill(['status' => $new] + $pay + ($new === 'paid' ? ['paid_at' => now()] : []))->save();
            return $o;
        });
    }
    public function review(Request $r, Order $order) {
        abort_unless($order->user_id === $r->user()->id && $order->status === 'completed', 403);
        abort_if($order->review()->exists(), 422, 'Already reviewed');
        return $order->review()->create($r->validate(['rating' => 'required|integer|between:1,5', 'comment' => 'nullable|max:500']));
    }
}
