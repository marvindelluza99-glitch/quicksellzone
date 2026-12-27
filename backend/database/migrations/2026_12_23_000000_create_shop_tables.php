<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('users', fn (Blueprint $t) => $t->string('role')->default('customer'));
        Schema::create('categories', function (Blueprint $t) {
            $t->id(); $t->string('name')->unique(); $t->timestamps();
        });
        Schema::create('products', function (Blueprint $t) {
            $t->id(); $t->foreignId('category_id')->constrained()->cascadeOnDelete();
            $t->string('name'); $t->text('description')->nullable();
            $t->decimal('price', 10, 2); $t->unsignedInteger('stock');
            $t->string('delivery_time'); $t->string('image')->nullable(); $t->timestamps();
        });
        Schema::create('orders', function (Blueprint $t) {
            $t->id(); $t->foreignId('user_id')->constrained(); $t->foreignId('product_id')->constrained();
            $t->string('roblox_username'); $t->decimal('price', 10, 2);
            $t->string('delivery_time'); $t->string('status')->default('pending_payment'); $t->timestamps();
        });
        Schema::create('reviews', function (Blueprint $t) {
            $t->id(); $t->foreignId('order_id')->unique()->constrained();
            $t->unsignedTinyInteger('rating'); $t->text('comment')->nullable(); $t->timestamps();
        });
    }
};
