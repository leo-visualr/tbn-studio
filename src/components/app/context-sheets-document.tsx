"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import {
  Download,
  Expand,
  FileText,
  Minimize2,
  Printer,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EditOnly } from "@/components/app/edit-gate";

const DOCUMENT_META = {
  fileName: "Northwind_Context_Sheets.pdf",
};

export function ContextSheetsDocument({
  sheetCount,
  children,
  fileName = DOCUMENT_META.fileName,
  subtitle,
  attribution = "Synthesised from the approved briefing, stakeholder interviews, analytics and catalogue audit.",
  attributionBadge = "Generated",
}: {
  sheetCount: number;
  children: ReactNode;
  fileName?: string;
  subtitle?: string;
  attribution?: ReactNode;
  attributionBadge?: string;
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Stable id so multiple viewers on a page each target their own frame.
  const reactId = useId();
  const frameId = `context-sheets-frame-${reactId.replace(/:/g, "")}`;

  const toggleFullscreen = () => {
    const frame = document.getElementById(frameId);
    if (!frame) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void frame.requestFullscreen();
    }
  };

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  return (
    <Card className="flex h-full min-h-0 flex-1 flex-col gap-0 overflow-hidden p-0 ring-[#E2E2E5]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-b-[#E2E2E5] bg-[#F9F9FA] px-4 py-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <FileText className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium">{fileName}</div>
          <div className="truncate text-[11.5px] text-muted-foreground">
            {subtitle ?? `${sheetCount} sheets · PDF document`}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <EditOnly>
            <Button type="button" variant="outline" size="sm">
              <Printer className="size-3.5" />
              Print
            </Button>
            <Button type="button" variant="outline" size="sm">
              <Download className="size-3.5" />
              Download
            </Button>
          </EditOnly>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="size-3.5" /> : <Expand className="size-3.5" />}
          </Button>
        </div>
      </div>

      {/* Page viewer */}
      <div
        id={frameId}
        className={cn(
          "relative flex flex-1 flex-col bg-background",
          isFullscreen
            ? "[&:fullscreen]:h-screen [&:fullscreen]:w-screen [&:fullscreen]:bg-background"
            : "min-h-0"
        )}
      >
        {isFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Exit fullscreen"
            title="Exit fullscreen"
            className="absolute top-3 right-3 z-50 inline-flex size-9 items-center justify-center rounded-full border bg-background/95 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted hover:text-foreground"
          >
            <Minimize2 className="size-4" />
          </button>
        )}
        <div className="flex min-h-0 flex-1 flex-col overflow-auto bg-[#F0F0EF] p-10">
          <div className="my-auto w-full">{children}</div>
        </div>
      </div>

      {/* Source attribution */}
      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-2.5 text-[11.5px] text-muted-foreground">
        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
          {attributionBadge}
        </Badge>
        <span>{attribution}</span>
      </div>
    </Card>
  );
}
