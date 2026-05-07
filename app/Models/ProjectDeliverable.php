<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Class ProjectDeliverable
 * 
 * @property int $id
 * @property int $project_id
 * @property int $deliverable_type_id
 * @property string $description
 * @property int $status_id
 * @property \Illuminate\Support\Carbon $update_date
 * @property string $pic
 * @property string|null $notes
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * 
 * @property-read \App\Models\Project $project
 * @property-read \App\Models\MasterParameter $deliverableType
 * @property-read \App\Models\MasterDeliverableStatus $status
 */
class ProjectDeliverable extends Model
{
    protected $fillable = [
        'project_id', 'deliverable_type_id', 'description', 
        'status_id', 'update_date', 'pic', 'notes'
    ];

    protected function casts(): array {
        return [
            'update_date' => 'date',
        ];
    }

    public function project(): BelongsTo {
        return $this->belongsTo(Project::class);
    }

    public function deliverableType(): BelongsTo {
        return $this->belongsTo(MasterParameter::class, 'deliverable_type_id');
    }

    public function status(): BelongsTo {
        return $this->belongsTo(MasterDeliverableStatus::class, 'status_id');
    }
}