<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoCleanSeeder extends Seeder
{
    public function run(): void {
        $ids = DB::table('users')->where('email', 'like', '%@demo.test')->pluck('id');
        $orders = DB::table('orders')->whereIn('user_id', $ids)->pluck('id');
        DB::table('reviews')->whereIn('order_id', $orders)->delete();
        DB::table('orders')->whereIn('id', $orders)->delete();
        DB::table('messages')->whereIn('customer_id', $ids)->delete();
        DB::table('users')->whereIn('id', $ids)->delete();
    }
}
