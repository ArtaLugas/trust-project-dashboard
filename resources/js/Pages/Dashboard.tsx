import { Link, Head } from "@inertiajs/react";
import { ArrowRight, FolderKanban, AlertTriangle, CheckCircle2, Activity, TrendingUp } from "lucide-react";
import { PageHeader } from "@/Components/common/PageHeader";
import { Card, CardContent } from "@/Components/ui/card";
import { PhaseBadge } from "@/Components/projects/PhaseBadge";
import { cn } from "@/lib/utils";
import { AppLayout } from "@/Components/layout/AppLayout";

interface DashboardProps {
    auth: any;
    kpis: {
        totalProjects: number;
        openBottlenecks: number;
        dueThisWeek: number;
        avgCompletion: number;
    };
    phaseBreakdown: {
        id: number;
        label: string;
        count: number;
    }[];
    recentUpdates: {
        id: number;
        weekOf: string;
        highlight: string;
        detail: string;
        project: {
            hospitalName: string;
            phaseId: number;
            phaseName: string;
        };
    }[];
}

/**
 * Dashboard Component
 * 
 * The main landing page for authenticated users. Provides a high-level overview
 * of project metrics, phase distribution, and recent activity.
 * 
 * @param {DashboardProps} props - The properties for the dashboard
 */
export default function Dashboard({ auth, kpis, phaseBreakdown, recentUpdates }: DashboardProps) {
    
    // Perhitungan maxPhase tetap di client untuk keperluan visualisasi Bar
    const maxPhase = Math.max(1, ...phaseBreakdown.map((p) => p.count));

    // Helper format tanggal sederhana
    const fmtShort = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
    };

    return (
        <>
            <Head title="Dashboard" />
            
            <div className="py-2">
                <PageHeader
                    eyebrow="FMDS Monitoring"
                    title="Field Operations Overview"
                    description="Monitor project health through deliverable status, weekly progress, and bottleneck alerts."
                />

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4 mb-8">
                    <KpiCard label="Total Projects" value={kpis.totalProjects} icon={FolderKanban} tone="indigo" />
                    <KpiCard label="Active Bottlenecks" value={kpis.openBottlenecks} icon={AlertTriangle} tone="amber" />
                    <KpiCard label="Deliverables Due This Week" value={kpis.dueThisWeek} icon={Activity} tone="blue" />
                    <KpiCard label="Avg Completion" value={`${kpis.avgCompletion}%`} icon={CheckCircle2} tone="green" />
                </div>

                <div className="grid gap-8 lg:grid-cols-3">
                    <Card className="lg:col-span-1 border-slate-200/60 shadow-sm bg-slate-50/30">
                        <CardContent className="p-6">
                            <h3 className="text-sm font-bold text-slate-800 mb-5">Projects by Phase</h3>
                            <ul className="space-y-5">
                                {phaseBreakdown.map((p) => (
                                    <li key={p.id}>
                                        <div className="flex items-center justify-between text-[13px] mb-1.5">
                                            <span className="text-slate-700 font-semibold">{p.label}</span>
                                            <span className="text-slate-500 font-medium tabular-nums">{p.count}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-slate-200/60 overflow-hidden">
                                            <div
                                                className="h-full bg-indigo-600 shadow-sm rounded-full transition-all"
                                                style={{ width: `${(p.count / maxPhase) * 100}%` }}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2 border-slate-200/60 shadow-sm bg-slate-50/30">
                        <CardContent className="p-6">
                            <div className="mb-5 flex items-center justify-between">
                                <h3 className="text-sm font-bold text-slate-800">Recent Weekly Updates</h3>
                                <Link href="/projects" className="text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/80 px-2.5 py-1.5 rounded-md font-semibold inline-flex items-center transition-colors">
                                    Browse projects <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <ul className="divide-y divide-slate-100/80">
                                {recentUpdates.length === 0 ? (
                                    <li className="py-4 text-sm text-slate-500 text-center">Belum ada update minggu ini.</li>
                                ) : (
                                    recentUpdates.map((u) => (
                                        <li key={u.id} className="py-3.5 first:pt-0 last:pb-0 hover:bg-slate-50/50 transition-colors -mx-2 px-2 rounded-lg">
                                            <div className="flex items-start gap-4">
                                                <div className="text-[11px] font-bold text-indigo-600 tabular-nums w-14 pt-0.5">
                                                    {fmtShort(u.weekOf)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2.5 mb-1">
                                                        <p className="text-sm font-bold text-slate-900 truncate">{u.highlight}</p>
                                                        {u.project && <PhaseBadge phaseName={u.project.phaseName} />}
                                                    </div>
                                                    <p className="text-[13px] text-slate-600 truncate">
                                                        <span className="font-semibold text-slate-800">{u.project?.hospitalName}</span> · {u.detail}
                                                    </p>
                                                </div>
                                            </div>
                                        </li>
                                    ))
                                )}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

// Komponen Card dipertahankan, sesuaikan warnanya jika diperlukan dengan Tailwind bawaan Laravel
const toneClass: Record<string, string> = {
    indigo: "bg-indigo-100/80 text-indigo-700 ring-1 ring-indigo-200/50",
    amber: "bg-amber-100/80 text-amber-700 ring-1 ring-amber-200/50",
    blue: "bg-sky-100/80 text-sky-700 ring-1 ring-sky-200/50",
    green: "bg-emerald-100/80 text-emerald-700 ring-1 ring-emerald-200/50",
};

const KpiCard = ({ label, value, icon: Icon, tone }: any) => (
    <Card className="border-slate-200/60 shadow-sm bg-slate-50/50 hover:shadow-md transition-shadow duration-200">
        <CardContent className="p-5 flex items-start justify-between">
            <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5">{label}</p>
                <p className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">{value}</p>
            </div>
            <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl shadow-sm", toneClass[tone])}>
                <Icon className="h-5 w-5" />
            </div>
        </CardContent>
    </Card>
);

// Tambahkan ini untuk memastikan layout digunakan jika app.tsx gagal menginjeksi
Dashboard.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
