"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, ArrowRight, LayoutGrid, List } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusDot, statusLabel } from "@/components/app/status-dot";
import { cn } from "@/lib/utils";
import { getLatestActivityArtifacts, type WorkflowArtifact } from "@/lib/data";

type ViewMode = "grid" | "list";

function ArtifactCard({
  item,
  href,
}: {
  item: WorkflowArtifact;
  href: string;
}) {
  const isDraft = item.version.status === "active";
  const status = isDraft ? "active" : "done";

  return (
    <Link href={href} className="block">
      <Card className="group/card flex h-full flex-col gap-3 bg-muted/30 p-4 transition-shadow hover:ring-foreground/20">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <FileText className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-medium">
                {item.activityLabel}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {item.phaseLabel}
              </div>
            </div>
          </div>
          <Badge
            variant={isDraft ? "outline" : "default"}
            className="shrink-0 px-1.5 py-0 text-[10px] uppercase"
          >
            {item.version.version}
          </Badge>
        </div>

        <p className="line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">
          {item.version.summary}
        </p>

        <div className="flex flex-wrap gap-1">
          {item.artifacts.slice(0, 3).map((artifact) => (
            <span
              key={artifact}
              className="rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground"
            >
              {artifact}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t pt-2.5 text-[11.5px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <StatusDot status={status} />
            {statusLabel(status)}
            <span aria-hidden>·</span>
            {item.version.author}
          </span>
          <span className="flex items-center gap-1">
            {item.version.updated}
            <ArrowRight className="size-3 opacity-0 transition-opacity group-hover/card:opacity-70" />
          </span>
        </div>
      </Card>
    </Link>
  );
}

function ArtifactRow({
  item,
  href,
}: {
  item: WorkflowArtifact;
  href: string;
}) {
  const isDraft = item.version.status === "active";
  const status = isDraft ? "active" : "done";

  return (
    <Link href={href} className="block">
      <Card className="group/card flex flex-row items-center gap-4 bg-muted/30 p-3 transition-shadow hover:ring-foreground/20">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <FileText className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[13.5px] font-medium">
              {item.activityLabel}
            </span>
            <Badge
              variant={isDraft ? "outline" : "default"}
              className="shrink-0 px-1.5 py-0 text-[10px] uppercase"
            >
              {item.version.version}
            </Badge>
            <span className="shrink-0 text-[11px] text-muted-foreground">
              {item.phaseLabel}
            </span>
          </div>
          <p className="truncate text-[12px] leading-snug text-muted-foreground">
            {item.version.summary}
          </p>
        </div>

        <div className="hidden shrink-0 flex-wrap justify-end gap-1 lg:flex">
          {item.artifacts.slice(0, 2).map((artifact) => (
            <span
              key={artifact}
              className="rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground"
            >
              {artifact}
            </span>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <StatusDot status={status} />
          <span className="hidden sm:inline">{statusLabel(status)}</span>
          <span aria-hidden>·</span>
          {item.version.updated}
          <ArrowRight className="size-3 opacity-0 transition-opacity group-hover/card:opacity-70" />
        </div>
      </Card>
    </Link>
  );
}

export function WorkflowArtifacts({
  projectId,
  title,
  className,
}: {
  projectId: string;
  title?: string;
  className?: string;
}) {
  const [view, setView] = useState<ViewMode>("grid");
  const items = getLatestActivityArtifacts(projectId);

  if (items.length === 0) {
    return (
      <Card className={cn("p-5 text-[13px] text-muted-foreground", className)}>
        No activity artifacts have been generated yet.
      </Card>
    );
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between gap-3">
        {title ? <h2 className="eyebrow">{title}</h2> : <span />}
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

      {view === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ArtifactCard
              key={`${item.phaseSlug}-${item.activitySlug}`}
              item={item}
              href={`/projects/${projectId}/workflow/${item.phaseSlug}/${item.activitySlug}`}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <ArtifactRow
              key={`${item.phaseSlug}-${item.activitySlug}`}
              item={item}
              href={`/projects/${projectId}/workflow/${item.phaseSlug}/${item.activitySlug}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
