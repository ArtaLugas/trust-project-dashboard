import { useState } from "react";
import { Link, router, Head } from "@inertiajs/react";
import {
  ArrowLeft, Plus, MapPin, Calendar, Users, AlertTriangle,
  TrendingUp, ArrowRight, ShieldAlert, CheckCircle, RotateCcw, Pencil, Share2
} from "lucide-react";
import { PageHeader } from "@/Components/common/PageHeader";
import { PhaseBadge } from "@/Components/projects/PhaseBadge";
import { DeliverableStatusCell } from "@/Components/detail/DeliverableStatusCell";
import { DeliverableFormDialog } from "@/Components/detail/DeliverableFormDialog";
import { BottleneckFormDialog } from "@/Components/detail/BottleneckFormDialog";
import { WeeklyUpdateFormDialog } from "@/Components/detail/WeeklyUpdateFormDialog";
import { Button } from "@/Components/ui/button";
import { Card, CardContent } from "@/Components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/Components/ui/table";
import { Badge } from "@/Components/ui/badge";
import { daysSince, daysUntil, fmtDate, fmtShort, rowAge } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { AppLayout } from "@/Components/layout/AppLayout";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Project {
  id: string;
  code: string;
  hospitalName: string;
  location: string;
  projectManager: string;
  phaseId: string;
  teamSetupId: string;
  partnerName: string | null;
  clientPic: string;
  createdAt: string;
  updatedAt: string;
}

interface Deliverable {
  id: string;
  projectId: string;
  typeId: string;
  description: string;
  pic: string;
  updateDate: string;
  statusId: string;
  notes: string | null;
}

interface Bottleneck {
  id: string;
  projectId: string;
  bottleneckDescription: string;
  waitingOn: string;
  waitingSince: string;
  actionPlan: string;
  picResponsible: string;
  flagId: string;
  resolvedAt: string | null;   // ← TAMBAH
  isResolved: boolean;
}

interface WeeklyUpdate {
  id: string;
  projectId: string;
  createdAt: string;
  weeklyHighlight: string;
  detailUpdate: string;
  nextAction: string;
  riskNotes: string | null;
}

interface MasterItem { id: string; label: string; }
interface Status { id: string; label: string; percent: number; tone: string; }

interface ProjectDetailProps {
  project: Project;
  deliverables: Deliverable[];
  bottlenecks: Bottleneck[];
  updates: WeeklyUpdate[];
  phases: MasterItem[];
  teamSetups: MasterItem[];
  flags: MasterItem[];
  types: MasterItem[];
  statuses: Status[];
}

/**
 * Project Detail Page Component
 *
 * Displays comprehensive information about a specific project, including:
 * - Metadata (Manager, Location, Stakeholders)
 * - Weekly Updates Timeline
 * - Deliverables Table with Progress Tracking
 * - Bottlenecks Tracking with Resolution Status
 *
 * @param {ProjectDetailProps} props - The properties for the project detail page
 */
