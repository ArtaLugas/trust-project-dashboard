<?php

namespace App\Exports\Sheets;

use App\Models\ProjectDeliverable;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class DeliverablesSheet implements FromQuery, WithTitle, WithHeadings, WithMapping
{
    public function title(): string
    {
        return 'Deliverables';
    }

    public function query()
    {
        return ProjectDeliverable::with('project', 'status');
    }

    public function headings(): array
    {
        return ['Project Code', 'Hospital', 'Description', 'PIC', 'Status', 'Date'];
    }

    public function map($d): array
    {
        return [
            $d->project->code,
            $d->project->hospital_name,
            $d->description,
            $d->pic,
            $d->status->name ?? 'N/A',
            $d->update_date,
        ];
    }
}
