<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tweets', function (Blueprint $table) {
            $table->foreignId('reply_to_id')->nullable()->constrained('tweets')->onDelete('cascade');
            $table->foreignId('retweet_id')->nullable()->constrained('tweets')->onDelete('cascade');
            $table->text('content')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tweets', function (Blueprint $table) {
            $table->dropForeign(['reply_to_id']);
            $table->dropForeign(['retweet_id']);
            $table->dropColumn(['reply_to_id', 'retweet_id']);
            $table->text('content')->nullable(false)->change();
        });
    }
};
