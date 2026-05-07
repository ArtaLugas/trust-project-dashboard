import { Badge } from "@/Components/ui/badge";
import { cn } from "@/lib/utils";

// Pemetaan warna disesuaikan dengan data string riil dari Seeder MasterParameter Anda
const phaseClass: Record<string, string> = {
  "Pre-KAK": "bg-slate-100 text-slate-700 hover:bg-slate-200",
  "KAK & HPS": "bg-blue-100 text-blue-700 hover:bg-blue-200",
  "E-Catalog": "bg-indigo-100 text-indigo-700 hover:bg-indigo-200",
  "Klarifikasi": "bg-amber-100 text-amber-700 hover:bg-amber-200",
  "Kontrak Signed": "bg-emerald-100 text-emerald-700 hover:bg-emerald-200",
  "Mobilisasi Selesai": "bg-teal-100 text-teal-700 hover:bg-teal-200",
};

// PENTING: Perhatikan bagian { phaseName }: { phaseName: string } ini.
// Inilah kontrak TypeScript yang baru.
export const PhaseBadge = ({ phaseName }: { phaseName: string }) => {
  if (!phaseName) return <Badge variant="outline">Unknown</Badge>;

  const style = phaseClass[phaseName] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <Badge
      variant="secondary"
      className={cn("border font-semibold px-2.5 py-0.5 transition-all shadow-sm", style)}
    >
      {phaseName}
    </Badge>
  );
};