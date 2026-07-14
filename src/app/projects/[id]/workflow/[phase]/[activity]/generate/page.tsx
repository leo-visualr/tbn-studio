import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, FileText, Sparkles } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import {
  GenerationDocumentsPanel,
  type GenerationDocumentItem,
} from "@/components/app/generation-documents-panel";
import { GenerationModelFiles } from "@/components/app/generation-model-files";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  getActivityComments,
  getActivityDocumentVersions,
  getProject,
  getTbnosActivityModel,
  getUxUiActivity,
  type ActivityDocumentVersion,
} from "@/lib/data";

const PHASE_DASHBOARD_ROUTES: Record<string, string> = {
  "discovery-and-research": "discovery",
  "definition-and-prioritisation": "definition",
  "ux-ui-design": "design",
  "build-handoff": "handoff",
};

function getNextVersionLabel(version: string): string {
  const versionNumber = Number(version.replace(/^v/i, ""));

  if (Number.isNaN(versionNumber)) {
    return "new version";
  }

  return `v${versionNumber + 1}`;
}

function requestSourceLabel(source: ActivityDocumentVersion["requestedBy"]): string {
  return source === "automated-workflow" ? "Automated workflow" : "User request";
}

export const metadata: Metadata = {
  title: "Generate",
};

export default async function GenerateVersionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; phase: string; activity: string }>;
  searchParams: Promise<{ source?: string }>;
}) {
  const { id, phase: phaseSlug, activity: activitySlug } = await params;
  const { source } = await searchParams;
  const project = getProject(id);
  const result = getUxUiActivity(phaseSlug, activitySlug);
  const modelBundle = getTbnosActivityModel(phaseSlug, activitySlug, id);

  if (!result || !modelBundle) {
    notFound();
  }

  const { phase, activity } = result;
  const versions = getActivityDocumentVersions(id, phaseSlug, activitySlug, activity.label);
  const sourceVersion =
    versions.find((version) => version.version === source) ?? versions[0];
  const nextVersion = getNextVersionLabel(versions[0].version);
  const comments = getActivityComments(
    id,
    phaseSlug,
    activitySlug,
    activity.label,
    versions
  ).filter((comment) => comment.documentVersion === sourceVersion.version);
  const openComments = comments.filter((comment) => !comment.resolved);
  const commentsToAddress = openComments.length > 0 ? openComments : comments.slice(0, 2);
  const activityHref = `/projects/${id}/workflow/${phaseSlug}/${activitySlug}`;
  const phaseDashboardHref = `/projects/${id}/${PHASE_DASHBOARD_ROUTES[phase.slug]}`;
  const documentsToConsume: GenerationDocumentItem[] = [
    {
      id: "source-version",
      title: `${sourceVersion.title} ${sourceVersion.version}`,
      type: "Source document",
      description: "Primary document version used as the baseline for regeneration.",
      required: true,
    },
    {
      id: "version-comments",
      title: `${comments.length} comments on ${sourceVersion.version}`,
      type: "Review notes",
      description: "Version-specific review thread, including resolved and unresolved comments.",
      defaultIncluded: comments.length > 0,
    },
    {
      id: "activity-artifacts",
      title: "Activity artifact contract",
      type: "Artifacts",
      description: modelBundle.resolved.artifacts.join(", "),
      required: true,
    },
    {
      id: "skill-md",
      title: "Skill MD",
      type: "Model file",
      description: "Instructions that define how this activity should structure, validate and summarise outputs.",
      required: true,
    },
    {
      id: "agent-md",
      title: "Agent MD",
      type: "Model file",
      description: "Agent operating rules for prerequisites, inherited defaults, assumptions and final artifacts.",
      required: true,
    },
    {
      id: "workflow-context",
      title: sourceVersion.triggeredByWorkflow,
      type: "Workflow",
      description: "Workflow context that triggered the selected source version.",
    },
    ...(modelBundle.override
      ? [
          {
            id: "project-override",
            title: "Project customisation",
            type: "Override",
            description: modelBundle.override.notes,
            defaultIncluded: true,
          },
        ]
      : []),
  ];

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: phase.title, href: phaseDashboardHref },
        { label: activity.label, href: activityHref },
        { label: `Generate ${nextVersion}` },
      ]}
    >
      <PageHeader
        eyebrow="Redo activity"
        title={`Generate ${nextVersion}`}
        description={`Create a new ${activity.label} version using ${sourceVersion.version} as the source context.`}
        actions={
          <Button variant="outline" nativeButton={false} render={<Link href={activityHref} />}>
            Back to activity
          </Button>
        }
      />

      <Card className="mb-8 flex-row items-center gap-3 p-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <FileText className="size-4" />
        </span>
        <div className="flex-1">
          <div className="text-[13.5px] font-medium">
            {sourceVersion.title} · {sourceVersion.version}
          </div>
          <div className="text-[12px] text-muted-foreground">
            {requestSourceLabel(sourceVersion.requestedBy)} · Workflow:{" "}
            {sourceVersion.triggeredByWorkflow}
          </div>
        </div>
        <Badge variant="secondary">Source version</Badge>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="gap-4 p-5">
            <div>
              <div className="eyebrow mb-1">Generation prompt</div>
              <h2 className="font-serif text-[20px] leading-tight">Redo the task</h2>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="version-prompt">Prompt</Label>
              <Textarea
                id="version-prompt"
                rows={8}
                defaultValue={`Redo ${activity.label} and generate ${nextVersion} using ${sourceVersion.version} as the source version. Keep approved decisions, address unresolved comments, and produce an updated document with clear changes from the source version.`}
              />
              <p className="text-[12px] leading-relaxed text-muted-foreground">
                This behaves like the New Data review flow: the prompt defines what the agent
                should regenerate before the new version is accepted.
              </p>
            </div>
          </Card>

          <Card className="gap-3 p-5">
            <div className="eyebrow">Generation checklist</div>
            <div className="grid gap-2 text-[12.5px] sm:grid-cols-2">
              {[
                "Use selected version as source",
                "Preserve approved decisions",
                "Address review comments",
                "Prepare generated output for approval",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <Check className="size-3.5 text-muted-foreground" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Card>

          <GenerationModelFiles
            skillMd={modelBundle.resolved.skillMd}
            agentMd={modelBundle.resolved.agentMd}
            hasOverride={Boolean(modelBundle.override)}
          />
        </div>

        <aside className="space-y-4">
          <GenerationDocumentsPanel documents={documentsToConsume} />

          <Card className="gap-3 p-4">
            <div className="eyebrow">Source document</div>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              {sourceVersion.summary}
            </p>
            <div className="rounded-lg border p-3 text-[12px] text-muted-foreground">
              {sourceVersion.updated} · {sourceVersion.author}
            </div>
          </Card>

          <Card className="gap-3 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="eyebrow">Comments to address</div>
              <Badge variant="secondary">{commentsToAddress.length}</Badge>
            </div>
            {commentsToAddress.length > 0 ? (
              <div className="space-y-2">
                {commentsToAddress.map((comment) => (
                  <div key={`${comment.author}-${comment.createdAt}`} className="rounded-lg border p-3">
                    <div className="mb-1 text-[12.5px] font-medium">{comment.author}</div>
                    <p className="text-[12px] leading-relaxed text-muted-foreground">
                      {comment.body}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                No comments are attached to this version yet.
              </p>
            )}
          </Card>
        </aside>
      </div>

      <div className="mt-6 flex items-center justify-between border-t pt-5">
        <p className="text-[12.5px] text-muted-foreground">
          The generated document will be saved as {nextVersion} after review.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href={activityHref} />}>
            Cancel
          </Button>
          <Button nativeButton={false} render={<Link href={activityHref} />}>
            <Sparkles />
            Generate version
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
