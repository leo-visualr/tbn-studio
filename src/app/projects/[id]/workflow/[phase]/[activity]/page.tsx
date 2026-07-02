import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageSquare } from "lucide-react";

import { ActivityActionsMenu } from "@/components/app/activity-actions-menu";
import { ActivityAgentPanel } from "@/components/app/activity-agent-panel";
import { ActivityStatusControls } from "@/components/app/activity-status-controls";
import { ActivityTitle } from "@/components/app/activity-title";
import { ActivityWorkspace } from "@/components/app/activity-workspace";
import { AppShell } from "@/components/app/app-shell";
import { BriefingDocument } from "@/components/app/briefing-document";
import { CommentsListSheet } from "@/components/app/comments-list-sheet";
import { ContextSheets } from "@/components/app/context-sheets";
import { GenerateWithAgentButton } from "@/components/app/generate-with-agent-button";
import { InformationArchitectureDocument } from "@/components/app/information-architecture-document";
import { PersonasDocument } from "@/components/app/personas-document";
import { RoadmapBoard } from "@/components/app/roadmap-board";
import { SourceArtifactsDropdown } from "@/components/app/source-artifacts";
import { StatementOfWorkDocument } from "@/components/app/statement-of-work-document";
import { WireframesDocument } from "@/components/app/wireframes-document";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getActivityComments,
  getActivityDocumentVersions,
  getProject,
  getSourceArtifacts,
  getTbnosActivityModel,
  getUxUiActivity,
  isActivityInProject,
} from "@/lib/data";
import { cn } from "@/lib/utils";

const PHASE_DASHBOARD_ROUTES: Record<string, string> = {
  "Phase 1": "discovery",
  "Phase 2": "definition",
  "Phase 3": "design",
  "Phase 4": "handoff",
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
  const comments = getActivityComments(
    id,
    phaseSlug,
    activitySlug,
    activity.label,
    documentVersions
  );
  const sourceArtifacts = getSourceArtifacts(id, phaseSlug, activitySlug);
  const phaseDashboardHref = `/projects/${id}/${PHASE_DASHBOARD_ROUTES[phase.phase]}`;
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
      <div className="mb-7 flex items-start justify-between gap-4">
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
        <div className="flex items-center gap-2">
          <GenerateWithAgentButton />
          <ActivityActionsMenu
            artifactLabel={activity.label}
            model={modelBundle.resolved}
            versions={documentVersions}
          />
        </div>
      </div>

      <div className="mb-7 flex flex-wrap items-center gap-3">
        <ActivityStatusControls
          initialWorkflowStatus={activity.workflowStatus}
          initialApprovalStatus={activity.approvalStatus}
          versions={
            documentVersions.length > 0
              ? documentVersions.map((v, index) => ({
                  version: v.version,
                  workflowStatus: v.status === "active" ? "in-progress" : "done",
                  approvalStatus:
                    v.status === "active"
                      ? "waiting-approval"
                      : index === 0
                        ? "approved"
                        : "not-approved",
                }))
              : undefined
          }
        />
        <div className="ml-auto flex w-fit items-center gap-1 rounded-lg border bg-[#F9F9FA] p-0.5">
          <SourceArtifactsDropdown artifacts={sourceArtifacts} />
          <Tooltip>
            <CommentsListSheet
              trigger={
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      className="flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-background px-2 text-[12px] font-medium leading-none text-[#40412F] shadow-[0_0_0_1px_var(--color-border)] transition-colors [&_svg]:text-[#46464A]"
                    />
                  }
                >
                  <MessageSquare className="size-3" />
                  Comments
                  {comments.length > 0 ? (
                    <span className="text-muted-foreground">{comments.length}</span>
                  ) : null}
                </TooltipTrigger>
              }
            />
            <TooltipContent>View and add review comments</TooltipContent>
          </Tooltip>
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
