<?php

namespace App\Exports\Sheets;

use App\Models\ProjectBottleneck;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class BottlenecksSheet implements FromQuery, WithTitle, WithHeadings, WithMapping
{
    public function title(): string
    {
        return 'Bottlenecks';
    }

    public function query()
    {
        // Eager load relasi project dan flag untuk performa
        return ProjectBottleneck::with('project', 'flag');
    }

    public function headings(): array
    {
        return [
            'Project Code',
            'Hospital Name',
            'Description',
            'Waiting On',
            'Waiting Since',
            'Action Plan',
            'PIC Responsible',
            'Flag',
            'Status',
            'Resolved At',
        ];
    }

    public function map($b): array
    {
        return [
            $b->project->project_code,
            $b->project->hospital_name,
            $b->bottleneck_description,
            $b->waiting_on,
            $b->waiting_since->format('Y-m-d'),
            $b->action_plan,
            $b->pic_responsible,
            $b->flag->name ?? 'N/A',
            $b->resolved_at ? 'Resolved' : 'Open',
            $b->resolved_at ? $b->resolved_at->format('Y-m-d H:i:s') : '',
        ];
    }
}
