import {
  FileText,
  Mic,
  Sheet as SheetIcon,
  Image as ImageIcon,
  AudioLines,
  Video as VideoIcon,
  ClipboardList,
  Link as LinkIcon,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { SourceArtifact, SourceArtifactKind } from "@/lib/data";

export const SOURCE_ARTIFACT_KIND_META: Record<
  SourceArtifactKind,
  { icon: LucideIcon; label: string; className: string }
> = {
  document: { icon: FileText, label: "Document", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  transcript: { icon: Mic, label: "Transcript", className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  spreadsheet: { icon: SheetIcon, label: "Spreadsheet", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  image: { icon: ImageIcon, label: "Image", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  audio: { icon: AudioLines, label: "Audio", className: "bg-teal-500/10 text-teal-600 dark:text-teal-400" },
  video: { icon: VideoIcon, label: "Video", className: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
  survey: { icon: ClipboardList, label: "Survey", className: "bg-pink-500/10 text-pink-600 dark:text-pink-400" },
  link: { icon: LinkIcon, label: "Link", className: "bg-muted text-muted-foreground" },
};

export function SourceArtifacts({
  artifacts,
  className,
}: {
  artifacts: SourceArtifact[];
  className?: string;
}) {
  if (artifacts.length === 0) return null;

  return (
    <Card className={cn("gap-3 p-4", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <div className="eyebrow">Source artifacts</div>
        <span className="text-[11.5px] text-muted-foreground">
          {artifacts.length} {artifacts.length === 1 ? "source" : "sources"}
        </span>
      </div>

      <SourceArtifactList artifacts={artifacts} />
    </Card>
  );
}

function SourceArtifactList({ artifacts }: { artifacts: SourceArtifact[] }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {artifacts.map((artifact) => {
        const meta = SOURCE_ARTIFACT_KIND_META[artifact.kind];
        const Icon = meta.icon;

        return (
          <li key={artifact.id}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <div className="flex cursor-default items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50" />
                }
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-md",
                    meta.className
                  )}
                >
                  <Icon className="size-3.5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-[12.5px] font-medium leading-none">
                    {artifact.name}
                  </span>
                  <span className="truncate text-[11px] leading-none text-muted-foreground">
                    {artifact.meta} · {artifact.addedBy} · {artifact.addedAt}
                  </span>
                </span>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                align="start"
                className="block max-w-[300px] text-left"
              >
                <span className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-background/60">
                    {meta.label} summary
                  </span>
                  <span className="text-[12px] font-medium leading-snug">
                    {artifact.name}
                  </span>
                  <span className="text-[11.5px] leading-relaxed text-background/80">
                    {artifact.preview}
                  </span>
                </span>
              </TooltipContent>
            </Tooltip>
          </li>
        );
      })}
    </ul>
  );
}

export function SourceArtifactsDropdown({
  artifacts,
  className,
}: {
  artifacts: SourceArtifact[];
  className?: string;
}) {
  if (artifacts.length === 0) return null;

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              className={cn(
                "flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-background px-2 text-[12px] font-medium leading-none text-[#40412F] shadow-[0_0_0_1px_var(--color-border)] transition-colors [&_svg]:text-[#46464A]",
                className
              )}
            />
          }
        >
          <FileText className="size-3" />
          Sources
          <span className="text-muted-foreground">{artifacts.length}</span>
          <ChevronDown className="size-3" />
        </TooltipTrigger>
        <TooltipContent>Source files used to generate this activity</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-[340px] p-2">
        <SourceArtifactList artifacts={artifacts} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
