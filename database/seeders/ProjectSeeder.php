<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Project;
use App\Models\User;
use App\Models\MasterParameter;

class ProjectSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::where('role', 'user')->get();

        $phases = MasterParameter::where('category', 'PHASE')->pluck('id')->toArray();
        $teams  = MasterParameter::where('category', 'TEAM_SETUP')->pluck('id')->toArray();

        $projects = [
            ['RSUP Fatmawati', 'Jakarta'],
            ['RSUD Bogor', 'Bogor'],
            ['RSUP Persahabatan', 'Jakarta'],
            ['RSUD Depok', 'Depok'],
            ['RSUP Sardjito', 'Yogyakarta'],
            ['RSUD Bandung', 'Bandung'],
            ['RSUP Kariadi', 'Semarang'],
            ['RSUD Bekasi', 'Bekasi'],
            ['RSUP Dr. Soetomo', 'Surabaya'],
            ['RSUD Tangerang', 'Tangerang'],
        ];

        foreach ($projects as $i => $p) {

            // 🔥 ambil user random
            $user = $users->random();

            Project::create([
                'project_code' => 'PRJ-' . str_pad($i + 1, 3, '0', STR_PAD_LEFT),
                'hospital_name' => $p[0],
                'location' => $p[1],

                // ✅ sinkron dengan user
                'project_manager' => $user->name,

                'team_setup_id' => $teams[array_rand($teams)],
                'partner_name' => 'Partner ' . rand(1, 5),
                'client_pic' => 'Client PIC ' . rand(1, 10),
                'procurement_phase_id' => $phases[array_rand($phases)],

                // ✅ relasi utama
                'user_id' => $user->id,
            ]);
        }
    }
}
