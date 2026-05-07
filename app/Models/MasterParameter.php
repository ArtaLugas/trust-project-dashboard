<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Class MasterParameter
 * 
 * @property int $id
 * @property string $category
 * @property string $name
 * @property bool $is_active
 * @property int $sort_order
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * 
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Project[] $projectsAsPhase
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Project[] $projectsAsTeamSetup
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\ProjectDeliverable[] $deliverables
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\ProjectBottleneck[] $bottlenecks
 */
class MasterParameter extends Model
{
    protected $fillable = ['category', 'name', 'is_active', 'sort_order'];

    protected function casts(): array {
        return [
            'is_active' => 'boolean',
            'sort_order' => 'integer'
        ];
    }

    // Relasi untuk cek penggunaan di projects (phase)
    public function projectsAsPhase(): HasMany
    {
        return $this->hasMany(Project::class, 'procurement_phase_id');
    }

    // Relasi untuk cek penggunaan di projects (team setup)
    public function projectsAsTeamSetup(): HasMany
    {
        return $this->hasMany(Project::class, 'team_setup_id');
    }

    // Relasi untuk cek penggunaan di deliverables
    public function deliverables(): HasMany
    {
        return $this->hasMany(ProjectDeliverable::class, 'deliverable_type_id');
    }

    // Relasi untuk cek penggunaan di bottlenecks
    public function bottlenecks(): HasMany
    {
        return $this->hasMany(ProjectBottleneck::class, 'flag_id');
    }
}
