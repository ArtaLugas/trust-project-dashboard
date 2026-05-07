<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MasterDeliverableStatus;

class MasterDeliverableStatusSeeder extends Seeder
{
    public function run(): void
    {
        $statuses = [
            ['status_name' => 'N/A', 'progress_percentage' => 0, 'description' => 'Tidak applicable - exclude dari rata-rata', 'is_excluded' => true, 'sort_order' => 1],
            ['status_name' => 'Belum Mulai', 'progress_percentage' => 0, 'description' => 'Belum ada aktivitas', 'is_excluded' => false, 'sort_order' => 2],
            ['status_name' => 'Persiapan', 'progress_percentage' => 15, 'description' => 'Mobilisasi tim, scoping awal', 'is_excluded' => false, 'sort_order' => 3],
            ['status_name' => 'Draft/Survey', 'progress_percentage' => 35, 'description' => 'Drafting dokumen, survey lapangan', 'is_excluded' => false, 'sort_order' => 4],
            ['status_name' => 'Review Client', 'progress_percentage' => 55, 'description' => 'Submitted ke klien/internal review', 'is_excluded' => false, 'sort_order' => 5],
            ['status_name' => 'Review Regulator', 'progress_percentage' => 75, 'description' => 'Submitted ke DLH/KLHK/Dishub/AIIB', 'is_excluded' => false, 'sort_order' => 6],
            ['status_name' => 'Revisi', 'progress_percentage' => 85, 'description' => 'Revisi pasca-review regulator', 'is_excluded' => false, 'sort_order' => 7],
            ['status_name' => 'Approved', 'progress_percentage' => 100, 'description' => 'Persetujuan terbit / final', 'is_excluded' => false, 'sort_order' => 8],
            ['status_name' => 'Tertunda', 'progress_percentage' => 0, 'description' => 'Status diluar kendali - flag manual', 'is_excluded' => false, 'sort_order' => 9],
        ];

        foreach ($statuses as $status) {
            // Memastikan data di-update jika nilai persentase berubah di masa depan
            MasterDeliverableStatus::updateOrCreate(
                ['status_name' => $status['status_name']],
                $status
            );
        }
    }
}