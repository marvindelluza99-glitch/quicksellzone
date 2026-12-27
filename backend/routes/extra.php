<?php
use App\Http\Controllers\ExtraController as X;
use Illuminate\Support\Facades\Route;

Route::get('accounts', [X::class, 'accounts']);
Route::post('accounts/{user}', [X::class, 'decide']);
Route::get('audit', [X::class, 'audit']);
Route::get('chat', [X::class, 'chat']);
Route::post('chat', [X::class, 'send']);
Route::get('notifications', [X::class, 'notifications']);
Route::post('accounts', [X::class, 'create']);
Route::get('conversations', [X::class, 'conversations']);
Route::get('archive', [X::class, 'archived']);
Route::post('archive/{type}/{id}', [X::class, 'archive'])->whereIn('type', ['accounts', 'orders']);
