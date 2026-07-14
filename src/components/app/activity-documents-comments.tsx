"use client";

import Link from "next/link";
import { FileText, MessageSquare, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { StatusDot, statusLabel } from "@/components/app/status-dot";
import { getAvatarSrc } from "@/lib/avatars";
import { useDemoSession } from "@/lib/demo-session-client";
import type { ActivityComment, ActivityDocumentVersion } from "@/lib/data";

function requestSourceLabel(source: ActivityDocumentVersion["requestedBy"]): string {
  return source === "automated-workflow" ? "Automated workflow" : "User request";
}

function getArtifactPreviews(version: ActivityDocumentVersion) {
  return [
    {
      label: "Activity summary",
      preview: version.summary,
    },
    {
      label: "Evidence notes",
      preview: `Inputs and review notes interpreted by ${version.triggeredByWorkflow}.`,
    },
    {
      label: "Decision log",
      preview:
        version.status === "active"
          ? "Open decisions are still being resolved before approval."
          : "Approved decisions from this version are available for downstream activities.",
    },
    {
      label: "Recommended next actions",
      preview:
        version.requestedBy === "user"
          ? "Review the requested changes and decide whether this version should become the source of truth."
          : "Check the automated output before using it as context for the next workflow step.",
    },
  ];
}

function GenerateNewVersionLink({
  href,
  triggerLabel = "Generate new version",
  triggerVariant = "default",
}: {
  href: string;
  triggerLabel?: string;
  triggerVariant?: "default" | "outline";
}) {
  return (
    <Button size="sm" variant={triggerVariant} nativeButton={false} render={<Link href={href} />}>
      <Sparkles />
      {triggerLabel}
    </Button>
  );
}

export function ActivityDocumentsComments({
  projectId,
  phaseSlug,
  activitySlug,
  versions,
  comments,
}: {
  projectId: string;
  phaseSlug: string;
  activitySlug: string;
  versions: ActivityDocumentVersion[];
  comments: ActivityComment[];
}) {
  const session = useDemoSession();
  const latestVersion = versions[0];
  const latestVersionLabel = latestVersion?.version ?? "current version";
  const totalComments = comments.length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="eyebrow mb-1">Document versions</div>
            <h2 className="font-serif text-[20px] leading-tight">Created documents</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {versions.length} versions · {totalComments} comments
            </Badge>
            {session.canEdit && latestVersion ? (
              <GenerateNewVersionLink
                href={`/projects/${projectId}/workflow/${phaseSlug}/${activitySlug}/generate?source=${encodeURIComponent(latestVersion.version)}`}
              />
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          {versions.map((version) => {
            const versionComments = comments.filter(
              (comment) => comment.documentVersion === version.version
            );
            const artifactPreviews = getArtifactPreviews(version);

            return (
              <div key={`${version.title}-${version.version}`} className="rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium leading-tight">{version.title}</h3>
                        <Badge variant="outline">{version.version}</Badge>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                        {version.summary}
                      </p>
                    </div>
                  </div>
                  <Badge variant={version.status === "done" ? "default" : "outline"}>
                    <StatusDot status={version.status} className="mr-0.5" />
                    {statusLabel(version.status)}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
                  <Badge variant="secondary">
                    {requestSourceLabel(version.requestedBy)}
                  </Badge>
                  <span>
                    {version.updated} · {version.author}
                  </span>
                  <span>Workflow: {version.triggeredByWorkflow}</span>
                  {session.canEdit ? (
                    <div className="ml-auto">
                    <GenerateNewVersionLink
                      href={`/projects/${projectId}/workflow/${phaseSlug}/${activitySlug}/generate?source=${encodeURIComponent(version.version)}`}
                      triggerLabel="Generate from this version"
                      triggerVariant="outline"
                    />
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 rounded-lg border p-3">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="eyebrow">Artifact preview</span>
                    <span className="text-[11.5px] text-muted-foreground">
                      {artifactPreviews.length} artifacts
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {artifactPreviews.map((artifact) => (
                      <div key={artifact.label} className="rounded-md bg-muted/35 p-3">
                        <div className="mb-1 text-[12px] font-medium">{artifact.label}</div>
                        <p className="line-clamp-3 text-[12px] leading-relaxed text-muted-foreground">
                          {artifact.preview}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-muted/30 p-3">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="eyebrow">Comments on {version.version}</span>
                    <span className="text-[11.5px] text-muted-foreground">
                      {versionComments.length} note{versionComments.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {versionComments.map((comment) => (
                      <div key={`${comment.author}-${comment.createdAt}`} className="rounded-md border bg-card p-3">
                        <div className="mb-1.5 flex items-start gap-2">
                          <Avatar size="sm" className="shrink-0">
                            <AvatarImage src={getAvatarSrc(comment.author)} alt={comment.author} />
                            <AvatarFallback className="text-[10.5px]">
                              {comment.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                              <span className="font-medium">{comment.author}</span>
                              {comment.resolved ? <Badge variant="secondary">Resolved</Badge> : null}
                            </div>
                            <div className="text-[11.5px] text-muted-foreground">
                              {comment.role} · {comment.createdAt}
                            </div>
                          </div>
                        </div>
                        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                          {comment.body}
                        </p>
                        <div className="mt-2 flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[12px]"
                            onClick={() => toast.info(`Replying to ${comment.author}.`)}
                          >
                            Reply
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="h-fit gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="eyebrow mb-1">Comments</div>
            <h2 className="font-serif text-[20px] leading-tight">Add review note</h2>
          </div>
          <MessageSquare className="size-4 text-muted-foreground" />
        </div>

        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
          Existing comments are shown under the document version they were left on. New notes
          default to the latest version in this prototype.
        </p>

        <div className="rounded-lg border p-3 text-[12.5px]">
          <div className="eyebrow mb-1">Selected version</div>
          <div className="flex items-center gap-2">
            <FileText className="size-3.5 text-muted-foreground" />
            <span>{latestVersionLabel}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Textarea rows={3} placeholder={`Add a comment on ${latestVersionLabel}...`} />
          <Button size="sm" className="w-full">
            Add comment
          </Button>
        </div>
      </Card>
    </div>
  );
}
