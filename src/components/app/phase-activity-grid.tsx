"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  getActivityDocumentVersions,
  getProjectPhaseActivities,
  type UxUiPhase,
} from "@/lib/data";

type Activity = UxUiPhase["activities"][number];
type ViewMode = "grid" | "list";

const workflowLabels: Record<Activity["workflowStatus"], string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  done: "Done",
  "not-available": "Not available",
};

const approvalLabels: Record<Activity["approvalStatus"], string> = {
  "waiting-approval": "Waiting approval",
  "not-approved": "Not approved",
  approved: "Approved",
  "adjustments-requested": "Adjustments requested",
};

function ActivityCard({
  activity,
  approvedVersion,
}: {
  activity: Activity;
  approvedVersion?: string;
}) {
  const isDone = activity.workflowStatus === "done";

  return (
    <Card
      className="flex h-full flex-col gap-2 p-4 transition-shadow hover:ring-foreground/20"
      title={activity.label}
    >
      <h3 className="truncate font-medium">{activity.label}</h3>

      <p className="line-clamp-3 text-[12.5px] leading-relaxed text-muted-foreground">
        {isDone ? activity.completedSummary : activity.goalSummary}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <Badge variant={isDone ? "default" : "outline"}>
          {workflowLabels[activity.workflowStatus]}
        </Badge>
        {approvedVersion ? (
          <Badge variant="secondary">{approvedVersion} approved</Badge>
        ) : (
          <Badge variant="secondary">{approvalLabels[activity.approvalStatus]}</Badge>
        )}
      </div>
    </Card>
  );
}

function ActivityRow({
  activity,
  approvedVersion,
}: {
  activity: Activity;
  approvedVersion?: string;
}) {
  const isDone = activity.workflowStatus === "done";

  return (
    <Card
      className="flex flex-row items-center gap-4 p-3 transition-shadow hover:ring-foreground/20"
      title={activity.label}
    >
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">{activity.label}</h3>
        <p className="truncate text-[12.5px] leading-relaxed text-muted-foreground">
          {isDone ? activity.completedSummary : activity.goalSummary}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Badge variant={isDone ? "default" : "outline"}>
          {workflowLabels[activity.workflowStatus]}
        </Badge>
        {approvedVersion ? (
          <Badge variant="secondary">{approvedVersion} approved</Badge>
        ) : (
          <Badge variant="secondary">{approvalLabels[activity.approvalStatus]}</Badge>
        )}
      </div>
    </Card>
  );
}

export function PhaseActivityGrid({
  projectId,
  phase,
}: {
  projectId: string;
  phase: UxUiPhase;
}) {
  const [view, setView] = useState<ViewMode>("grid");

  const availableActivities = getProjectPhaseActivities(projectId, phase);

  const getApprovedVersion = (activity: Activity): string | undefined => {
    if (activity.approvalStatus !== "approved") return undefined;

    const versions = getActivityDocumentVersions(
      projectId,
      phase.slug,
      activity.slug,
      activity.label
    );
    const approved = versions
      .filter((version) => version.status === "done")
      .map((version) => Number(version.version.replace(/\D/g, "")))
      .filter((num) => !Number.isNaN(num))
      .sort((a, b) => b - a)[0];

    return approved ? `V${approved}` : undefined;
  };

  const renderActivity = (activity: Activity) => {
    const approvedVersion = getApprovedVersion(activity);
    const content = view === "grid" ? (
      <ActivityCard activity={activity} approvedVersion={approvedVersion} />
    ) : (
      <ActivityRow activity={activity} approvedVersion={approvedVersion} />
    );

    return (
      <Link
        key={activity.slug}
        href={`/projects/${projectId}/workflow/${phase.slug}/${activity.slug}`}
        className="block"
      >
        {content}
      </Link>
    );
  };

  const containerClass =
    view === "grid"
      ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      : "flex flex-col gap-4";

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="eyebrow">Phase activities</h2>
        <div className="flex items-center gap-1 rounded-lg border p-0.5">
          <Button
            type="button"
            variant={view === "grid" ? "secondary" : "ghost"}
            size="xs"
            onClick={() => setView("grid")}
            aria-pressed={view === "grid"}
            aria-label="Grid view"
            className={cn(view !== "grid" && "text-muted-foreground")}
          >
            <LayoutGrid />
            Grid
          </Button>
          <Button
            type="button"
            variant={view === "list" ? "secondary" : "ghost"}
            size="xs"
            onClick={() => setView("list")}
            aria-pressed={view === "list"}
            aria-label="List view"
            className={cn(view !== "list" && "text-muted-foreground")}
          >
            <List />
            List
          </Button>
        </div>
      </div>

      <div className={containerClass}>{availableActivities.map(renderActivity)}</div>
    </section>
  );
}
