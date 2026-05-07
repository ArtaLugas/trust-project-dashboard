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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('project_code')->unique();
            $table->string('hospital_name');
            $table->string('location');
            $table->string('project_manager');
            $table->foreignId('user_id')->constrained('users')->onDelete('restrict');
            $table->foreignId('team_setup_id')->constrained('master_parameters')->onDelete('restrict');
            $table->string('partner_name')->nullable();
            $table->string('client_pic')->nullable();
            $table->foreignId('procurement_phase_id')->constrained('master_parameters')->onDelete('restrict');
            $table->date('start_date')->nullable();
            $table->date('target_go_live')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
