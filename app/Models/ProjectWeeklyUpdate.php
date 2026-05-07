<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Class ProjectWeeklyUpdate
 * 
 * @property int $id
 * @property int $project_id
 * @property \Illuminate\Support\Carbon $week_of
 * @property string $weekly_highlight
 * @property string $detail_update
 * @property string $next_action
 * @property string|null $risk_notes
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * 
 * @property-read \App\Models\Project $project
 */
class ProjectWeeklyUpdate extends Model
{
    protected $fillable = [
        'project_id', 'week_of', 'weekly_highlight', 'detail_update',
        'next_action', 'risk_notes'
    ];

    protected function casts(): array {
        return [
            'week_of' => 'date',
        ];
    }

    public function project(): BelongsTo {
        return $this->belongsTo(Project::class);
    }
}