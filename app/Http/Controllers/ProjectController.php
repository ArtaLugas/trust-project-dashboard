<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\MasterParameter;
use App\Models\MasterDeliverableStatus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Database\Eloquent\Collection;
use App\Traits\LogsActivity;
use App\Exports\ProjectsExport;
use Maatwebsite\Excel\Facades\Excel;

/**
 * Class ProjectController
 *
 * Handles all project-related operations including CRUD for projects,
 * deliverables, bottlenecks, and weekly updates.
 *
 * @package App\Http\Controllers
 */
class ProjectController extends Controller
{
    use LogsActivity;

    /**
     * Display a listing of projects.
     *
     * @return \Inertia\Response
     */
    public function index()
    {
        $user = Auth::user();

        $projects = Project::query()
            ->with(['procurementPhase:id,name', 'teamSetup:id,name'])
            ->when($user->role !== 'admin', fn($q) => $q->where('user_id', $user->id))
            ->latest()
            ->get()
            ->map(fn($p) => [
                'id'             => (string) $p->id,
                'code'           => $p->project_code,
                'hospitalName'   => $p->hospital_name,
                'location'       => $p->location,
                'projectManager' => $p->project_manager,
                'phaseId'        => (string) $p->procurement_phase_id,
                'phaseName'      => $p->procurementPhase?->name ?? '-',
                'teamSetupId'    => (string) $p->team_setup_id,
                'teamSetupName'  => $p->teamSetup?->name ?? '-',
                'clientPic'      => $p->client_pic,
                'partnerName'    => $p->partner_name,
            ]);

        return Inertia::render('Projects', [
            'projects'   => $projects,
            'phases'     => $this->getMasterParameters('PHASE'),
            'teamSetups' => $this->getMasterParameters('TEAM_SETUP'),
        ]);
    }

    /**
     * Export all projects data to Excel.
     *
     * @return \Symfony\Component\HttpFoundation\BinaryFileResponse
     */
    public function export()
    {
        $user = Auth::user();
        if ($user->role !== 'admin') {
            abort(403, 'Unauthorized access.');
        }

        return Excel::download(new ProjectsExport, 'FMDS_Comprehensive_Report_' . now()->format('Y-m-d') . '.xlsx');
    }

    /**
     * Store a newly created project in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code'           => 'required|string|unique:projects,project_code',
            'hospitalName'   => 'required|string|max:255',
            'location'       => 'required|string|max:255',
            'projectManager' => 'required|string|max:255',
            'phaseId'        => 'required|exists:master_parameters,id',
            'teamSetupId'    => 'required|exists:master_parameters,id',
            'clientPic'      => 'nullable|string|max:255',
            'partnerName'    => 'nullable|string|max:255',
        ]);

        $project = Project::create([
            'project_code'         => $validated['code'],
            'hospital_name'        => $validated['hospitalName'],
            'location'             => $validated['location'],
            'project_manager'      => $validated['projectManager'],
            'procurement_phase_id' => $validated['phaseId'],
            'team_setup_id'        => $validated['teamSetupId'],
            'client_pic'           => $validated['clientPic'] ?? null,
            'partner_name'         => $validated['partnerName'] ?? null,
            'user_id'              => Auth::id(),
        ]);

        $this->logActivity('create_project', $project, null, $project->toArray());

        return redirect()->route('projects.index')->with('success', 'Project berhasil ditambahkan.');
    }

    /**
     * Display the specified project with its sub-resources.
     *
     * @param  \App\Models\Project  $project
     * @return \Inertia\Response
     */
    public function show(Project $project)
    {
        $this->authorizeAccess($project);

        $project->load([
            'deliverables.deliverableType',
            'deliverables.status',
            'bottlenecks.flag',
            'weeklyUpdates',
            'procurementPhase',
            'teamSetup',
            'user:id,name',
        ]);

        return Inertia::render('ProjectDetail', [
            'project'      => $this->formatProjectData($project),
            'deliverables' => $this->formatDeliverables($project->deliverables),
            'bottlenecks'  => $this->formatBottlenecks($project->bottlenecks),
            'updates'      => $this->formatWeeklyUpdates($project->weeklyUpdates),
            'phases'       => $this->getMasterParameters('PHASE'),
            'teamSetups'   => $this->getMasterParameters('TEAM_SETUP'),
            'flags'        => $this->getMasterParameters('BOTTLENECK_FLAG'),
            'types'        => $this->getMasterParameters('DELIVERABLE_TYPE'),
            'statuses'     => $this->getDeliverableStatuses(),
        ]);
    }

