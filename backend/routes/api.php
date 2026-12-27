<?php
use App\Http\Controllers\ShopController as S;
use Illuminate\Support\Facades\Route;

Route::get('shop', [S::class, 'shop']);
Route::middleware('throttle:10,1')->group(function () {
    Route::post('register', [S::class, 'register']);
    Route::post('login', [S::class, 'login']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::post('categories', [S::class, 'addCategory']);
    Route::post('products', [S::class, 'addProduct']);
    Route::get('me', [S::class, 'me']);
    Route::get('owner', [S::class, 'owner']);
    Route::post('staff', [S::class, 'setRole']);
    Route::get('orders', [S::class, 'orders']);
    Route::post('orders', [S::class, 'buy']);
    Route::post('orders/{order}/status', [S::class, 'status']);
    Route::post('orders/{order}/review', [S::class, 'review']);
});
