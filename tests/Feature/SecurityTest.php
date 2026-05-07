<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Project;
use App\Models\MasterParameter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Setup initial master data needed for projects
        MasterParameter::create(['name' => 'Phase 1', 'category' => 'PHASE', 'is_active' => true]);
        MasterParameter::create(['name' => 'Team A', 'category' => 'TEAM_SETUP', 'is_active' => true]);
    }

    /**
     * TEST: Authorization - User cannot access Admin Audit Logs.
     */
    public function test_non_admin_cannot_access_audit_logs()
    {
        /** @var User $user */
        $user = User::factory()->create(['role' => 'user']);
        
        $response = $this->actingAs($user)->get('/audit-logs');
        
        $response->assertStatus(403);
    }

    /**
     * TEST: XSS Protection - Input is sanitized by SanitizeInput middleware.
     */
    public function test_input_is_sanitized_to_prevent_xss()
    {
        /** @var User $admin */
        $admin = User::factory()->create(['role' => 'admin']);
        $phase = MasterParameter::where('category', 'PHASE')->first();
        $team = MasterParameter::where('category', 'TEAM_SETUP')->first();

        $payload = [
            'code' => 'PRJ-001',
            'hospitalName' => '<script>alert("XSS")</script>Safe Hospital',
            'location' => 'Jakarta',
            'projectManager' => 'John Doe',
            'phaseId' => $phase->id,
            'teamSetupId' => $team->id,
        ];

        $response = $this->actingAs($admin)->post('/projects', $payload);

        $this->assertDatabaseHas('projects', [
            'hospital_name' => 'alert(&quot;XSS&quot;)Safe Hospital' // Tags stripped, quotes escaped
        ]);
    }

    /**
     * TEST: Authorization (IDOR) - User cannot update project of another user.
     */
    public function test_user_cannot_update_others_project()
    {
        $user1 = User::factory()->create(['role' => 'user']);
        /** @var User $user2 */
        $user2 = User::factory()->create(['role' => 'user']);
        
        $phase = MasterParameter::where('category', 'PHASE')->first();
        $team = MasterParameter::where('category', 'TEAM_SETUP')->first();

        $project = Project::create([
            'project_code' => 'P1',
            'hospital_name' => 'H1',
            'location' => 'L1',
            'project_manager' => 'M1',
            'procurement_phase_id' => $phase->id,
            'team_setup_id' => $team->id,
            'user_id' => $user1->id
        ]);

        $response = $this->actingAs($user2)->patch("/projects/{$project->id}", [
            'hospitalName' => 'Hacked Name',
            'location' => 'L1',
            'projectManager' => 'M1',
            'phaseId' => $phase->id,
            'teamSetupId' => $team->id,
        ]);

        $response->assertStatus(403);
        $this->assertEquals('H1', $project->fresh()->hospital_name);
    }

    /**
     * TEST: Rate Limiting - Login protection.
     */
    public function test_login_rate_limiting()
    {
        $user = User::factory()->create(['email' => 'test@example.com']);

        $response = null;
        // Simulate 6 login attempts (Limit is 5)
        for ($i = 0; $i < 6; $i++) {
            $response = $this->post('/login', [
                'email' => 'test@example.com',
                'password' => 'wrong-password',
            ]);
        }

        $response?->assertStatus(429); // Too Many Requests
    }
}
