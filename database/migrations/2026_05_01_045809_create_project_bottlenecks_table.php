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
        Schema::create('project_bottlenecks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->string('bottleneck_description');
            $table->string('waiting_on');
            $table->date('waiting_since');
            $table->foreignId('flag_id')->constrained('master_parameters')->onDelete('restrict');
            $table->text('action_plan')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->string('pic_responsible');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_bottlenecks');
    }
};
