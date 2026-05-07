<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectBottleneck;
use App\Models\ProjectDeliverable;
use App\Models\ProjectWeeklyUpdate;
use App\Models\MasterParameter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

/**
 * Class DashboardController
 * 
 * Provides aggregated data and KPIs for the application dashboard.
 * 
 * @package App\Http\Controllers
 */
class DashboardController extends Controller
{
    /**
     * Display the application dashboard with KPIs and recent updates.
     * 
     * @return \Inertia\Response|\Illuminate\Http\RedirectResponse
     */
    public function index()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect()->route('login');
        }

        if ($user->role === 'admin') {
            $projectQuery = Project::query();
        } else {
            $projectQuery = Project::where('user_id', $user->id);
        }

        $projectIdsQuery = (clone $projectQuery)->select('id');

        // 2. Kalkulasi KPI (Ekuivalen dengan kpis di useMemo)
        $totalProjects = (clone $projectQuery)->count();
        $openBottlenecks = ProjectBottleneck::whereIn('project_id', $projectIdsQuery)
            ->whereNull('resolved_at')
            ->count();

        $dueThisWeek = ProjectDeliverable::whereIn('project_id', $projectIdsQuery)
            ->whereBetween('update_date', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()])
            ->count();

        // Menghitung rata-rata progress dengan melakukan join ke tabel master status, abaikan yang N/A (is_excluded)
        $avgCompletion = round(
            ProjectDeliverable::whereIn('project_id', $projectIdsQuery)
                ->join('master_deliverable_statuses', 'project_deliverables.status_id', '=', 'master_deliverable_statuses.id')
                ->where('master_deliverable_statuses.is_excluded', false)
                ->selectRaw('AVG(master_deliverable_statuses.progress_percentage)')
                ->value('avg')
        );

        // 3. Kalkulasi Phase Breakdown
        $phaseCounts = (clone $projectQuery)
            ->select('procurement_phase_id')
            ->selectRaw('count(*) as aggregate')
            ->groupBy('procurement_phase_id')
            ->get()
            ->pluck('aggregate', 'procurement_phase_id');

        $phases = MasterParameter::where('category', 'PHASE')->where('is_active', true)->orderBy('sort_order')->get();
        $phaseBreakdown = $phases->map(function ($phase) use ($phaseCounts) {
            return [
                'id' => $phase->id,
                'label' => $phase->name,
                'count' => $phaseCounts[$phase->id] ?? 0,
            ];
        });

        // 4. Recent Updates (5 Terakhir)
        $recentUpdates = ProjectWeeklyUpdate::whereIn('project_id', $projectIdsQuery)
            ->where('created_at', '>=', now()->subDays(7))
            ->with(['project' => function ($q) {
                $q->select('id', 'hospital_name', 'procurement_phase_id')->with('procurementPhase');
            }])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($update) {
                // Memformat data agar mudah dibaca oleh React
                return [
                    'id' => $update->id,
                    'weekOf' => $update->created_at->format('Y-m-d'),
                    'highlight' => $update->weekly_highlight,
                    'detail' => $update->detail_update,
                    'project' => [
                        'hospitalName' => $update->project->hospital_name,
                        'phaseId' => $update->project->procurement_phase_id,
                        'phaseName' => $update->project->procurementPhase->name ?? 'Unknown',
                    ]
                ];
            });

        // 5. Lempar data matang ke Inertia React
        return Inertia::render('Dashboard', [
            'kpis' => [
                'totalProjects' => $totalProjects,
                'openBottlenecks' => $openBottlenecks,
                'dueThisWeek' => $dueThisWeek,
                'avgCompletion' => round($avgCompletion ?? 0),
            ],
            'phaseBreakdown' => $phaseBreakdown,
            'recentUpdates' => $recentUpdates,
        ]);
    }
}