const ProjectDetail = ({
  project, deliverables, bottlenecks, updates,
  phases, teamSetups, flags, types, statuses,
}: ProjectDetailProps) => {

  const [openD, setOpenD] = useState(false);
  const [openB, setOpenB] = useState(false);
  const [openU, setOpenU] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<WeeklyUpdate | null>(null);
  const [editingBottleneck, setEditingBottleneck] = useState<Bottleneck | null>(null);
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(null);

  // MAPPER (WAJIB biar gak duplikasi logic)
  const mapUpdateToForm = (u: WeeklyUpdate) => ({
    id: u.id,
    highlight: u.weeklyHighlight,
    detail: u.detailUpdate,
    nextAction: u.nextAction,
    risk: u.riskNotes || "",
    weekOf: u.createdAt.split('T')[0], // Mengambil format YYYY-MM-DD dari string ISO
  });

  const teamLabel = teamSetups.find((t) => t.id === project.teamSetupId)?.label ?? "—";

  const completionPct = deliverables.length
    ? Math.round(
        deliverables.reduce((acc, d) => {
          const s = statuses.find((s) => s.id === d.statusId);
          return acc + (s?.percent ?? 0);
        }, 0) / deliverables.length,
      )
    : 0;

  const riskLevel =
    bottlenecks.some((b) => daysSince(b.waitingSince) > 14) ? "High"
    : bottlenecks.some((b) => daysSince(b.waitingSince) > 7) ? "Medium" : "Low";

  const handleShareWhatsApp = () => {
    const activeBottlenecks = bottlenecks.filter(b => !b.isResolved);
    const latestUpdate = updates[0];
    const currentPhase = phases.find((p) => p.id === project.phaseId)?.label ?? "Unknown";

    const deliverablesSummary = deliverables.length > 0
      ? deliverables.map(d => {
          const typeLabel = types.find(t => t.id === d.typeId)?.label ?? "—";
          const statusLabel = statuses.find(s => s.id === d.statusId)?.label ?? "—";
          return `• [${typeLabel}] ${d.description} -> *${statusLabel}* (PIC: ${d.pic})`;
        }).join('\n')
      : "Tidak ada deliverable ditracking.";

    const bottlenecksSummary = activeBottlenecks.length > 0
      ? activeBottlenecks.map(b => {
          const days = daysSince(b.waitingSince);
          return `• *Kendala:* ${b.bottleneckDescription}\n  *Menunggu:* ${b.waitingOn} (${days} hari)\n  *Rencana:* ${b.actionPlan}\n  *PIC:* ${b.picResponsible}`;
        }).join('\n\n')
      : "Tidak ada bottleneck aktif.";

    const message = `*LAPORAN KOMPREHENSIF PROYEK*
*${project.hospitalName}*
-------------------------
*Identitas Proyek:*
• Kode: ${project.code}
• Lokasi: ${project.location}
• PM: ${project.projectManager}
• PIC Client: ${project.clientPic}
• Partner: ${project.partnerName ?? "Direct"}

*Status Saat Ini:*
• Fase: ${currentPhase}
• Progres: ${completionPct}%
• Risk Level: ${riskLevel}
• Terakhir Update: ${fmtDate(project.updatedAt)}

-------------------------
*Weekly Highlight (${latestUpdate ? fmtShort(latestUpdate.createdAt) : '-'}):*
${latestUpdate ? `*${latestUpdate.weeklyHighlight}*\n_${latestUpdate.detailUpdate}_` : 'Belum ada update.'}

*Daftar Deliverables:*
${deliverablesSummary}

*Bottleneck & Kendala:*
${bottlenecksSummary}

-------------------------
*Rencana Tindak Lanjut:*
${latestUpdate?.nextAction ? `• ${latestUpdate.nextAction}` : '-'}

_Laporan dihasilkan via Project Dashboard_`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      <Head title={project.hospitalName} />
      <Link href="/projects" className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="mr-1 h-3 w-3" /> Back to projects
      </Link>

      <PageHeader
        eyebrow={project.code}
        title={project.hospitalName}
        description={`Procurement project · ${project.location}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="border-green-600 text-green-600 hover:bg-green-50"
              onClick={handleShareWhatsApp}
            >
              <Share2 className="mr-1.5 h-4 w-4" /> Share Report
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setEditingUpdate(null);
                setOpenU(true);
              }}
            >
              <Plus className="mr-1.5 h-4 w-4" /> Add Update
            </Button>
            <Button variant="outline" onClick={() => setOpenB(true)}>
              <Plus className="mr-1.5 h-4 w-4" /> Add Bottleneck
            </Button>
            <Button
                onClick={() => {
                  setEditingDeliverable(null);
                  setOpenD(true);
                }}
              >
              <Plus className="mr-1.5 h-4 w-4" /> Add Deliverable
            </Button>
          </div>
        }
      />

      {/* Metadata band */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
        <MetaCard label="Core Identity" icon={MapPin}>
          <Field k="Code" v={<span className="font-mono">{project.code}</span>} />
          <Field k="Hospital" v={project.hospitalName} />
          <Field k="Location" v={project.location} />
          <Field k="Manager" v={project.projectManager} />
          <div className="pt-1">
            <PhaseBadge phaseName={phases.find((p) => p.id === project.phaseId)?.label ?? "Unknown"} />
          </div>
        </MetaCard>

        <MetaCard label="Stakeholders" icon={Users}>
          <Field k="Client PIC" v={project.clientPic} />
          <Field k="Partner" v={project.partnerName ?? "Direct"} />
          <div className="pt-2 text-[10px] text-muted-foreground italic">
            Last updated: {fmtDate(project.updatedAt)}
          </div>
        </MetaCard>

        <MetaCard label="Progress" icon={TrendingUp}>
          <Field k="Deliverables" v={`${deliverables.length} tracked`} />
          <Field k="Completion" v={
            <div className="flex items-center gap-2 w-full">
              <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${completionPct}%` }} />
              </div>
              <span className="text-xs font-semibold tabular-nums">{completionPct}%</span>
            </div>
          } />
          <Field k="Open Bottlenecks" v={<span className="font-semibold tabular-nums">{bottlenecks.length}</span>} />
          <Field k="Risk Level" v={
            <Badge className={cn(
              "border-transparent",
              riskLevel === "High" ? "bg-status-blocked text-status-blocked-foreground"
              : riskLevel === "Medium" ? "bg-phase-delivery text-phase-delivery-foreground"
              : "bg-phase-closed text-phase-closed-foreground",
            )}>{riskLevel}</Badge>
          } />
        </MetaCard>

        <MetaCard label="Team Setup" icon={Users}>
          <Field k="Configuration" v={teamLabel} />
        </MetaCard>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-card border border-border h-auto p-1">
          <TabsTrigger value="overview">Overview &amp; Weekly Updates</TabsTrigger>
          <TabsTrigger value="deliverables">
            Deliverables <span className="ml-1.5 text-[10px] tabular-nums text-muted-foreground">{deliverables.length}</span>
          </TabsTrigger>
          <TabsTrigger value="bottlenecks">
            Bottlenecks <span className="ml-1.5 text-[10px] tabular-nums text-muted-foreground">{bottlenecks.length}</span>
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="mt-5">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-sm font-medium mb-4">Weekly Updates Timeline</h3>
              {updates.length === 0 ? (
                <p className="text-sm text-muted-foreground">No updates yet.</p>
              ) : (
                <ol className="relative border-l border-border ml-3 space-y-6">
                  {updates.map((u) => (
                    <li key={u.id} className="ml-6">
                      <span className="absolute -left-[7px] h-3.5 w-3.5 rounded-full bg-primary ring-4 ring-background" />

                      <div className="flex items-center justify-between mb-1">
                        <time className="text-[11px] text-muted-foreground">
                          {fmtShort(u.createdAt)}
                        </time>

                        <div className="flex gap-1">
                          {/* EDIT */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingUpdate(u);
                              setOpenU(true);
                            }}
                          >
                            Edit
                          </Button>

                          {/* DELETE */}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm("Hapus update ini?")) {
                                router.delete(
                                  `/projects/${project.id}/weekly-updates/${u.id}`,
                                  { preserveScroll: true }
                                );
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>

                      <h4 className="font-semibold">{u.weeklyHighlight}</h4>
                      <p className="text-sm text-muted-foreground">{u.detailUpdate}</p>

                      <div className="text-xs text-primary mt-1">
                        → {u.nextAction}
                      </div>

                      {u.riskNotes && (
                        <div className="text-xs bg-red-100 p-2 mt-2 rounded">
                          {u.riskNotes}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* DELIVERABLES */}
        <TabsContent value="deliverables" className="mt-5">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>PIC</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status / Progress</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deliverables.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                      No deliverables yet.
                    </TableCell>
                  </TableRow>
                )}
                {deliverables.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="text-xs text-muted-foreground">
                      {types.find((t) => t.id === d.typeId)?.label ?? "—"}
                    </TableCell>
                    <TableCell className="font-medium">{d.description}</TableCell>
                    <TableCell>{d.pic}</TableCell>
                    <TableCell className="text-xs tabular-nums">{fmtDate(d.updateDate)}</TableCell>
                    <TableCell>
                      <DeliverableStatusCell statusId={d.statusId} statuses={statuses} />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingDeliverable(d);
                            setOpenD(true);
                          }}
                        >
                          Edit
                        </Button>

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            router.delete(
                              `/projects/${project.id}/deliverables/${d.id}`,
                              { preserveScroll: true }
                            );
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* BOTTLENECKS */}
        <TabsContent value="bottlenecks" className="mt-5">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Status</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Waiting On</TableHead>
                  <TableHead>Waiting Since</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Action Plan</TableHead>
                  <TableHead>PIC</TableHead>
                  <TableHead>Flag</TableHead>
                  <TableHead className="w-[100px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bottlenecks.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                      No bottlenecks logged.
                    </TableCell>
                  </TableRow>
                )}
                {bottlenecks.map((b) => {
                  const age = rowAge(b.waitingSince);
                  const days = daysSince(b.waitingSince);
                  return (
                    <TableRow
                      key={b.id}
                      className={cn(
                        b.isResolved ? "bg-emerald-50/60 hover:bg-emerald-50/80 transition-colors" :
                        age === "danger" ? "bg-row-danger hover:bg-row-danger" :
                        "bg-row-warn hover:bg-row-warn" // Default Kuning untuk semua bottleneck yang masih Open
                      )}
                    >
                      <TableCell>
                        {b.isResolved ? (
                          <Badge className="bg-green-100 text-green-700 border-green-200 gap-1">
                            <CheckCircle className="h-3 w-3" /> Resolved
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-amber-600 border-amber-300 gap-1">
                            <AlertTriangle className="h-3 w-3" /> Open
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className={cn("max-w-[260px]", b.isResolved && "line-through text-muted-foreground")}>{b.bottleneckDescription}</TableCell>
                      <TableCell>{b.waitingOn}</TableCell>
                      <TableCell className="text-xs tabular-nums">{fmtDate(b.waitingSince)}</TableCell>
                      <TableCell>
                        {!b.isResolved && (
                          <span className={cn(
                            "inline-flex items-center gap-1 text-xs font-semibold tabular-nums",
                            age === "danger" && "text-destructive",
                            age === "warn" && "text-status-blocked-foreground",
                          )}>
                            {age !== "ok" && <AlertTriangle className="h-3 w-3" />}
                            {days}d
                          </span>
                        )}
                        {b.isResolved && (
                          <span className="text-xs text-muted-foreground">
                            Resolved {fmtDate(b.resolvedAt!)}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className={cn("text-sm text-muted-foreground max-w-[260px]", b.isResolved && "line-through")}>
                        {b.actionPlan}
                      </TableCell>
                      <TableCell>{b.picResponsible}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[11px]">
                          {flags.find((f) => f.id === b.flagId)?.label ?? "—"}
                        </Badge>
                      </TableCell>
                      {/* Action: Resolve/Unresolve */}
                      <TableCell className="text-right">
                        <div className="flex items-center gap-1">

                          {/* Resolve toggle */}
                          <Button
                            size="sm"
                            variant={b.isResolved ? "ghost" : "outline"}
                            className={cn(
                              "h-7 text-xs",
                              b.isResolved
                                ? "text-amber-600 hover:text-amber-700"
                                : "text-green-600 hover:text-green-700 border-green-200"
                            )}
                            onClick={() => {
                              router.patch(
                                `/projects/${project.id}/bottlenecks/${b.id}/resolve`,
                                {},
                                { preserveScroll: true }
                              );
                            }}
                          >
                            {b.isResolved ? (
                              <><RotateCcw className="mr-1 h-3 w-3" /> Reopen</>
                            ) : (
                              <><CheckCircle className="mr-1 h-3 w-3" /> Resolve</>
                            )}
                          </Button>

                          {/* Edit */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingBottleneck(b);
                              setOpenB(true);
                            }}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>

                          {/* Delete */}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm("Yakin hapus bottleneck ini?")) {
                                router.delete(
                                  `/projects/${project.id}/bottlenecks/${b.id}`,
                                  { preserveScroll: true }
                                );
                              }
                            }}
                          >
                            Delete
                          </Button>

                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs — pass master data as props */}
      <DeliverableFormDialog
        open={openD}
        onOpenChange={(o) => {
          setOpenD(o);
          if (!o) setEditingDeliverable(null); // reset saat close
        }}
        projectId={project.id}
        types={types}
        statuses={statuses}
        editData={
          editingDeliverable
            ? {
                id: editingDeliverable.id,
                typeId: editingDeliverable.typeId,
                description: editingDeliverable.description,
                pic: editingDeliverable.pic,
                date: editingDeliverable.updateDate,
                statusId: editingDeliverable.statusId,
              }
            : undefined
        }
      />
      <BottleneckFormDialog
        open={openB}
        onOpenChange={setOpenB}
        projectId={project.id}
        flags={flags}
        // Mapping terjadi di sini, mengonversi Bottleneck -> editData interface
        editData={
          editingBottleneck
            ? {
                id: editingBottleneck.id,
                description: editingBottleneck.bottleneckDescription, // Mapping
                waitingOn: editingBottleneck.waitingOn,
                waitingSince: editingBottleneck.waitingSince,
                actionPlan: editingBottleneck.actionPlan || "", // Fallback jika null
                pic: editingBottleneck.picResponsible,                // Mapping
                flagId: editingBottleneck.flagId,
                isResolved: editingBottleneck.isResolved,
              }
            : undefined
        }
      />
      <WeeklyUpdateFormDialog
        open={openU}
        onOpenChange={(o) => {
          setOpenU(o);
          if (!o) setEditingUpdate(null); // reset saat close
        }}
        projectId={project.id}
        editData={editingUpdate ? mapUpdateToForm(editingUpdate) : undefined}
      />
    </>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const MetaCard = ({
  label, icon: Icon, children,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) => (
  <Card>
    <CardContent className="p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</h3>
      </div>
      <div className="space-y-2">{children}</div>
    </CardContent>
  </Card>
);

const Field = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-3 text-sm">
    <span className="text-xs text-muted-foreground shrink-0 pt-0.5">{k}</span>
    <span className="text-right text-foreground min-w-0">{v}</span>
  </div>
);

ProjectDetail.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default ProjectDetail;
