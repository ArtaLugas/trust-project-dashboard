<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MasterDeliverableStatus extends Model
{
    protected $fillable = ['status_name', 'progress_percentage', 'description', 'is_excluded', 'is_active', 'sort_order'];

    protected function casts(): array {
        return [
            'progress_percentage' => 'integer',
            'is_excluded' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer'
        ];
    }

    public function deliverables()
    {
        return $this->hasMany(ProjectDeliverable::class, 'status_id');
    }
}