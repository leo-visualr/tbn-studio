"use client";

import { useState } from "react";
import { Check, CircleAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useDemoSession } from "@/lib/demo-session-client";
import { requestGenerateVersion } from "@/components/app/context-sheets-version-store";
import { SOURCE_ARTIFACT_KIND_META } from "@/components/app/source-artifacts";
import type { SourceArtifact } from "@/lib/data";

type Prerequisite = { label: string; done: boolean };

export function GenerateVersionButton({
  prerequisites,
  sourceArtifacts = [],
}: {
  prerequisites: Prerequisite[];
  sourceArtifacts?: SourceArtifact[];
}) {
  const session = useDemoSession();
  const incomplete = prerequisites.filter((p) => !p.done);
  const prerequisitesMet = incomplete.length === 0;

  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(sourceArtifacts.map((artifact) => [artifact.id, true]))
  );
  const selectedCount = sourceArtifacts.filter((artifact) => selected[artifact.id]).length;
  const hasSources = sourceArtifacts.length > 0;
  const canGenerate = prerequisitesMet && (!hasSources || selectedCount > 0);

  const toggle = (id: string) =>
    setSelected((current) => ({ ...current, [id]: !current[id] }));

  const setAll = (value: boolean) =>
    setSelected(Object.fromEntries(sourceArtifacts.map((artifact) => [artifact.id, value])));

  const generate = () => {
    if (!canGenerate || !session.canEdit) return;
    requestGenerateVersion();
    toast.success(
      hasSources
        ? `Generating a new version from ${selectedCount} source ${
            selectedCount === 1 ? "document" : "documents"
          }…`
        : "Generating a new version…"
    );
  };

  if (!session.canEdit) return null;

  return (
    <div data-edit-only className="contents">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button className="rounded-[8px] border-[0.5px] border-[#008052]" />
          }
        >
          <Sparkles />
          Generate
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 p-3">
          <div className="mb-3">
            <div className="mb-1 text-[12px] font-medium leading-4 tracking-wide text-muted-foreground">
              Prerequisites
            </div>
            {prerequisites.length === 0 ? (
              <p className="py-1 text-[12px] text-muted-foreground">
                No prerequisites required.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {prerequisites.map((p) => (
                  <li
                    key={p.label}
                    className="flex items-start gap-2 text-[12.5px]"
                  >
                    {p.done ? (
                      <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                    ) : (
                      <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    )}
                    <span className={cn(!p.done && "text-muted-foreground")}>
                      {p.label}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {hasSources ? (
            <div className="mb-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium leading-4 tracking-wide text-muted-foreground">
                  Source documents
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAll(true)}
                    className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    All
                  </button>
                  <span className="text-muted-foreground/50" aria-hidden>
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => setAll(false)}
                    className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    None
                  </button>
                </div>
              </div>
              <ul className="max-h-56 space-y-1 overflow-auto rounded-lg border border-border bg-card p-1">
                {sourceArtifacts.map((artifact) => {
                  const meta = SOURCE_ARTIFACT_KIND_META[artifact.kind];
                  const Icon = meta.icon;
                  const checked = Boolean(selected[artifact.id]);

                  return (
                    <li key={artifact.id}>
                      <label className="flex cursor-pointer items-center gap-2 rounded-md p-2 transition-colors hover:bg-muted/40">
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-md",
                            meta.className
                          )}
                        >
                          <Icon className="size-3.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className="block truncate text-[12.5px] font-medium"
                            title={artifact.name}
                          >
                            {artifact.name}
                          </span>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {artifact.meta}
                          </span>
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(artifact.id)}
                          className="size-3.5 shrink-0 accent-foreground"
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-1.5 text-[11px] text-muted-foreground">
                {selectedCount} of {sourceArtifacts.length} selected
              </div>
            </div>
          ) : null}

          <Button
            className="mt-3 w-full"
            size="sm"
            disabled={!canGenerate}
            onClick={generate}
          >
            <Sparkles />
            {!prerequisitesMet
              ? `${incomplete.length} prerequisite${incomplete.length === 1 ? "" : "s"} incomplete`
              : hasSources && selectedCount === 0
                ? "Select at least one source"
                : "Generate new version"}
          </Button>
          {!prerequisitesMet ? (
            <p className="mt-2 text-[11.5px] leading-snug text-muted-foreground">
              Complete all prerequisites before generating.
            </p>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
