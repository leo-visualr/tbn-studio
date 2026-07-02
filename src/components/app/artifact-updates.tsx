"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useDemoSession } from "@/lib/demo-session-client";
import { requestGenerateVersion } from "@/components/app/context-sheets-version-store";
import { SOURCE_ARTIFACT_KIND_META } from "@/components/app/source-artifacts";
import type { ArtifactUpdate } from "@/lib/data";

function activityRefKey(update: ArtifactUpdate): string {
  return `${update.activity.phaseSlug}:${update.activity.activitySlug}`;
}

export function ArtifactUpdates({
  projectId,
  updates,
  className,
}: {
  projectId: string;
  updates: ArtifactUpdate[];
  className?: string;
}) {
  const session = useDemoSession();
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(updates.map((update) => [activityRefKey(update), true]))
  );

  const selectedKeys = useMemo(
    () => updates.filter((u) => selected[activityRefKey(u)]).map(activityRefKey),
    [updates, selected]
  );
  const selectedCount = selectedKeys.length;

  if (updates.length === 0 || !session.canEdit) return null;

  const affectedArtifactCount = updates.reduce(
    (sum, update) => sum + update.artifacts.length,
    0
  );

  const toggle = (key: string) =>
    setSelected((current) => ({ ...current, [key]: !current[key] }));

  const setAll = (value: boolean) =>
    setSelected(Object.fromEntries(updates.map((u) => [activityRefKey(u), value])));

  const regenerate = () => {
    if (selectedCount === 0) return;
    requestGenerateVersion();
    toast.success(
      `Regenerating ${selectedCount} ${selectedCount === 1 ? "artifact" : "artifacts"} from the latest information…`
    );
  };

  return (
    <Card
      data-edit-only
      className={cn(
        "gap-3 border-amber-500/40 bg-amber-500/[0.04] p-4 dark:bg-amber-500/[0.06]",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <TriangleAlert className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[14px] font-medium leading-tight">
              New information may affect your artifacts
            </h2>
            <p className="text-[12px] leading-snug text-muted-foreground">
              {updates.length} {updates.length === 1 ? "artifact set" : "artifact sets"} built
              before recently shared data — choose which to regenerate.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
          <button
            type="button"
            onClick={() => setAll(true)}
            className="underline-offset-2 hover:text-foreground hover:underline"
          >
            Select all
          </button>
          <span className="text-muted-foreground/50" aria-hidden>
            ·
          </span>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="underline-offset-2 hover:text-foreground hover:underline"
          >
            Clear
          </button>
        </div>
      </div>

      <ul className="divide-y rounded-lg border bg-card">
        {updates.map((update) => {
          const key = activityRefKey(update);
          const checked = Boolean(selected[key]);
          const activityHref = `/projects/${projectId}/workflow/${update.activity.phaseSlug}/${update.activity.activitySlug}`;
          const sources = update.triggeredBy;
          const leadKind = sources[0]?.kind;
          const LeadIcon = leadKind ? SOURCE_ARTIFACT_KIND_META[leadKind].icon : null;
          const sourceSummary =
            sources.length === 1
              ? sources[0].name
              : `${sources[0]?.name} +${sources.length - 1} more`;

          return (
            <li key={key}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted/40",
                  !checked && "opacity-60"
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(key)}
                  aria-label={`Regenerate ${update.activity.activityLabel}`}
                  className="size-4 shrink-0 accent-foreground"
                />

                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Link
                    href={activityHref}
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0 text-[13px] font-medium hover:underline"
                  >
                    {update.activity.activityLabel}
                  </Link>
                  <Badge variant="outline" className="hidden shrink-0 px-1.5 py-0 text-[10px] sm:inline-flex">
                    {update.activity.phaseLabel}
                  </Badge>
                  <span className="hidden shrink-0 text-[11px] text-muted-foreground sm:inline">
                    {update.artifacts.length} {update.artifacts.length === 1 ? "artifact" : "artifacts"}
                    {update.currentVersion ? ` · ${update.currentVersion.version}` : ""}
                  </span>
                </div>

                <span
                  className="flex min-w-0 shrink items-center gap-1.5 text-[11.5px] text-muted-foreground"
                  title={sources.map((s) => s.name).join(", ")}
                >
                  {LeadIcon ? (
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-md",
                        SOURCE_ARTIFACT_KIND_META[leadKind!].className
                      )}
                    >
                      <LeadIcon className="size-3" />
                    </span>
                  ) : null}
                  <span className="truncate">{sourceSummary}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-[11.5px] text-muted-foreground">
          {selectedCount === 0
            ? "Select at least one artifact to regenerate."
            : `${selectedCount} of ${updates.length} selected · ${affectedArtifactCount} artifacts affected`}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href={`/projects/${projectId}/data`} />}
          >
            Review data
            <ArrowRight />
          </Button>
          <Button size="sm" disabled={selectedCount === 0} onClick={regenerate}>
            <Sparkles />
            Regenerate {selectedCount > 0 ? selectedCount : ""}{" "}
            {selectedCount === 1 ? "artifact" : "artifacts"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
