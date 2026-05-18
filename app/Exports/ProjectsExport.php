<?php

namespace App\Exports;

use App\Exports\Sheets\ProjectsSheet;
use App\Exports\Sheets\DeliverablesSheet;
use App\Exports\Sheets\BottlenecksSheet;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class ProjectsExport implements WithMultipleSheets
{
    /**
     * Membuat sheets terpisah untuk data yang berbeda namun berelasi.
     */
    public function sheets(): array
    {
        return [
            'Overview Projects' => new ProjectsSheet(),
            'All Deliverables'  => new DeliverablesSheet(),
            'All Bottlenecks'   => new BottlenecksSheet(),
        ];
    }
}
