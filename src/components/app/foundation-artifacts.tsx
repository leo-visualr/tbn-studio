"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  LayoutGrid,
  List,
  Plus,
} from "lucide-react";

import { FoundationArtifactPreview } from "@/components/app/foundation-artifact-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  FOUNDATION_MAPPING,
  FOUNDATION_OUTPUT_GROUPS,
  getFoundationPageByLabel,
} from "@/lib/project-v2";

type ViewMode = "grid" | "list";

// Foundation artifacts that have a dedicated, designed workflow document. For
// these, the card should link straight to the rich workflow artifact page
// instead of the generic foundation section list.
const WORKFLOW_ARTIFACT_PATHS: Record<string, string> = {
  Briefing: "discovery-and-research/briefing",
  "Context Sheets": "discovery-and-research/context-sheets",
  Personas: "definition-and-prioritisation/personas",
  Roadmap: "definition-and-prioritisation/roadmap",
};

function artifactHref(
  projectId: string,
  artifact: (typeof FOUNDATION_MAPPING)[number]
): string | undefined {
  const workflowPath = WORKFLOW_ARTIFACT_PATHS[artifact.label];
  if (workflowPath) return `/projects/${projectId}/workflow/${workflowPath}`;
  const page = getFoundationPageByLabel(artifact.label);
  return page ? `/projects/${projectId}/foundation/${page.slug}` : undefined;
}

function MappedBadge({ isMapped }: { isMapped: boolean }) {
  return (
    <Badge variant={isMapped ? "default" : "secondary"}>
      {isMapped ? (
        <>
          <CheckCircle2 />
          Mapped
        </>
      ) : (
        <>
          <CircleDashed />
          Optional
        </>
      )}
    </Badge>
  );
}

function FoundationCard({
  projectId,
  artifact,
  isMapped,
  previewIndex,
}: {
  projectId: string;
  artifact: (typeof FOUNDATION_MAPPING)[number];
  isMapped: boolean;
  previewIndex: number;
}) {
  const href = artifactHref(projectId, artifact);

  // Tight, capped stagger so the grid settles top-to-bottom as one resolving
  // sweep instead of a slow per-card cascade.
  const enterDelay = `${Math.min(previewIndex * 45, 360)}ms`;

  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <h2 className="inline-flex items-center gap-1.5 font-medium leading-tight">
          {artifact.label}
          {href ? (
            <ArrowUpRight
              className="size-4 -translate-x-0.5 text-muted-foreground/70 opacity-0 transition-[opacity,transform,color] duration-200 ease-out group-hover/cardlink:translate-x-0 group-hover/cardlink:text-foreground group-hover/cardlink:opacity-100 group-focus-visible/cardlink:translate-x-0 group-focus-visible/cardlink:text-foreground group-focus-visible/cardlink:opacity-100"
              aria-hidden
            />
          ) : null}
        </h2>
        <MappedBadge isMapped={isMapped} />
      </div>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {artifact.description}
      </p>
      <FoundationArtifactPreview preview={artifact.preview} index={previewIndex} />
    </>
  );

  if (!href) {
    return (
      <Card
        className="animate-card-enter gap-3 p-4 ring-border"
        style={{ animationDelay: enterDelay }}
      >
        {inner}
      </Card>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`Open ${artifact.label}`}
      className="animate-card-enter group/cardlink block rounded-xl outline-none"
      style={{ animationDelay: enterDelay }}
    >
      <Card className="h-full cursor-pointer gap-3 p-4 ring-border transition-[box-shadow,--tw-ring-color] duration-200 ease-out group-hover/cardlink:shadow-[0_8px_24px_-16px_oklch(0.2_0.02_265_/_0.4)] group-hover/cardlink:ring-foreground/20 group-focus-visible/cardlink:ring-2 group-focus-visible/cardlink:ring-foreground/35">
        {inner}
      </Card>
    </Link>
  );
}

