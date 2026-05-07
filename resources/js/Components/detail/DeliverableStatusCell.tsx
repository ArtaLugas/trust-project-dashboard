import { Progress } from "@/Components/ui/progress";
import { cn } from "@/lib/utils";

const toneClass: Record<string, string> = {
  "not-started": "bg-status-not-started text-status-not-started-foreground",
  "in-progress":  "bg-status-in-progress text-status-in-progress-foreground",
  submitted:      "bg-status-submitted text-status-submitted-foreground",
  approved:       "bg-status-approved text-status-approved-foreground",
  blocked:        "bg-status-blocked text-status-blocked-foreground",
};

const barColor: Record<string, string> = {
  "not-started": "[&>div]:bg-status-not-started-foreground/40",
  "in-progress":  "[&>div]:bg-status-in-progress-foreground",
  submitted:      "[&>div]:bg-status-submitted-foreground",
  approved:       "[&>div]:bg-status-approved-foreground",
  blocked:        "[&>div]:bg-status-blocked-foreground",
};

interface Status {
  id: string;
  label: string;
  percent: number;
  tone: string;
}

interface Props {
  statusId: string;
  statuses: Status[];
}

export const DeliverableStatusCell = ({ statusId, statuses }: Props) => {
  const status = statuses.find((s) => s.id === statusId);
  if (!status) return <span className="text-xs text-muted-foreground">Unknown</span>;
  return (
    <div className="flex items-center gap-3 min-w-[220px]">
      <span
        className={cn(
          "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
          toneClass[status.tone] ?? toneClass["in-progress"],
        )}
      >
        {status.label}
      </span>
      <div className="flex-1 flex items-center gap-2">
        <Progress value={status.percent} className={cn("h-1.5 bg-muted", barColor[status.tone] ?? barColor["in-progress"])} />
        <span className="text-[11px] tabular-nums text-muted-foreground w-9 text-right">
          {status.percent}%
        </span>
      </div>
    </div>
  );
};
