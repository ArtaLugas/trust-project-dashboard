<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Class ProjectBottleneck
 * 
 * @property int $id
 * @property int $project_id
 * @property string $bottleneck_description
 * @property string $waiting_on
 * @property \Illuminate\Support\Carbon $waiting_since
 * @property int $flag_id
 * @property string|null $action_plan
 * @property string $pic_responsible
 * @property \Illuminate\Support\Carbon|null $resolved_at
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * 
 * @property-read \App\Models\Project $project
 * @property-read \App\Models\MasterParameter $flag
 */
class ProjectBottleneck extends Model
{
    protected $fillable = [
        'project_id', 'bottleneck_description', 'waiting_on', 
        'waiting_since', 'flag_id', 'action_plan', 'pic_responsible', 'resolved_at'
    ];

    protected function casts(): array {
        return [
            'waiting_since' => 'date',
            'resolved_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo {
        return $this->belongsTo(Project::class);
    }

    public function flag(): BelongsTo {
        return $this->belongsTo(MasterParameter::class, 'flag_id');
    }
}