<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\{DB, Schema};

return new class extends Migration {
    public function up(): void {
        Schema::table('users', function (Blueprint $t) {
            $t->string('status')->default('pending');
            $t->string('gender')->nullable(); $t->unsignedTinyInteger('age')->nullable();
            $t->string('phone', 20)->nullable(); $t->string('address')->nullable();
        });
        DB::table('users')->update(['status' => 'approved']); // existing accounts stay usable
        Schema::create('messages', function (Blueprint $t) {
            $t->id(); $t->foreignId('customer_id'); $t->foreignId('sender_id');
            $t->text('body'); $t->timestamp('read_at')->nullable(); $t->timestamps();
        });
        Schema::create('audit_logs', function (Blueprint $t) {
            $t->id(); $t->string('who'); $t->string('action'); $t->string('details')->nullable();
            $t->string('ip', 45)->nullable(); $t->timestamps();
        });
    }
};
