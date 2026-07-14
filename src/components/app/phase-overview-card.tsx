import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusDot, statusLabel } from "@/components/app/status-dot";
import { getProjectPhaseActivities, type UxUiPhase } from "@/lib/data";

export function PhaseProgressInline({ phase }: { phase: UxUiPhase }) {
  return (
    <div className="flex min-w-[220px] items-center gap-3">
      <Progress value={phase.progress} className="h-1.5 w-[160px]" />
      <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
        {phase.progress}%
      </span>
      <Badge variant={phase.status === "done" ? "default" : "outline"} className="shrink-0">
        <StatusDot status={phase.status} className="mr-0.5" />
        {statusLabel(phase.status)}
      </Badge>
    </div>
  );
}

export function PhaseProgressCard({
  phase,
  projectId,
}: {
  phase: UxUiPhase;
  projectId: string;
}) {
  const remaining = getProjectPhaseActivities(projectId, phase).filter(
    (activity) => activity.workflowStatus !== "done"
  ).length;

  return (
    <Card className="gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="eyebrow">{phase.title} progress</span>
        <span className="text-[13px] text-muted-foreground">
          {phase.progress}% complete · {remaining} activities need attention
        </span>
      </div>
      <Progress value={phase.progress} />
      <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1.5 text-[12.5px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <StatusDot status="done" /> Done
        </span>
        <span className="flex items-center gap-1.5">
          <StatusDot status="active" /> In progress
        </span>
        <span className="flex items-center gap-1.5">
          <StatusDot status="locked" /> Locked by admin
        </span>
      </div>
    </Card>
  );
}
