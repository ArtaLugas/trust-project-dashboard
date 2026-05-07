<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Project;
use App\Models\ProjectBottleneck;
use App\Models\MasterParameter;

class ProjectBottleneckSeeder extends Seeder
{
    public function run(): void
    {
        $projects = Project::all();
        $flags = MasterParameter::where('category', 'BOTTLENECK_FLAG')->pluck('id')->toArray();

        foreach ($projects as $project) {
            if (rand(0, 1)) {
                ProjectBottleneck::create([
                    'project_id' => $project->id,
                    'bottleneck_description' => 'Issue on project ' . $project->project_code,
                    'waiting_on' => 'Client approval',
                    'waiting_since' => now()->subDays(rand(1, 10)),
                    'flag_id' => $flags[array_rand($flags)],
                    'pic_responsible' => 'Team ' . rand(1, 3),
                    'action_plan' => 'Follow up weekly',
                    'resolved_at' => rand(0, 1) ? now() : null,
                ]);
            }
        }
    }
}