    /**
     * Update the specified project in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\RedirectResponse
     */
    public function update(Request $request, Project $project)
    {
        $this->authorizeAccess($project);

        $validated = $request->validate([
            'hospitalName'   => 'required|string|max:255',
            'location'       => 'required|string|max:255',
            'projectManager' => 'required|string|max:255',
            'phaseId'        => 'required|exists:master_parameters,id',
            'teamSetupId'    => 'required|exists:master_parameters,id',
            'clientPic'      => 'nullable|string|max:255',
            'partnerName'    => 'nullable|string|max:255',
        ]);

        $oldValues = $project->toArray();
        $project->update([
            'hospital_name'        => $validated['hospitalName'],
            'location'             => $validated['location'],
            'project_manager'      => $validated['projectManager'],
            'procurement_phase_id' => $validated['phaseId'],
            'team_setup_id'        => $validated['teamSetupId'],
            'client_pic'           => $validated['clientPic'] ?? null,
            'partner_name'         => $validated['partnerName'] ?? null,
        ]);

        $this->logActivity('update_project', $project, $oldValues, $project->fresh()->toArray());

        return back()->with('success', 'Project berhasil diperbarui.');
    }

    /**
     * Remove the specified project and its related data from storage.
     *
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy(Project $project)
    {
        $this->logActivity('delete_project', $project, $project->toArray());

        $project->deliverables()->delete();
        $project->bottlenecks()->delete();
        $project->weeklyUpdates()->delete();
        $project->delete();

        return redirect()->route('projects.index')->with('success', 'Project berhasil dihapus.');
    }

    // =========================================================================
    // 2. DELIVERABLES
    // =========================================================================

    /**
     * Store a newly created deliverable for the project.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\RedirectResponse
     */
    public function storeDeliverable(Request $request, Project $project)
    {
        $this->authorizeAccess($project);
        $deliverable = $project->deliverables()->create($this->validateDeliverable($request));
        $this->logActivity('create_deliverable', $deliverable, null, $deliverable->toArray());
        return back()->with('success', 'Deliverable berhasil ditambahkan.');
    }

    /**
     * Update the specified deliverable in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @param  string  $deliverableId
     * @return \Illuminate\Http\RedirectResponse
     */
    public function updateDeliverable(Request $request, Project $project, string $deliverableId)
    {
        $this->authorizeAccess($project);
        $deliverable = $project->deliverables()->findOrFail($deliverableId);
        $oldValues = $deliverable->toArray();
        $deliverable->update($this->validateDeliverable($request));
        $this->logActivity('update_deliverable', $deliverable, $oldValues, $deliverable->fresh()->toArray());
        return back()->with('success', 'Status deliverable berhasil diperbarui.');
    }

    /**
     * Remove the specified deliverable from storage.
     *
     * @param  \App\Models\Project  $project
     * @param  string  $deliverableId
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroyDeliverable(Project $project, string $deliverableId)
    {
        $this->authorizeAccess($project);
        $deliverable = $project->deliverables()->findOrFail($deliverableId);
        $this->logActivity('delete_deliverable', $deliverable, $deliverable->toArray());
        $deliverable->delete();
        return back()->with('success', 'Deliverable berhasil dihapus.');
    }

    // =========================================================================
    // 3. BOTTLENECKS
    // =========================================================================

    /**
     * Store a newly created bottleneck for the project.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\RedirectResponse
     */
    public function storeBottleneck(Request $request, Project $project)
    {
        $this->authorizeAccess($project);
        $bottleneck = $project->bottlenecks()->create($this->prepareBottleneckData($request));
        $this->logActivity('create_bottleneck', $bottleneck, null, $bottleneck->toArray());
        return back()->with('success', 'Bottleneck berhasil dicatat.');
    }

    /**
     * Update the specified bottleneck in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @param  string  $bottleneckId
     * @return \Illuminate\Http\RedirectResponse
     */
    public function updateBottleneck(Request $request, Project $project, string $bottleneckId)
    {
        $this->authorizeAccess($project);
        $bottleneck = $project->bottlenecks()->findOrFail($bottleneckId);
        $oldValues = $bottleneck->toArray();
        $bottleneck->update($this->prepareBottleneckData($request));
        $this->logActivity('update_bottleneck', $bottleneck, $oldValues, $bottleneck->fresh()->toArray());
        return back()->with('success', 'Bottleneck berhasil diperbarui.');
    }

