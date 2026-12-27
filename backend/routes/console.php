<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Creates the superadmin (owner) account: php artisan app:owner
Artisan::command('app:owner', function () {
    $data = [
        'name' => $this->ask('Full name'),
        'email' => $this->ask('Email'),
        'password' => $this->secret('Password (8+ characters, hidden while typing)'),
    ];
    $v = validator($data, ['name' => 'required|max:80', 'email' => 'required|email', 'password' => 'required|min:8']);
    if ($v->fails()) {
        $this->error(implode(' ', $v->errors()->all()));
        return 1;
    }
    $user = \App\Models\User::firstOrNew(['email' => $data['email']]);
    if ($user->exists && ! $this->confirm('Account exists. Make it owner and replace its name and password?')) return 1;
    $user->forceFill($data + ['role' => 'owner'])->save();
    $this->info("Owner account ready: {$user->email}");
})->purpose('Create the owner (superadmin) account');