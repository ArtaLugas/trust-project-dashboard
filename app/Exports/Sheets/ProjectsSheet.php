<?php

namespace App\Exports\Sheets;

use App\Models\Project;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ProjectsSheet implements FromQuery, WithTitle, WithHeadings, WithMapping
{
    public function title(): string
    {
        return 'Projects Overview';
    }

    public function query()
    {
        // Eager load relasi untuk performa (menghindari N+1 query)
        return Project::with(['procurementPhase', 'teamSetup', 'deliverables', 'bottlenecks']);
    }

    public function headings(): array
    {
        return [
            'Code',
            'Hospital Name',
            'Location',
            'Project Manager',
            'Phase',
            'Team Setup',
            'Total Deliverables',
            'Open Bottlenecks',
            'Created At'
        ];
    }

    public function map($project): array
    {
        return [
            $project->project_code,
            $project->hospital_name,
            $project->location,
            $project->project_manager,
            $project->procurementPhase->name ?? 'N/A',
            $project->teamSetup->name ?? 'N/A',
            $project->deliverables->count(),
            $project->bottlenecks->whereNull('resolved_at')->count(),
            $project->created_at->format('d/m/Y'),
        ];
    }
}
