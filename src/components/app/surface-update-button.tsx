"use client";

import { useState } from "react";
import {
  FileText,
  Layers,
  MessageSquare,
  Mic,
  PenLine,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  getSurfaceUpdateReasons,
  type SurfaceUpdateReason,
} from "@/lib/project-v2";

export type SurfaceUpdateFidelity = "low" | "high" | "both";

const REASON_ICONS = {
  "context-sheets": FileText,
  transcript: Mic,
  comments: MessageSquare,
  briefing: PenLine,
} as const;

// Tooltip body listing why an update is available. Each reason shows its
// source icon, a short label, and the human-readable detail.
function UpdateReasonList({ reasons }: { reasons: SurfaceUpdateReason[] }) {
  return (
    <div className="flex flex-col gap-2 text-left">
      <p className="text-[12px] font-medium leading-tight text-foreground">
        New context available
      </p>
      <ul className="flex flex-col gap-1.5">
        {reasons.map((reason) => {
          const Icon = REASON_ICONS[reason.source];
          return (
            <li key={`${reason.source}-${reason.label}`} className="flex items-start gap-1.5">
              <Icon className="mt-0.5 size-3 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0">
                <span className="font-medium text-foreground">{reason.label}: </span>
                <span className="text-muted-foreground">{reason.detail}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// The shared low / high / both chooser shown when the user clicks an update
// button. `onUpdate` receives the chosen fidelity.
function UpdateFidelityMenuItems({
  onUpdate,
}: {
  onUpdate: (fidelity: SurfaceUpdateFidelity) => void;
}) {
  return (
    <>
      <DropdownMenuItem onClick={() => onUpdate("low")}>
        <PenLine />
        Update low-fidelity
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onUpdate("high")}>
        <Sparkles />
        Update high-fidelity
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onUpdate("both")}>
        <Layers />
        Update both
      </DropdownMenuItem>
    </>
  );
}

// Per-page update affordance: an icon button shown in a page/group header when
// that surface has pending updates. Hovering explains why; clicking opens the
// low / high / both chooser. Renders nothing when there's no update.
export function SurfaceUpdateButton({
  groupName,
  onUpdate,
  className,
  isUpdating = false,
}: {
  groupName: string;
  onUpdate: (fidelity: SurfaceUpdateFidelity) => void;
  className?: string;
  isUpdating?: boolean;
}) {
  const reasons = getSurfaceUpdateReasons(groupName);
  const [menuOpen, setMenuOpen] = useState(false);

  if (reasons.length === 0) {
    return null;
  }

  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    data-canvas-control
                    disabled={isUpdating}
                    className={cn(
                      "relative size-7 shrink-0 text-primary hover:text-primary",
                      className
                    )}
                    aria-label={`Update ${groupName} — ${reasons.length} new ${
                      reasons.length === 1 ? "change" : "changes"
                    } available`}
                  />
                }
              />
            }
          >
            <RefreshCw className={cn("size-4", isUpdating && "animate-spin")} />
            {!isUpdating ? (
              <span
                className="absolute right-1 top-1 size-1.5 rounded-full bg-primary ring-2 ring-background"
                aria-hidden
              />
            ) : null}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Update available</DropdownMenuLabel>
            <UpdateFidelityMenuItems
              onUpdate={(fidelity) => {
                setMenuOpen(false);
                onUpdate(fidelity);
              }}
            />
          </DropdownMenuContent>
        </DropdownMenu>
        <TooltipContent side="bottom" className="max-w-72">
          <UpdateReasonList reasons={reasons} />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Toolbar-level affordance: an "Update all pages" button that batch-updates
// every surface group with a pending update. Shows a count badge and a tooltip
// summarising how many pages have new context. Clicking opens the low / high /
// both chooser. Renders nothing when no page has an update.
export function SurfaceUpdateAllButton({
  groupNames,
  onUpdateAll,
  compact = false,
  isUpdating = false,
}: {
  groupNames: string[];
  onUpdateAll: (fidelity: SurfaceUpdateFidelity) => void;
  compact?: boolean;
  isUpdating?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const groupsWithUpdates = groupNames.filter(
    (name) => getSurfaceUpdateReasons(name).length > 0
  );
  const count = groupsWithUpdates.length;

  if (count === 0) {
    return null;
  }

  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger
            render={
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isUpdating}
                    className={cn(
                      "h-7 shrink-0 gap-1.5 px-2 text-[12px] font-medium text-primary hover:text-primary",
                      compact && "px-2"
                    )}
                    aria-label={`Update all pages — ${count} ${
                      count === 1 ? "page has" : "pages have"
                    } new context`}
                  />
                }
              />
            }
          >
            <RefreshCw className={cn("size-3.5", isUpdating && "animate-spin")} />
            {!compact ? "Update all pages" : null}
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
              {count}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              {count} {count === 1 ? "page has" : "pages have"} new context
            </DropdownMenuLabel>
            {groupsWithUpdates.map((name) => {
              const reasons = getSurfaceUpdateReasons(name);
              return (
                <div key={name} className="px-1.5 py-1">
                  <p className="text-[12px] font-medium leading-tight text-foreground">
                    {name}
                  </p>
                  <ul className="mt-1 flex flex-col gap-1">
                    {reasons.map((reason) => {
                      const Icon = REASON_ICONS[reason.source];
                      return (
                        <li
                          key={`${name}-${reason.source}-${reason.label}`}
                          className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
                        >
                          <Icon className="size-3 shrink-0" aria-hidden />
                          {reason.label}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            <DropdownMenuSeparator />
            <UpdateFidelityMenuItems
              onUpdate={(fidelity) => {
                setMenuOpen(false);
                onUpdateAll(fidelity);
              }}
            />
          </DropdownMenuContent>
        </DropdownMenu>
        <TooltipContent side="bottom" className="max-w-72 text-left">
          <p className="text-[12px] leading-snug">
            {count} {count === 1 ? "page has" : "pages have"} new context available
            (context sheets, meeting transcripts, or comments). Choose to update
            the low-fidelity, high-fidelity, or both prototypes.
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
