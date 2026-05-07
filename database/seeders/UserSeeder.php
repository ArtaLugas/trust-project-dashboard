<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // ADMIN
        User::firstOrCreate(
            ['email' => 'office@equatorgroup.id'],
            [
                'name' => 'Super Administrator',
                'password' => Hash::make('IbrahimAdjie197'),
                'role' => 'admin',
            ]
        );
    }
}