    public function resolveBottleneck(Request $request, Project $project, string $bottleneckId)
    {
        $this->authorizeAccess($project);
        $bottleneck = $project->bottlenecks()->findOrFail($bottleneckId);
        $oldValues = $bottleneck->toArray();

        $bottleneck->update(['resolved_at' => $bottleneck->resolved_at ? null : now()]);

        $status = $bottleneck->fresh()->resolved_at ? 'resolved' : 'reopened';
        $this->logActivity("{$status}_bottleneck", $bottleneck, $oldValues, $bottleneck->fresh()->toArray());

        $msgStatus = $bottleneck->fresh()->resolved_at ? 'ditandai selesai' : 'dibuka kembali';
        return back()->with('success', "Bottleneck berhasil {$msgStatus}.");
    }

    public function destroyBottleneck(Project $project, string $bottleneckId)
    {
        $this->authorizeAccess($project);
        $project->bottlenecks()->findOrFail($bottleneckId)->delete();
        return back()->with('success', 'Bottleneck berhasil dihapus.');
    }

    // =========================================================================
    // 4. WEEKLY UPDATES
    // =========================================================================

    /**
     * Store a newly created weekly update for the project.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\RedirectResponse
     */
    public function storeWeeklyUpdate(Request $request, Project $project)
    {
        $this->authorizeAccess($project);
        $validated = $this->validateWeeklyUpdate($request);
        $update = $project->weeklyUpdates()->create($validated);
        $this->logActivity('create_weekly_update', $update, null, $update->toArray());

        return back()->with('success', 'Weekly update berhasil ditambahkan.');
    }

    public function updateWeeklyUpdate(Request $request, Project $project, string $updateId)
    {
        $this->authorizeAccess($project);
        $update = $project->weeklyUpdates()->findOrFail($updateId);
        $oldValues = $update->toArray();

        $validated = $this->validateWeeklyUpdate($request, false);
        $update->update($validated);

        $this->logActivity('update_weekly_update', $update, $oldValues, $update->fresh()->toArray());

        return back()->with('success', 'Weekly update berhasil diperbarui.');
    }

    public function destroyWeeklyUpdate(Project $project, string $updateId)
    {
        $this->authorizeAccess($project);
        $update = $project->weeklyUpdates()->findOrFail($updateId);
        $this->logActivity('delete_weekly_update', $update, $update->toArray());
        $update->delete();

        return back()->with('success', 'Weekly update berhasil dihapus.');
    }

    // =========================================================================
    // 5. PRIVATE HELPERS
    // =========================================================================

    private function authorizeAccess(Project $project): void
    {
        $user = Auth::user();
        if ($user->role !== 'admin' && $project->user_id !== $user->id) {
            abort(403, 'Anda tidak memiliki akses ke proyek ini.');
        }
    }

    private function getMasterParameters(string $category)
    {
        return MasterParameter::where('category', $category)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->map(fn($p) => ['id' => (string) $p->id, 'label' => $p->name]);
    }

    private function getDeliverableStatuses()
    {
        return MasterDeliverableStatus::where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->map(fn($s) => [
                'id'      => (string) $s->id,
                'label'   => $s->status_name,
                'percent' => $s->progress_percentage,
                'tone'    => $this->deriveStatusTone($s->status_name),
            ]);
    }

    private function validateDeliverable(Request $request): array
    {
        $validated = $request->validate([
            'typeId'      => 'required|exists:master_parameters,id',
            'description' => 'required|string',
            'pic'         => 'required|string|max:255',
            'date'        => 'required|date',
            'statusId'    => 'required|exists:master_deliverable_statuses,id',
        ]);

        return [
            'deliverable_type_id' => $validated['typeId'],
            'description'         => $validated['description'],
            'pic'                 => $validated['pic'],
            'update_date'         => $validated['date'],
            'status_id'           => $validated['statusId'],
        ];
    }

    private function prepareBottleneckData(Request $request): array
    {
        $validated = $request->validate([
            'description'  => 'required|string',
            'waitingOn'    => 'required|string|max:255',
            'waitingSince' => 'required|date',
            'flagId'       => 'required|exists:master_parameters,id',
            'pic'          => 'required|string|max:255',
            'actionPlan'   => 'nullable|string',
            'isResolved'   => 'boolean',
        ]);

        return [
            'bottleneck_description' => $validated['description'],
            'waiting_on'             => $validated['waitingOn'],
            'waiting_since'          => $validated['waitingSince'],
            'flag_id'                => $validated['flagId'],
            'pic_responsible'        => $validated['pic'],
            'action_plan'            => $validated['actionPlan'] ?? null,
            'resolved_at'            => ($validated['isResolved'] ?? false) ? now() : null,
        ];
    }

