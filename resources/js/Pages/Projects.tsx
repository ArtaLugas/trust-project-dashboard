import { useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { Plus, ArrowRight, Search, Download } from "lucide-react";
import { PageHeader } from "@/Components/common/PageHeader";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { AppLayout } from "@/Components/layout/AppLayout";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/Components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/Components/ui/table";
import { Card } from "@/Components/ui/card";
import { PhaseBadge } from "@/Components/projects/PhaseBadge";
import { ProjectFormDialog } from "@/Components/projects/ProjectFormDialog";
import { useSearch } from "@/hooks/useSearch";

// ─── INTERFACES ───
interface ProjectItem {
  id: string;
  code: string;
  hospitalName: string;
  location: string;
  projectManager: string;
  phaseId: string;
  phaseName: string;
  teamSetupId: string;
  clientPic?: string;
  partnerName?: string;
}

interface Phase {
  id: string;
  label: string;
}

/**
 * Projects Page Component
 *
 * Displays a searchable and filterable table of all hospital procurement projects.
 * Includes functionality to add, edit, and delete projects.
 *
 * @param {Object} props
 * @param {ProjectItem[]} props.projects - List of projects from the backend
 * @param {Phase[]} props.phases - Procurement phases for filtering and forms
 * @param {Phase[]} props.teamSetups - Team setup options for forms
 */
const Projects = ({ projects, phases, teamSetups }: {
  projects: ProjectItem[],
  phases: Phase[],
  teamSetups: Phase[]
}) => {
  // Ambil data auth dari shared props Inertia
  const { auth } = usePage<any>().props;
  const isSuperAdmin = auth.user?.role === 'admin'; // Sesuaikan jika string role Anda adalah 'super admin'

  const { query, setQuery } = useSearch();
  const [phaseFilter, setPhaseFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [open, setOpen] = useState(false);

  const locations = useMemo(
    () => Array.from(new Set(projects.map((p) => p.location))).sort(),
    [projects],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (phaseFilter !== "all" && p.phaseId !== phaseFilter) return false;
      if (locationFilter !== "all" && p.location !== locationFilter) return false;
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.hospitalName.toLowerCase().includes(q) ||
        p.projectManager.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [projects, query, phaseFilter, locationFilter]);

  const handleEdit = (project: ProjectItem) => {
    setEditingProject(project);
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Yakin ingin menghapus project ini?")) return;

    router.delete(`/projects/${id}`, {
      preserveScroll: true,
    });
  };

  const handleExportExcel = () => {
    // Mengarahkan ke route backend yang menangani export excel
    // Menggunakan window.location agar browser menangani download file secara langsung
    if (confirm("Unduh semua data project ke format Excel?")) {
      window.location.href = route('projects.export');
    }
  };

  return (
    <div>
      <Head title="Projects" />
      <PageHeader
        eyebrow="Procurement"
        title="Projects"
        description="All hospital procurement engagements across regions."
        actions={
          <div className="flex flex-wrap gap-2">
            {isSuperAdmin && (
              <Button
                variant="outline"
                className="border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                onClick={handleExportExcel}
              >
                <Download className="mr-2 h-4 w-4" /> Export Excel
              </Button>
            )}
            <Button
              onClick={() => {
                setEditingProject(null);
                setOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Project
            </Button>
          </div>
        }
      />

      <Card className="p-4 mb-6 border-slate-200/60 shadow-sm bg-slate-50/50">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search code, hospital, manager…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 bg-background border-slate-200 focus:border-indigo-500 transition-colors"
            />
          </div>
          <Select value={phaseFilter} onValueChange={setPhaseFilter}>
            <SelectTrigger><SelectValue placeholder="All phases" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All phases</SelectItem>
              {phases.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger><SelectValue placeholder="All locations" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((l) => (
                <SelectItem key={l} value={l}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden border-slate-200/60 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead className="w-[140px] font-bold text-slate-800">Project Code</TableHead>
              <TableHead className="font-bold text-slate-800">Hospital Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Project Manager</TableHead>
              <TableHead>Procurement Phase</TableHead>
              <TableHead className="w-[140px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-sm text-muted-foreground">
                  No projects match your filters.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((p) => (
              <TableRow key={p.id} className="hover:bg-slate-50/80 transition-colors">
                <TableCell className="font-mono text-[11px] font-bold text-indigo-600">{p.code}</TableCell>
                <TableCell className="font-semibold text-slate-900">{p.hospitalName}</TableCell>
                <TableCell className="text-slate-600 text-sm">{p.location}</TableCell>
                <TableCell className="text-sm font-medium">{p.projectManager}</TableCell>
                <TableCell><PhaseBadge phaseName={p.phaseName} /></TableCell>
                <TableCell className="text-right flex justify-end gap-2">
                  {/* EDIT */}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(p)}
                  >
                    Edit
                  </Button>

                  {/* DELETE */}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(p.id)}
                  >
                    Delete
                  </Button>

                  {/* VIEW */}
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="text-indigo-600 hover:text-indigo-700"
                  >
                    <Link href={`/projects/${p.id}`}>
                      View <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <ProjectFormDialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) setEditingProject(null);
        }}
        phases={phases}
        teamSetups={teamSetups}
        project={editingProject}
      />
    </div>
  );
};

// ✅ PASTIKAN INI ADA — default export untuk Inertia
Projects.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
export default Projects;
