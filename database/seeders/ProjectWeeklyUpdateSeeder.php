<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Project;
use App\Models\ProjectWeeklyUpdate;

class ProjectWeeklyUpdateSeeder extends Seeder
{
    public function run(): void
    {
        $projects = Project::all();

        foreach ($projects as $project) {
            for ($i = 0; $i < 3; $i++) {
                ProjectWeeklyUpdate::create([
                    'project_id' => $project->id,
                    'weekly_highlight' => 'Progress minggu ke-' . ($i + 1),
                    'detail_update' => 'Detail update project ' . $project->project_code,
                    'next_action' => 'Next action ' . rand(1, 5),
                    'risk_notes' => rand(0, 1) ? 'Ada potensi risiko' : null,
                    'created_at' => now()->subWeeks($i),
                ]);
            }
        }
    }
}