function FoundationRow({
  projectId,
  artifact,
  isMapped,
  rowIndex,
}: {
  projectId: string;
  artifact: (typeof FOUNDATION_MAPPING)[number];
  isMapped: boolean;
  rowIndex: number;
}) {
  const href = artifactHref(projectId, artifact);
  const enterDelay = `${Math.min(rowIndex * 30, 240)}ms`;

  const inner = (
    <>
      <div className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium leading-tight">
          {artifact.label}
          {href ? (
            <ArrowUpRight
              className="size-4 -translate-x-0.5 text-muted-foreground/70 opacity-0 transition-[opacity,transform,color] duration-200 ease-out group-hover/cardlink:translate-x-0 group-hover/cardlink:text-foreground group-hover/cardlink:opacity-100 group-focus-visible/cardlink:translate-x-0 group-focus-visible/cardlink:text-foreground group-focus-visible/cardlink:opacity-100"
              aria-hidden
            />
          ) : null}
        </span>
        <p className="truncate text-[12.5px] leading-snug text-muted-foreground">
          {artifact.description}
        </p>
      </div>
      <span className="shrink-0">
        <MappedBadge isMapped={isMapped} />
      </span>
    </>
  );

  if (!href) {
    return (
      <Card
        className="animate-card-enter flex-row items-center gap-4 rounded-lg p-3 ring-border"
        style={{ animationDelay: enterDelay }}
      >
        {inner}
      </Card>
    );
  }

  return (
    <Link
      href={href}
      aria-label={`Open ${artifact.label}`}
      className="animate-card-enter group/cardlink block rounded-lg outline-none"
      style={{ animationDelay: enterDelay }}
    >
      <Card className="flex-row items-center gap-4 rounded-lg p-3 ring-border transition-[box-shadow,--tw-ring-color] duration-200 ease-out group-hover/cardlink:shadow-[0_8px_24px_-16px_oklch(0.2_0.02_265_/_0.4)] group-hover/cardlink:ring-foreground/20 group-focus-visible/cardlink:ring-2 group-focus-visible/cardlink:ring-foreground/35">
        {inner}
      </Card>
    </Link>
  );
}

export function FoundationArtifacts({
  projectId,
  mappedLabels,
}: {
  projectId: string;
  mappedLabels: string[];
}) {
  const [view, setView] = useState<ViewMode>("grid");
  const mapped = new Set(mappedLabels);
  const artifactCount = FOUNDATION_MAPPING.length;

  // Running index across every card so the preview load cascades down the page
  // in a single continuous sweep rather than restarting per section.
  let itemIndex = 0;

  const viewToggle = (
    <div className="flex items-center gap-1">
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
  );

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="title-serif text-[30px] leading-tight">Foundation</h1>
          <span
            className="inline-flex h-5 min-w-5 shrink-0 cursor-default items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium leading-none text-muted-foreground"
            title={`${artifactCount} ${artifactCount === 1 ? "artifact" : "artifacts"}`}
          >
            {artifactCount}
          </span>
        </div>
        <Button className="rounded-[8px] border-[0.5px] border-[#008052]">
          <Plus />
          New artifact
        </Button>
      </div>

      <div className="flex flex-col gap-8">
        {FOUNDATION_OUTPUT_GROUPS.map((group, groupIndex) => {
          const artifacts = FOUNDATION_MAPPING.filter(
            (artifact) => artifact.outputGroup === group.label
          );

          if (artifacts.length === 0) return null;

          return (
            <section key={group.label}>
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <h3 className="title-serif text-[18px] leading-tight">
                    {group.label}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                    {group.summary}
                  </p>
                </div>
                {groupIndex === 0 ? viewToggle : null}
              </div>
              {view === "grid" ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {artifacts.map((artifact) => (
                    <FoundationCard
                      key={artifact.label}
                      projectId={projectId}
                      artifact={artifact}
                      isMapped={mapped.has(artifact.label)}
                      previewIndex={itemIndex++}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {artifacts.map((artifact) => (
                    <FoundationRow
                      key={artifact.label}
                      projectId={projectId}
                      artifact={artifact}
                      isMapped={mapped.has(artifact.label)}
                      rowIndex={itemIndex++}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
