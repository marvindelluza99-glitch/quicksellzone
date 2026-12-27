<?php
namespace Database\Seeders;

use App\Models\{Category, Product};
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $shop = [
            'Robux (Game Pass)' => [['100 Robux', 75], ['400 Robux', 280], ['800 Robux', 540], ['1000 Robux', 660], ['2000 Robux', 1300], ['5000 Robux', 3200]],
            'Limiteds' => [['Violet Crown', 2500], ['Shadow Wings', 1800], ['Neon Visor', 950], ['Frost Horns', 1200], ['Galaxy Hood', 3100], ['Golden Headset', 2100]],
            'Blox Fruits' => [['Demo Fruit Bundle', 350], ['Demo Sword Pack', 220], ['Demo Starter Pack', 90], ['Demo Rare Fruit', 600]],
            'Adopt Me' => [['Demo Dragon Pet', 480], ['Demo Unicorn Pet', 420], ['Demo Pet Egg', 120], ['Demo Ride Potion', 150]],
            'Grow a Garden' => [['Demo Seed Pack', 80], ['Demo Rare Plant', 260], ['Demo Garden Pet', 310], ['Demo Gear Set', 140]],
        ];
        foreach ($shop as $game => $items) {
            $c = Category::firstOrCreate(['name' => $game]);
            foreach ($items as $i => [$name, $price]) {
                Product::firstOrCreate(['name' => $name, 'category_id' => $c->id], [
                    'description' => 'Demo item', 'price' => $price, 'stock' => 3 + $i,
                    'delivery_time' => ['20 minutes', '1 hour', '5 hours', '1 day'][$i % 4],
                ]);
            }
        }
    }
}
