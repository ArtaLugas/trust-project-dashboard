import { useState } from "react";
import { Plus, Pencil, X, Check, Trash2 } from "lucide-react";
import { Head, router } from "@inertiajs/react";
import { PageHeader } from "@/Components/common/PageHeader";
import { Button } from "@/Components/ui/button";
import { AppLayout } from "@/Components/layout/AppLayout";
import { Card, CardContent } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Switch } from "@/Components/ui/switch";
import { Textarea } from "@/Components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/Components/ui/table";
import { cn } from "@/lib/utils";
import { error } from "console";

// ─── TYPES ───
type ParamCategory = "TEAM_SETUP" | "PHASE" | "BOTTLENECK_FLAG" | "DELIVERABLE_TYPE";
type StatusCategory = "deliverable_status";
type CategoryKey = ParamCategory | StatusCategory;

interface ParameterItem {
  id: string;
  name: string;
  category: ParamCategory;
  isActive: boolean;
  sortOrder: number;
}

interface StatusItem {
  id: string;
  name: string;
  percent: number;
  description: string | null;
  isExcluded: boolean;
  isActive: boolean;
  sortOrder: number;
}

interface SettingsProps {
  parameters: ParameterItem[];
  deliverableStatuses: StatusItem[];
  categories: CategoryKey[];
}

// ─── CATEGORY CONFIG ───
const categoryDefinitions: { key: CategoryKey; label: string; description: string }[] = [
  { key: "PHASE", label: "Phases", description: "Procurement lifecycle stages" },
  { key: "TEAM_SETUP", label: "Team Setups", description: "Project team configurations" },
  { key: "BOTTLENECK_FLAG", label: "Bottleneck Flags", description: "Categorize blockers" },
  { key: "DELIVERABLE_TYPE", label: "Deliverable Types", description: "Categories of deliverables" },
  { key: "deliverable_status", label: "Deliverable Statuses", description: "Status labels and progress %" },
];

