<?php

namespace App\Http\Controllers;

use App\Models\MasterParameter;
use App\Models\MasterDeliverableStatus;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use App\Traits\LogsActivity;

/**
 * Class MasterParameterController
 * 
 * Manages master parameters and deliverable statuses used across the system.
 * 
 * @package App\Http\Controllers
 */
class MasterParameterController extends Controller implements HasMiddleware
{
    use LogsActivity;

    /**
     * Define the middleware for the controller.
     * 
     * @return array
     */
    public static function middleware(): array
    {
        return [
            new Middleware(function ($request, $next) {
                if (!Auth::check() || Auth::user()->role !== 'admin') {
                    abort(403, 'Unauthorized access.');
                }
                return $next($request);
            }),
        ];
    }

    /**
     * Display a listing of master parameters and deliverable statuses.
     * 
     * @return \Inertia\Response
     */
    public function index()
    {
        $categories = ['TEAM_SETUP', 'PHASE', 'BOTTLENECK_FLAG', 'DELIVERABLE_TYPE'];

        // Master parameters (flat array untuk view filter)
        $parameters = MasterParameter::whereIn('category', $categories)
            ->orderBy('category')
            ->orderBy('sort_order')
            ->get()
            ->map(fn($p) => [
                'id'        => (string) $p->id,
                'name'      => $p->name,
                'category'  => $p->category,
                'isActive'  => (bool) $p->is_active,
                'sortOrder' => (int) $p->sort_order,
            ]);

        // Deliverable statuses — tabel terpisah
        $deliverableStatuses = MasterDeliverableStatus::orderBy('sort_order')
            ->get()
            ->map(fn($s) => [
                'id'          => (string) $s->id,
                'name'        => $s->status_name,
                'percent'     => (int) $s->progress_percentage,
                'description' => $s->description,           // ← TAMBAH: expose DB kolom
                'isExcluded'  => (bool) $s->is_excluded,    // ← TAMBAH: expose DB kolom
                'isActive'    => (bool) $s->is_active,
                'sortOrder'   => (int) $s->sort_order,      // ← TAMBAH: expose DB kolom
            ]);

        return Inertia::render('Settings', [
            'parameters'          => $parameters,
            'deliverableStatuses' => $deliverableStatuses,
            'categories'          => $categories,
        ]);
    }

    // ─── MASTER PARAMETER ───
    /**
     * Store a newly created master parameter in storage.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'      => 'required|string|max:255',
            'category'  => 'required|in:TEAM_SETUP,PHASE,BOTTLENECK_FLAG,DELIVERABLE_TYPE',
            'sortOrder' => 'nullable|integer|min:0',
            'isActive'  => 'boolean',
        ]);

        $parameter = MasterParameter::create([
            'name'       => $validated['name'],
            'category'   => $validated['category'],
            'sort_order' => $validated['sortOrder'] ?? 0,
            'is_active'  => $validated['isActive'] ?? true,
        ]);

        $this->logActivity('create_master_parameter', $parameter, null, $parameter->toArray());

        return back()->with('success', 'Parameter berhasil ditambahkan.');
    }

    /**
     * Update the specified master parameter in storage.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\MasterParameter  $parameter
     * @return \Illuminate\Http\RedirectResponse
     */
    public function update(Request $request, MasterParameter $parameter)
    {
        $validated = $request->validate([
            'name'      => 'nullable|string|max:255',
            'category'  => 'prohibited', // ← TIDAK BOLEH ubah kategori (by design)
            'sortOrder' => 'nullable|integer|min:0',
            'isActive'  => 'required|boolean',
        ]);

        $oldValues = $parameter->toArray();
        $parameter->update([
            'name'       => $validated['name'] ?? $parameter->name,
            'sort_order' => $validated['sortOrder'] ?? $parameter->sort_order,
            'is_active'  => $validated['isActive'],
        ]);

        $this->logActivity('update_master_parameter', $parameter, $oldValues, $parameter->fresh()->toArray());

        return back()->with('success', 'Parameter berhasil diperbarui.');
    }

    /**
     * Remove the specified master parameter from storage.
     * 
     * @param  \App\Models\MasterParameter  $parameter
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy(MasterParameter $parameter)
    {
        $isUsed = $parameter->projectsAsPhase()->exists() ||
            $parameter->projectsAsTeamSetup()->exists() ||
            $parameter->deliverables()->exists() ||
            $parameter->bottlenecks()->exists();

        if ($isUsed) {
            return back()->with('error', 'Parameter sedang digunakan, tidak dapat dihapus.');
        }

        $this->logActivity('delete_master_parameter', $parameter, $parameter->toArray());
        $parameter->delete();
        return back()->with('success', 'Parameter berhasil dihapus.');
    }

    // ─── DELIVERABLE STATUS (tabel terpisah, method terpisah) ───
    /**
     * Store a newly created deliverable status in storage.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function storeStatus(Request $request)
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255|unique:master_deliverable_statuses,status_name',
            'percent'     => 'required|integer|min:0|max:100',
            'description' => 'nullable|string|max:500',
            'isExcluded'  => 'boolean',
            'isActive'    => 'boolean',
            'sortOrder'   => 'nullable|integer|min:0',
        ]);

        $status = MasterDeliverableStatus::create([
            'status_name'         => $validated['name'],
            'progress_percentage' => $validated['percent'],
            'description'         => $validated['description'] ?? null,
            'is_excluded'         => $validated['isExcluded'] ?? false,
            'is_active'           => $validated['isActive'] ?? true,
            'sort_order'          => $validated['sortOrder'] ?? 0,
        ]);

        $this->logActivity('create_deliverable_status', $status, null, $status->toArray());

        return back()->with('success', 'Status berhasil ditambahkan.');
    }

    /**
     * Update the specified deliverable status in storage.
     * 
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\MasterDeliverableStatus  $status
     * @return \Illuminate\Http\RedirectResponse
     */
    public function updateStatus(Request $request, MasterDeliverableStatus $status)
    {
        $validated = $request->validate([
            'name'        => 'nullable|string|max:255|unique:master_deliverable_statuses,status_name,' . $status->id,
            'percent'     => 'nullable|integer|min:0|max:100',
            'description' => 'nullable|string|max:500',
            'isExcluded'  => 'boolean',
            'isActive'    => 'required|boolean',
            'sortOrder'   => 'nullable|integer|min:0',
        ]);

        $oldValues = $status->toArray();
        $status->update([
            'status_name'         => $validated['name'] ?? $status->status_name,
            'progress_percentage' => $validated['percent'] ?? $status->progress_percentage,
            'description'         => $validated['description'] ?? $status->description,
            'is_excluded'         => $validated['isExcluded'] ?? $status->is_excluded,
            'is_active'           => $validated['isActive'],
            'sort_order'          => $validated['sortOrder'] ?? $status->sort_order,
        ]);

        $this->logActivity('update_deliverable_status', $status, $oldValues, $status->fresh()->toArray());

        return back()->with('success', 'Status berhasil diperbarui.');
    }

    /**
     * Remove the specified deliverable status from storage.
     * 
     * @param  \App\Models\MasterDeliverableStatus  $deliverableStatus
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroyStatus(MasterDeliverableStatus $deliverableStatus)
    {
        if ($deliverableStatus->deliverables()->exists()) {
            return back()->with('error', 'Status sedang digunakan, tidak dapat dihapus.');
        }

        $this->logActivity('delete_deliverable_status', $deliverableStatus, $deliverableStatus->toArray());
        $deliverableStatus->delete();
        return back()->with('success', 'Status berhasil dihapus.');
    }
}
