<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Class Project
 * 
 * @property int $id
 * @property string $project_code
 * @property string $hospital_name
 * @property string $location
 * @property string $project_manager
 * @property int $procurement_phase_id
 * @property int $team_setup_id
 * @property string|null $partner_name
 * @property string|null $client_pic
 * @property int $user_id
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * 
 * @property-read \App\Models\MasterParameter $procurementPhase
 * @property-read \App\Models\MasterParameter $teamSetup
 * @property-read \App\Models\User $user
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\ProjectDeliverable[] $deliverables
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\ProjectBottleneck[] $bottlenecks
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\ProjectWeeklyUpdate[] $weeklyUpdates
 */
class Project extends Model
{
    protected $fillable = [
        'project_code',
        'hospital_name',
        'location',
        'project_manager',
        'procurement_phase_id',
        'team_setup_id',
        'partner_name',
        'client_pic',
        'user_id',
    ];

    // Tidak ada casts untuk date (karena tidak ada date fields)

    public function procurementPhase(): BelongsTo
    {
        return $this->belongsTo(MasterParameter::class, 'procurement_phase_id');
    }

    public function teamSetup(): BelongsTo
    {
        return $this->belongsTo(MasterParameter::class, 'team_setup_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function deliverables(): HasMany
    {
        return $this->hasMany(ProjectDeliverable::class);
    }

    public function bottlenecks(): HasMany
    {
        return $this->hasMany(ProjectBottleneck::class);
    }

    public function weeklyUpdates(): HasMany
    {
        return $this->hasMany(ProjectWeeklyUpdate::class);
    }
}