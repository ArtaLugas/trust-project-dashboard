<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Project;
use App\Models\ProjectDeliverable;
use App\Models\MasterParameter;
use App\Models\MasterDeliverableStatus;

class ProjectDeliverableSeeder extends Seeder
{
    public function run(): void
    {
        $projects = Project::all();
        $types = MasterParameter::where('category', 'DELIVERABLE_TYPE')->pluck('id')->toArray();
        $statuses = MasterDeliverableStatus::pluck('id')->toArray();

        foreach ($projects as $project) {
            for ($i = 0; $i < rand(2, 5); $i++) {
                ProjectDeliverable::create([
                    'project_id' => $project->id,
                    'deliverable_type_id' => $types[array_rand($types)],
                    'description' => 'Deliverable ' . ($i + 1),
                    'status_id' => $statuses[array_rand($statuses)],
                    'update_date' => now()->subDays(rand(0, 14)),
                    'pic' => 'PIC ' . rand(1, 5),
                ]);
            }
        }
    }
}
