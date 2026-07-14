import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ActivityActionsMenu } from "@/components/app/activity-actions-menu";
import { ActivityAgentPanel } from "@/components/app/activity-agent-panel";
import { ActivityTitle } from "@/components/app/activity-title";
import { ActivityWorkspace } from "@/components/app/activity-workspace";
import { AppShell } from "@/components/app/app-shell";
import { BriefingDocument } from "@/components/app/briefing-document";
import { ContextSheets } from "@/components/app/context-sheets";
import { GenerateWithAgentButton } from "@/components/app/generate-with-agent-button";
import { InformationArchitectureDocument } from "@/components/app/information-architecture-document";
import { PersonasDocument } from "@/components/app/personas-document";
import { RoadmapBoard } from "@/components/app/roadmap-board";
import { StatementOfWorkDocument } from "@/components/app/statement-of-work-document";
import { VersionApprovalControl } from "@/components/app/version-approval-control";
import { WireframesDocument } from "@/components/app/wireframes-document";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getActivityDocumentVersions,
  getApprovalAreaForPhase,
  getAreaApprovers,
  getProject,
  getSourceArtifacts,
  getTbnosActivityModel,
  getUxUiActivity,
  isActivityInProject,
} from "@/lib/data";
import { cn } from "@/lib/utils";

const PHASE_DASHBOARD_ROUTES: Record<string, string> = {
  "discovery-and-research": "discovery",
  "definition-and-prioritisation": "definition",
  "ux-ui-design": "design",
  "build-handoff": "handoff",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; phase: string; activity: string }>;
}): Promise<Metadata> {
  const { phase: phaseSlug, activity: activitySlug } = await params;
  const result = getUxUiActivity(phaseSlug, activitySlug);
  return { title: result ? result.activity.label : "Workflow" };
}

export default async function WorkflowActivityPage({
  params,
}: {
  params: Promise<{ id: string; phase: string; activity: string }>;
}) {
  const { id, phase: phaseSlug, activity: activitySlug } = await params;
  const project = getProject(id);
  const result = getUxUiActivity(phaseSlug, activitySlug);
  const modelBundle = getTbnosActivityModel(phaseSlug, activitySlug, id);

  if (!result || !modelBundle || !isActivityInProject(id, phaseSlug, activitySlug)) {
    notFound();
  }

  const { phase, activity } = result;
  const documentVersions = getActivityDocumentVersions(id, phaseSlug, activitySlug, activity.label);
  const sourceArtifacts = getSourceArtifacts(id, phaseSlug, activitySlug);
  const phaseDashboardHref = `/projects/${id}/${PHASE_DASHBOARD_ROUTES[phase.slug]}`;
  const isContextSheets = activity.slug === "context-sheets";
  const isPersonas = activity.slug === "personas";
  const isFullHeightDoc = isContextSheets || isPersonas;
  const activityDescription =
    activity.slug === "context-sheets"
      ? "Eight context sheets cover the client, their current position and what they want to achieve, who's involved and who they answer to \u2014 establishing a solid base from which to work."
      : activity.goalSummary;

  const resolvedPrerequisites = modelBundle.resolved.prerequisites
    .map((slug) => phase.activities.find((item) => item.slug === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      label: item.label,
      done: item.workflowStatus === "done",
    }));

  // Preview fallback: when an activity has no mapped prerequisites, show a
  // sample set so the prerequisite state is visible in the agent panel.
  const prerequisites =
    resolvedPrerequisites.length > 0
      ? resolvedPrerequisites
      : [
          { label: "Context sheets approved", done: true },
          { label: "Stakeholder kickoff complete", done: false },
        ];

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: phase.title, href: phaseDashboardHref },
        { label: activity.label },
      ]}
      mainClassName={
        isFullHeightDoc ? "flex h-[calc(100vh-2rem)] flex-col" : undefined
      }
      contentClassName={isFullHeightDoc ? "flex min-h-0 flex-1 flex-col" : undefined}
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/projects/${id}/foundation`}
                  aria-label="Return to Foundation"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <ArrowLeft className="size-4 shrink-0 opacity-70" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Return to Foundation</TooltipContent>
          </Tooltip>
          <ActivityTitle title={activity.label} description={activityDescription} />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <GenerateWithAgentButton />
          <Separator orientation="vertical" className="mx-1 h-5 data-vertical:self-center" />
          <VersionApprovalControl
            versions={documentVersions}
            approvers={getAreaApprovers(id, getApprovalAreaForPhase(phaseSlug))}
            policy={project.approvalPolicy}
          />
          <ActivityActionsMenu
            artifactLabel={activity.label}
            model={modelBundle.resolved}
            versions={documentVersions}
          />
        </div>
      </div>

      <div
        className={cn(
          "space-y-6",
          isFullHeightDoc && "flex min-h-0 flex-1 flex-col space-y-0"
        )}
      >
        {activity.slug === "context-sheets" ? (
          <ContextSheets sourceArtifacts={sourceArtifacts} />
        ) : (
          <ActivityWorkspace
            artifacts={modelBundle.resolved.artifacts}
            versions={documentVersions}
            preview={
              activity.slug === "briefing" ? (
                <BriefingDocument />
              ) : activity.slug === "personas" ? (
                <PersonasDocument />
              ) : activity.slug === "information-architecture" ? (
                <InformationArchitectureDocument />
              ) : activity.slug === "roadmap" ? (
                <RoadmapBoard />
              ) : activity.slug === "wireframes" ? (
                <WireframesDocument />
              ) : activity.slug === "statement-of-work-sow" ? (
                <StatementOfWorkDocument />
              ) : undefined
            }
          />
        )}
      </div>
      <ActivityAgentPanel
        projectId={id}
        activityLabel={activity.label}
        prerequisites={prerequisites}
        sourceArtifacts={sourceArtifacts}
      />
    </AppShell>
  );
}
