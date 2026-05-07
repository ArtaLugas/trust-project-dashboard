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
        Schema::create('master_deliverable_statuses', function (Blueprint $table) {
            $table->id();
            $table->string('status_name')->unique();
            $table->integer('progress_percentage');
            $table->string('description')->nullable();
            $table->boolean('is_excluded')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('master_deliverable_statuses');
    }
};
