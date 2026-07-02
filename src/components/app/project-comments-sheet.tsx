"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  getActivityComments,
  getActivityDocumentVersions,
  getProjectPhaseActivities,
  UXUI_PHASES,
} from "@/lib/data";

export function ProjectCommentsSheet({ projectId }: { projectId: string }) {
  const totalComments = UXUI_PHASES.reduce(
    (count, phase) =>
      count +
      getProjectPhaseActivities(projectId, phase)
        .reduce((activityCount, activity) => {
        const versions = getActivityDocumentVersions(
          projectId,
          phase.slug,
          activity.slug,
          activity.label
        );
        const comments = getActivityComments(
          projectId,
          phase.slug,
          activity.slug,
          activity.label,
          versions
        );

          return activityCount + comments.length;
        }, 0),
    0
  );

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="relative text-muted-foreground"
      nativeButton={false}
      render={<Link href={`/projects/${projectId}/comments`} />}
    >
      <MessageSquare />
      <span className="absolute right-1 top-1 rounded-full bg-primary px-1 text-[9px] leading-3 text-primary-foreground">
        {totalComments}
      </span>
      <span className="sr-only">Project comments</span>
    </Button>
  );
}