    private function validateWeeklyUpdate(Request $request, bool $isStore = true): array
    {
        $rules = [
            'highlight'  => 'required|string',
            'detail'     => 'required|string',
            'nextAction' => 'required|string',
            'risk'       => 'nullable|string|sometimes',  // ← FIX: tambah sometimes
        ];

        if ($isStore) {
            $rules['weekOf'] = 'required|date';
        }

        $validated = $request->validate($rules);

        $data = [
            'weekly_highlight' => $validated['highlight'],
            'detail_update'    => $validated['detail'],
            'next_action'      => $validated['nextAction'],
            'risk_notes'       => $validated['risk'] ?? null,  // ← FIX: pakai null coalescing
        ];

        if ($isStore) {
            $data['week_of'] = $validated['weekOf'];
        }

        return $data;
    }

    private function deriveStatusTone(string $statusName): string
    {
        $name = strtolower($statusName);
        if (str_contains($name, 'not') || str_contains($name, 'belum')) return 'not-started';
        if (str_contains($name, 'block') || str_contains($name, 'halt')) return 'blocked';
        if (str_contains($name, 'submit') || str_contains($name, 'review')) return 'submitted';
        if ((str_contains($name, 'approv') || str_contains($name, 'done') || str_contains($name, 'selesai'))
            && !str_contains($name, 'not')
        ) return 'approved';
        return 'in-progress';
    }

    // --- Formatter Helpers for Show Method ---

    private function formatProjectData(Project $project): array
    {
        return [
            'id'             => (string) $project->id,
            'code'           => $project->project_code,
            'hospitalName'   => $project->hospital_name,
            'location'       => $project->location,
            'projectManager' => $project->project_manager,
            'phaseId'        => (string) $project->procurement_phase_id,
            'phaseName'      => $project->procurementPhase?->name ?? '-',
            'teamSetupId'    => (string) $project->team_setup_id,
            'teamSetupName'  => $project->teamSetup?->name ?? '-',
            'partnerName'    => $project->partner_name,
            'clientPic'      => $project->client_pic,
            'createdAt'      => $project->created_at?->toISOString(),
            'updatedAt'      => $project->updated_at?->toISOString(),
        ];
    }

    private function formatDeliverables(Collection $deliverables)
    {
        return $deliverables->map(fn($d) => [
            'id'          => (string) $d->id,
            'projectId'   => (string) $d->project_id,
            'typeId'      => (string) $d->deliverable_type_id,
            'typeName'    => $d->deliverableType?->name ?? '-',
            'description' => $d->description,
            'pic'         => $d->pic,
            'updateDate'  => $d->update_date?->format('Y-m-d'),
            'statusId'    => (string) $d->status_id,
            'statusName'  => $d->status?->status_name ?? '-',
            'percent'     => $d->status?->progress_percentage ?? 0,
            'notes'       => $d->notes,
        ]);
    }

    private function formatBottlenecks(Collection $bottlenecks)
    {
        return $bottlenecks->map(fn($b) => [
            'id'                    => (string) $b->id,
            'projectId'             => (string) $b->project_id,
            'bottleneckDescription' => $b->bottleneck_description,
            'waitingOn'             => $b->waiting_on,
            'waitingSince'          => optional($b->waiting_since)->format('Y-m-d'),
            'actionPlan'            => $b->action_plan,
            'picResponsible'        => $b->pic_responsible,
            'flagId'                => (string) $b->flag_id,
            'flagName'              => $b->flag?->name ?? '-',
            'resolvedAt'            => optional($b->resolved_at)->format('c'),
            'isResolved'            => $b->resolved_at !== null,
        ]);
    }

    private function formatWeeklyUpdates(Collection $updates)
    {
        return $updates->sortByDesc('week_of')->values()->map(fn($u) => [
            'id'              => (string) $u->id,
            'projectId'       => (string) $u->project_id,
            'createdAt'       => $u->created_at?->format('Y-m-d'),
            'weekOf'          => $u->week_of?->format('Y-m-d') ?? $u->created_at?->format('Y-m-d'),
            'weeklyHighlight' => $u->weekly_highlight,
            'detailUpdate'    => $u->detail_update,
            'nextAction'      => $u->next_action,
            'riskNotes'       => $u->risk_notes,
        ]);
    }
}
