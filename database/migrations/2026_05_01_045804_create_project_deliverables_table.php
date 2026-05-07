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
        Schema::create('project_deliverables', function (Blueprint $table) {
            $table->id();
            // Cascade: Proyek dihapus, deliverable ikut terhapus
            $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->foreignId('deliverable_type_id')->constrained('master_parameters')->onDelete('restrict');
            $table->text('description')->nullable();
            $table->foreignId('status_id')->constrained('master_deliverable_statuses')->onDelete('restrict');
            $table->date('update_date');
            $table->string('pic');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_deliverables');
    }
};