// ─── MAIN COMPONENT ───
const Settings = ({ parameters, deliverableStatuses }: SettingsProps) => {
  const [active, setActive] = useState<CategoryKey>("PHASE");
  const current = categoryDefinitions.find((c) => c.key === active)!;

  return (
    <div>
      <Head title="Master Settings" />
      <PageHeader
        eyebrow="Administration"
        title="Master Settings"
        description="Manage lookup values used across forms and dropdowns."
      />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <Card className="h-fit">
          <CardContent className="p-2">
            <ul className="space-y-1">
              {categoryDefinitions.map((c) => (
                <li key={c.key}>
                  <button
                    onClick={() => setActive(c.key)}
                    className={cn(
                      "w-full text-left rounded-md px-3 py-2 text-sm transition-colors",
                      active === c.key
                        ? "bg-accent text-accent-foreground font-medium"
                        : "hover:bg-muted text-foreground",
                    )}
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">{current.label}</h2>
            <p className="text-sm text-muted-foreground">{current.description}</p>
          </div>

          {/* FIX: Render berdasarkan type guard, tidak pakai union type */}
          {active === "deliverable_status" ? (
            <StatusEditor items={deliverableStatuses} />
          ) : (
            <ParameterEditor 
              category={active} 
              items={parameters.filter((p) => p.category === active)} 
            />
          )}
      </div>
      </div>
    </div>
  );
};

// ─── PARAMETER EDITOR ───
const ParameterEditor = ({ 
  category, 
  items 
}: { 
  category: ParamCategory;  // FIX: Bukan CategoryKey, hanya ParamCategory
  items: ParameterItem[];
}) => {
  const [newName, setNewName] = useState("");
  const [newSort, setNewSort] = useState("");
  const [newActive, setNewActive] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftSort, setDraftSort] = useState("");
  const [draftActive, setDraftActive] = useState(true);

  const handleToggle = (id: string, currentStatus: boolean) => {
    router.patch(`/master-settings/${id}`, { 
      isActive: !currentStatus 
    }, { preserveScroll: true });
  };

  const handleDelete = (id: string) => {
    if (confirm("Yakin ingin menghapus parameter ini?")) {
      router.delete(`/master-settings/${id}`, { preserveScroll: true });
    }
  };

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="w-[80px]">ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="w-[80px]">Sort</TableHead>
            <TableHead className="w-[100px]">Active</TableHead>
            <TableHead className="w-[120px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((m) => (
            <TableRow key={m.id} className={cn(!m.isActive && "opacity-50")}>
              <TableCell className="font-mono text-xs text-muted-foreground">#{m.id}</TableCell>
              
              <TableCell>
                {editing === m.id ? (
                  <Input 
                    value={draftName} 
                    onChange={(e) => setDraftName(e.target.value)} 
                    className="h-8" 
                  />
                ) : (
                  <span className="font-medium">{m.name}</span>
                )}
              </TableCell>

              <TableCell>
                {editing === m.id ? (
                  <Input
                    type="number"
                    value={draftSort}
                    onChange={(e) => setDraftSort(e.target.value)}
                    className="h-8 w-16"
                  />
                ) : (
                  <span className="text-sm text-muted-foreground">{m.sortOrder}</span>
                )}
              </TableCell>

              <TableCell>
                <Switch
                  checked={m.isActive}
                  onCheckedChange={() => handleToggle(m.id, m.isActive)}
                />
              </TableCell>

              <TableCell className="text-right">
                {editing === m.id ? (
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => {
                      router.patch(`/master-settings/${m.id}`, { 
                        name: draftName,
                        sortOrder: Number(draftSort) || 0,
                        isActive: draftActive,
                      }, { preserveScroll: true });
                      setEditing(null);
                    }}>
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditing(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => {
                      setEditing(m.id); 
                      setDraftName(m.name);
                      setDraftSort(String(m.sortOrder));
                      setDraftActive(m.isActive);
                    }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => handleDelete(m.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}

          {/* New Row */}
          <TableRow className="bg-muted/20">
            <TableCell className="text-xs text-muted-foreground">NEW</TableCell>
            <TableCell>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="New parameter name..."
                className="h-8"
              />
            </TableCell>
            <TableCell>
              <Input
                type="number"
                value={newSort}
                onChange={(e) => setNewSort(e.target.value)}
                placeholder="0"
                className="h-8 w-16"
              />
            </TableCell>
            <TableCell>
              <Switch 
                checked={newActive}
                onCheckedChange={setNewActive} />
            </TableCell>
            <TableCell className="text-right">
              <Button
                size="sm"
                disabled={!newName.trim()}
                onClick={() => {
                  router.post("/master-settings", {
                    name: newName.trim(),
                    category: category,
                    sortOrder: Number(newSort) || 0,
                    isActive: newActive,
                  }, { 
                    preserveScroll: true,
                    onSuccess: () => { setNewName(""); setNewSort(""); setNewActive(true); }
                  });
                }}
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );
};

// ─── STATUS EDITOR ───
const StatusEditor = ({ items }: { items: StatusItem[] }) => {
  const [newName, setNewName] = useState("");
  const [newPct, setNewPct] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newSort, setNewSort] = useState("");
  const [newExcluded, setNewExcluded] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftPct, setDraftPct] = useState("");
  const [draftDesc, setDraftDesc] = useState("");
  const [draftSort, setDraftSort] = useState("");
  const [draftExcluded, setDraftExcluded] = useState(false);
  const [draftActive, setDraftActive] = useState(true);

  const handleToggle = (id: string, currentStatus: boolean) => {
    router.patch(`/master-settings/statuses/${id}`, { 
      isActive: !currentStatus 
    }, { preserveScroll: true,
        onError: (errors) => {
          console.error('Toggle error:', errors);
          alert('Gagal mengubah status: ' + Object.values(errors).join(','));
        }
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Yakin ingin menghapus status ini?")) {
      router.delete(`/master-settings/statuses/${id}`, { preserveScroll: true });
    }
  };

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="w-[60px]">ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="w-[80px]">%</TableHead>
            <TableHead className="w-[80px]">Sort</TableHead>
            <TableHead className="w-[90px]">Excluded</TableHead>
            <TableHead className="w-[90px]">Active</TableHead>
            <TableHead className="w-[100px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((s) => (
            <TableRow key={s.id} className={cn(!s.isActive && "opacity-50", s.isExcluded && "bg-muted/30")}>
              <TableCell className="font-mono text-xs text-muted-foreground">#{s.id}</TableCell>
              
              <TableCell>
                {editing === s.id ? (
                  <div className="space-y-1">
                    <Input 
                      value={draftName} 
                      onChange={(e) => setDraftName(e.target.value)} 
                      className="h-8" 
                    />
                    <Textarea
                      value={draftDesc}
                      onChange={(e) => setDraftDesc(e.target.value)}
                      placeholder="Description..."
                      className="h-16 text-xs"
                    />
                  </div>
                ) : (
                  <div>
                    <span className="font-medium">{s.name}</span>
                    {s.description && (
                      <p className="text-xs text-muted-foreground">{s.description}</p>
                    )}
                  </div>
                )}
              </TableCell>

              <TableCell>
                {editing === s.id ? (
                  <Input
                    type="number" min={0} max={100}
                    value={draftPct}
                    onChange={(e) => setDraftPct(e.target.value)}
                    className="h-8 w-20"
                  />
                ) : (
                  <span className="tabular-nums text-sm">{s.percent}%</span>
                )}
              </TableCell>

              <TableCell>
                {editing === s.id ? (
                  <Input
                    type="number"
                    value={draftSort}
                    onChange={(e) => setDraftSort(e.target.value)}
                    className="h-8 w-16"
                  />
                ) : (
                  <span className="text-sm text-muted-foreground">{s.sortOrder}</span>
                )}
              </TableCell>

              <TableCell>
                {editing === s.id ? (
                  <Switch 
                    checked={draftExcluded} 
                    onCheckedChange={setDraftExcluded} 
                  />
                ) : (
                  <Switch checked={s.isExcluded} disabled />
                )}
              </TableCell>

              <TableCell>
                <Switch 
                  checked={s.isActive} 
                  onCheckedChange={() => handleToggle(s.id, s.isActive)} 
                />
              </TableCell>

              <TableCell className="text-right">
                {editing === s.id ? (
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => {
                      router.patch(`/master-settings/statuses/${s.id}`, {
                        name: draftName,
                        percent: Math.max(0, Math.min(100, Number(draftPct) || 0)),
                        description: draftDesc || null,
                        isExcluded: draftExcluded,
                        isActive: draftActive,
                        sortOrder: Number(draftSort) || 0,
                      }, { preserveScroll: true });
                      setEditing(null);
                    }}>
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditing(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="inline-flex gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => {
                      setEditing(s.id); 
                      setDraftName(s.name); 
                      setDraftPct(String(s.percent));
                      setDraftDesc(s.description || "");
                      setDraftSort(String(s.sortOrder));
                      setDraftExcluded(s.isExcluded);
                      setDraftActive(s.isActive);
                    }}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => handleDelete(s.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}

          {/* New Row */}
          <TableRow className="bg-muted/20">
            <TableCell className="text-xs text-muted-foreground">NEW</TableCell>
            <TableCell>
              <div className="space-y-1">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Status name..."
                  className="h-8"
                />
                <Textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description (optional)..."
                  className="h-16 text-xs"
                />
              </div>
            </TableCell>
            <TableCell>
              <Input
                type="number" min={0} max={100}
                value={newPct}
                onChange={(e) => setNewPct(e.target.value)}
                placeholder="%"
                className="h-8 w-20"
              />
            </TableCell>
            <TableCell>
              <Input
                type="number"
                value={newSort}
                onChange={(e) => setNewSort(e.target.value)}
                placeholder="0"
                className="h-8 w-16"
              />
            </TableCell>
            <TableCell>
              <Switch 
                checked={newExcluded} 
                onCheckedChange={setNewExcluded} 
              />
            </TableCell>
            <TableCell>
              <Switch defaultChecked disabled />
            </TableCell>
            <TableCell className="text-right">
              <Button
                size="sm"
                disabled={!newName.trim()}
                onClick={() => {
                  router.post("/master-settings/statuses", {
                    name: newName.trim(),
                    percent: Math.max(0, Math.min(100, Number(newPct) || 0)),
                    description: newDesc || null,
                    isExcluded: newExcluded,
                    isActive: true,
                    sortOrder: Number(newSort) || 0,
                  }, { 
                    preserveScroll: true,
                    onSuccess: () => {
                      setNewName(""); setNewPct(""); setNewDesc("");
                      setNewSort(""); setNewExcluded(false);
                    }
                  });
                }}
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Add
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );
};

Settings.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

export default Settings;