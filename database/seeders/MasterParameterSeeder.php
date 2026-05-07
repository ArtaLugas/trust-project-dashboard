<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MasterParameter;

class MasterParameterSeeder extends Seeder
{
    public function run(): void
    {
        $parameters = [
            // TEAM_SETUP
            ['category' => 'TEAM_SETUP', 'name' => 'Internal', 'sort_order' => 1],
            ['category' => 'TEAM_SETUP', 'name' => 'Subcont', 'sort_order' => 2],
            ['category' => 'TEAM_SETUP', 'name' => 'JV', 'sort_order' => 3],
            ['category' => 'TEAM_SETUP', 'name' => 'On Arrangement', 'sort_order' => 4],

            // PHASE (Fase Pengadaan)
            ['category' => 'PHASE', 'name' => 'Pre-KAK', 'sort_order' => 1],
            ['category' => 'PHASE', 'name' => 'KAK & HPS', 'sort_order' => 2],
            ['category' => 'PHASE', 'name' => 'E-Catalog', 'sort_order' => 3],
            ['category' => 'PHASE', 'name' => 'Klarifikasi', 'sort_order' => 4],
            ['category' => 'PHASE', 'name' => 'Kontrak Signed', 'sort_order' => 5],
            ['category' => 'PHASE', 'name' => 'Mobilisasi Selesai', 'sort_order' => 6],

            // BOTTLENECK_FLAG
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'Tidak Ada', 'sort_order' => 1],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'Internal Tim', 'sort_order' => 2],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'Subcont', 'sort_order' => 3],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'Client PPK', 'sort_order' => 4],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'KLHK', 'sort_order' => 5],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'DLH Provinsi', 'sort_order' => 6],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'Dishub', 'sort_order' => 7],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'Regulator Lain', 'sort_order' => 8],
            ['category' => 'BOTTLENECK_FLAG', 'name' => 'AIIB/Lender', 'sort_order' => 9],

            // DELIVERABLE_TYPE
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'ESIA-ESMP', 'sort_order' => 1],
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'AMDAL', 'sort_order' => 2],
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'Pertek BMUE', 'sort_order' => 3],
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'Pertek BMAL', 'sort_order' => 4],
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'Rintek B3', 'sort_order' => 5],
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'ANDALALIN', 'sort_order' => 6],
            ['category' => 'DELIVERABLE_TYPE', 'name' => 'RAP', 'sort_order' => 7],
        ];

        foreach ($parameters as $param) {
            MasterParameter::firstOrCreate(
                ['category' => $param['category'], 'name' => $param['name']],
                ['sort_order' => $param['sort_order'], 'is_active' => true]
            );
        }
    }
}