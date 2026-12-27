<?php
namespace Database\Seeders;

use App\Models\{User, Order, Product};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    public function run(): void {
        abort_if(app()->isProduction() || User::where('email', 'like', '%@demo.test')->exists(), 500, 'Demo data already exists or this is production.');
        $products = Product::all();
        $users = collect(range(1, 14))->map(function ($i) {
            $u = (new User)->forceFill(['name' => "Demo Customer $i", 'email' => "demo$i@demo.test", 'password' => Hash::make(Str::random(20)),
                'status' => $i > 11 ? 'pending' : 'approved', 'gender' => $i % 2 ? 'Female' : 'Male', 'age' => rand(18, 40),
                'phone' => '0900000000', 'address' => 'Demo address, ' . ['Metro Manila', 'Cebu', 'Davao del Sur', 'Catanduanes', 'Albay', 'Pampanga', 'Iloilo', 'Batangas'][$i % 8], 'created_at' => now()->subDays(rand(0, 150))]);
            $u->save();
            return $u;
        });
        $statuses = ['completed', 'completed', 'completed', 'delivered', 'delivering', 'paid', 'pending_payment', 'cancelled', 'refunded'];
        for ($i = 0; $i < 90; $i++) {
            $p = $products->random();
            (new Order)->forceFill(['user_id' => $users->take(11)->random()->id, 'product_id' => $p->id, 'roblox_username' => 'DemoUser', 'price' => $p->price,
                'delivery_time' => $p->delivery_time, 'status' => $statuses[array_rand($statuses)],
                'created_at' => now()->subDays($i < 25 ? rand(0, 6) : rand(7, 170))])->save();
        }
    }
}
