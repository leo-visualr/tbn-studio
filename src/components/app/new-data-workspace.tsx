"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  UploadCloud,
  FileText,
  X,
} from "lucide-react";

import { ActivityTitle } from "@/components/app/activity-title";
import { TriageList } from "@/components/app/triage-list";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusDot } from "@/components/app/status-dot";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Phase = "empty" | "analysing" | "analysed";

const FILE_NAME = "Northwind_Workshop_2Jun2026.txt";

// Matches the id normalisation in getProjectDataItems so the Data page can
// blink the matching row once the changes are applied.
const FILE_DATA_ID = FILE_NAME.toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

export function NewDataWorkspace({ projectId }: { projectId: string }) {
  const [phase, setPhase] = useState<Phase>("empty");

  // Simulate the document being read once a file is "added".
  useEffect(() => {
    if (phase !== "analysing") return;
    const timer = setTimeout(() => setPhase("analysed"), 1800);
    return () => clearTimeout(timer);
  }, [phase]);

  const hasFile = phase !== "empty";

  return (
    <>
      <div className="mb-7 flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/projects/${projectId}`}
                  aria-label="Return to project"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <ArrowLeft className="size-4 shrink-0 opacity-70" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Return to project</TooltipContent>
          </Tooltip>
          <ActivityTitle title="New Data" description="" />
        </div>
        {phase === "analysed" ? (
          <div className="animate-fade-up flex items-center gap-2">
            <Button
              nativeButton={false}
              render={
                <Link href={`/projects/${projectId}/data?highlight=${FILE_DATA_ID}`} />
              }
            >
              Confirm &amp; apply
            </Button>
          </div>
        ) : null}
      </div>

      {/* Empty state — drop area, vertically centred in the available space */}
      {phase === "empty" ? (
        <div className="flex min-h-[calc(100vh-13rem)] items-center justify-center">
        <button
          type="button"
          onClick={() => setPhase("analysing")}
          className="animate-fade-up flex min-h-[280px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/30 p-8 text-center transition-[background-color,transform,border-color] duration-200 hover:border-foreground/20 hover:bg-muted/50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="mb-3 flex size-11 items-center justify-center rounded-xl border bg-card text-muted-foreground">
            <UploadCloud className="size-5" />
          </span>
          <span className="font-medium">
            Drag a file here, or <span className="underline">browse</span>
          </span>
          <span className="mt-1 text-[12.5px] text-muted-foreground">
            Transcripts, .docx, .pdf, .txt or audio · paste a Google Doc link · max 50&nbsp;MB
          </span>
          <span className="mt-4 flex items-center justify-center gap-2">
            <span className="inline-flex h-8 items-center rounded-md border bg-background px-3 text-[13px] font-medium">
              Paste text
            </span>
            <span className="inline-flex h-8 items-center rounded-md border bg-background px-3 text-[13px] font-medium">
              Paste link
            </span>
          </span>
        </button>
        </div>
      ) : null}

      {/* Source card — appears once a file is added */}
      {hasFile ? (
        <Card className="animate-card-enter mb-8 w-fit max-w-full flex-row items-center gap-3 p-4">
          <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <FileText className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[13.5px] font-medium">{FILE_NAME}</div>
            <div className="text-[12px] text-muted-foreground">
              {phase === "analysing"
                ? "Transcript · 11,240 words · analysing…"
                : "Transcript · 11,240 words · analysed in 6s"}
            </div>
          </div>
          {phase === "analysing" ? (
            <Badge variant="secondary">
              <Loader2 className="mr-1 size-3 animate-spin" />
              Analysing
            </Badge>
          ) : (
            <Badge variant="secondary">
              <StatusDot status="active" className="mr-1" />
              Analysed
            </Badge>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={() => setPhase("empty")}
                  aria-label="Remove file"
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <X className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Remove file</TooltipContent>
          </Tooltip>
        </Card>
      ) : null}

      {/* Analysing placeholder — skeletons stand in for the changes being drafted */}
      {phase === "analysing" ? (
        <div className="animate-fade-up" aria-busy="true" aria-live="polite">
          <div className="mb-3 flex items-center gap-2 text-[12.5px] text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" />
            Reading the transcript and drafting proposed changes…
          </div>
          <div className="space-y-2.5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="rounded-xl border p-4">
                <div className="surface-preview-skeleton mb-3 h-5 w-28 rounded-md" />
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                  <div className="surface-preview-skeleton h-5 w-40 rounded-md" />
                  <div className="flex flex-1 flex-col gap-2 md:flex-row">
                    <div className="surface-preview-skeleton h-12 w-full rounded-lg md:w-[500px]" />
                    <div className="surface-preview-skeleton h-12 w-full rounded-lg md:w-[500px]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Triage — appears once analysis completes */}
      {phase === "analysed" ? (
        <div>
          <TriageList />

          <div
            className="animate-fade-up mt-6 border-t pt-5"
            style={{ animationDelay: "260ms" }}
          >
            <p className="text-[12.5px] text-muted-foreground">
              Applied changes are versioned and can be rolled back from each section&apos;s history.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
