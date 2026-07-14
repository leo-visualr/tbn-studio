"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  Download,
  Expand,
  Shrink,
  Globe,
  History,
  Link2,
  Minimize2,
  Minus,
  Monitor,
  MoreHorizontal,
  PenLine,
  Play,
  Plus,
  RefreshCw,
  Maximize2,
  Waypoints,
  Share2,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  User,
  X,
} from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { SurfaceAgentPanel } from "@/components/app/surface-agent-panel";
import { SurfaceRegenShader } from "@/components/app/surface-regen-shader";
import {
  SurfaceContextFilterPopover,
  SurfaceDesignFrame,
  SurfaceFilterToolbar,
  getPreviewCount,
  getVisibleBreakpoints,
  highFidelityFrameDurationMs,
  prefersReducedMotion,
  surfaceDarkPreviewClass,
  useSurfaceFilters,
  type HighFidelitySelection,
} from "@/components/app/surface-canvas";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getProject,
  getProjectOrganization,
  getOrganizationMemberships,
} from "@/lib/data";
import {
  getProjectSurfaceGroup,
  getProjectSurfaceGroups,
} from "@/lib/project-v2";
import {
  SurfaceDownloadMenu,
  SurfaceDownloadSubmenu,
  downloadGroup,
  downloadPage,
} from "@/components/app/surface-download-menu";
import {
  SurfaceGitButton,
  SurfaceGitSubmenu,
} from "@/components/app/surface-git-button";

const SURFACE_AGENT_STATE_KEY = "tbnos:surface-agent-minimized";
const PERSONA_RAIL_COLORS = [
  "oklch(0.5 0.13 264)",
  "oklch(0.52 0.13 162)",
  "oklch(0.55 0.15 35)",
  "oklch(0.5 0.14 318)",
  "oklch(0.52 0.12 230)",
  "oklch(0.54 0.13 95)",
];

const PERSONA_RAIL_COLOR_OVERRIDES: Record<string, string> = {
  "Procurement manager": "#8E897C",
  "Finance approver": "#A7A7A8",
};

const hashString = (value: string) => {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash);
};

const getPersonaRailColor = (personaName: string) => {
  const override = PERSONA_RAIL_COLOR_OVERRIDES[personaName];
  if (override) {
    return override;
  }

  return PERSONA_RAIL_COLORS[hashString(personaName) % PERSONA_RAIL_COLORS.length];
};

// Use-case marker palette. Variants of the default green (#63A383) plus a few
// complementary hues so multiple side-by-side use cases read as distinct
// sections while staying within the same tonal family.
const USE_CASE_COLORS = [
  "#63A383",
  "#5B8FA8",
  "#A8855B",
  "#8E6FA8",
  "#A85B6F",
  "#6FA85B",
];

const getUseCaseColor = (useCaseIndex: number) =>
  USE_CASE_COLORS[useCaseIndex % USE_CASE_COLORS.length];

// Not every page renders a distinct design per use case — some use cases reuse
// the same screen. For the prototype we model this deterministically: a use
// case only diverges from the page's base design on the pages where its flow
// would actually differ. Use cases that resolve to the same signature share a
// single rendered column, and the marker lists every use case it covers.
//
// Maps a page (by its variant label) to the set of use cases that have a
// bespoke design on that page. Any use case not listed falls back to the
// shared "base" design for that page.
const USE_CASE_DISTINCT_DESIGNS: Record<string, string[]> = {
  // Discovery-style pages differ for a first-time buyer but look the same for
  // every returning/repeat flow.
  Concept: ["First purchase"],
  MVP: ["First purchase"],
  Listing: ["First purchase", "Quote request"],
  Detail: ["Quote request"],
  // Checkout/ordering pages diverge for urgent replenishment but otherwise
  // share the standard ordering screen.
  "Bulk edit": ["Urgent replenishment"],
  "Low stock": ["Urgent replenishment"],
  "Saved order": ["Repeat order"],
};

// A stable signature for a (page, use case) pair. Use cases that share a
// signature share a rendered design.
const getUseCaseDesignSignature = (groupLabel: string, useCaseName: string) => {
  const distinct = USE_CASE_DISTINCT_DESIGNS[groupLabel] ?? [];
  return distinct.includes(useCaseName) ? useCaseName : "__base__";
};

type UseCaseCluster = {
  signature: string;
  // The use cases (in their original selection order) that share this design.
  useCases: { name: string; index: number }[];
};

// Collapse the selected use cases for a page into clusters that share a design,
// preserving selection order.
const clusterUseCasesByDesign = (
  groupLabel: string,
  selectedUseCases: readonly string[]
): UseCaseCluster[] => {
  const clusters: UseCaseCluster[] = [];
  const bySignature = new Map<string, UseCaseCluster>();

  selectedUseCases.forEach((name, index) => {
    const signature = getUseCaseDesignSignature(groupLabel, name);
    const existing = bySignature.get(signature);
    if (existing) {
      existing.useCases.push({ name, index });
      return;
    }
    const cluster: UseCaseCluster = {
      signature,
      useCases: [{ name, index }],
    };
    bySignature.set(signature, cluster);
    clusters.push(cluster);
  });

  return clusters;
};
const MIN_CANVAS_ZOOM = 0.05;
const MIN_FIT_ZOOM = 0.02;
const MAX_CANVAS_ZOOM = 1.45;
// Approximate heights of the floating overlays that sit above the canvas so
// "View all" fits content into the region between them instead of behind them.
const CANVAS_TOP_INSET = 120;
const CANVAS_BOTTOM_INSET = 56;
// Left padding kept clear of the floating title / back-button overlay when
// anchoring to the start of the first design.
const CANVAS_START_INSET = 96;

// Vertical persona rail label. The tooltip is pinned just outside the block's
// left edge (horizontally) but follows the pointer's vertical position. We feed
// a virtual anchor: a zero-height rect at the block's left edge whose vertical
// position mirrors the latest pointer Y.
function PersonaRailLabel({ personaName }: { personaName: string }) {
  const color = getPersonaRailColor(personaName);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pointerYRef = useRef(0);
  const anchor = useRef({
    getBoundingClientRect: () => {
      const triggerRect = triggerRef.current?.getBoundingClientRect();
      const left = triggerRect?.left ?? 0;
      const y = pointerYRef.current;
      return {
        x: left,
        y,
        top: y,
        left,
        right: left,
        bottom: y,
        width: 0,
        height: 0,
      } as DOMRect;
    },
  });

  return (
    <Tooltip>
      <TooltipTrigger
        ref={triggerRef}
        className="mt-[120px] flex w-12 shrink-0 items-start justify-center self-stretch rounded-[8px] py-3"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, #E9E9E9)` }}
        onPointerMove={(event) => {
          pointerYRef.current = event.clientY;
        }}
      >
        <span
          className="flex items-center gap-4 whitespace-nowrap text-[14px] font-medium tracking-normal leading-none [writing-mode:vertical-rl] rotate-180"
          style={{ color }}
        >
          {personaName}
          <User className="size-6 shrink-0 rotate-180" style={{ color }} aria-hidden />
        </span>
      </TooltipTrigger>
      <TooltipContent side="left" anchor={anchor.current}>
        <User className="size-3.5 shrink-0" aria-hidden />
        {personaName}
      </TooltipContent>
    </Tooltip>
  );
}

// Horizontal use-case header. Sits above a use case's column of design groups so
// multiple selected use cases read as distinct, side-by-side sections. When a
// single design serves several use cases, the marker lists every use case it
// covers (each tagged with its own colour) so the sharing is explicit.
function UseCaseLabel({ useCases }: { useCases: { name: string; index: number }[] }) {
  const primary = useCases[0];
  const color = getUseCaseColor(primary.index);
  const isShared = useCases.length > 1;

  return (
    <div className="flex w-full flex-col self-stretch">
      <div
        className="flex h-[42px] w-fit items-center gap-2 rounded-t-[14px] py-1.5 pl-5 pr-4"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 80%, transparent)` }}
      >
        <Waypoints className="size-4 shrink-0 text-white drop-shadow-sm" aria-hidden />
        {isShared ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="cursor-default whitespace-nowrap pr-2 text-[14px] font-medium leading-none tracking-normal text-white drop-shadow-sm" />
              }
            >
              Used by {useCases.length} use cases
            </TooltipTrigger>
            <TooltipContent side="bottom" align="start" className="block text-left">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-background/60">
                Shared design
              </span>
              <span className="flex flex-col gap-1.5">
                {useCases.map((useCase) => (
                  <span key={useCase.name} className="flex items-center gap-2 whitespace-nowrap">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: getUseCaseColor(useCase.index) }}
                      aria-hidden
                    />
                    {useCase.name}
                  </span>
                ))}
              </span>
            </TooltipContent>
          </Tooltip>
        ) : (
          <span className="whitespace-nowrap pr-2 text-[14px] font-medium leading-none tracking-normal text-white drop-shadow-sm">
            {primary.name}
          </span>
        )}
      </div>
      <div
        className="flex h-1 w-full overflow-hidden rounded-full"
        aria-hidden
      >
        {isShared ? (
          useCases.map((useCase) => (
            <span
              key={useCase.name}
              className="h-full flex-1"
              style={{ backgroundColor: getUseCaseColor(useCase.index) }}
            />
          ))
        ) : (
          <span className="h-full w-full" style={{ backgroundColor: color }} />
        )}
      </div>
    </div>
  );
}

// Access levels offered for each person/link in the share popover.
type ShareAccess = "view" | "comment" | "edit";

const SHARE_ACCESS_OPTIONS: {
  value: ShareAccess;
  label: string;
  description: string;
}[] = [
  { value: "view", label: "can view", description: "View the canvas and designs" },
  { value: "comment", label: "can comment", description: "View and leave comments" },
  { value: "edit", label: "can edit", description: "View, comment and edit surfaces" },
];

const shareAccessLabel = (access: ShareAccess) =>
  SHARE_ACCESS_OPTIONS.find((option) => option.value === access)?.label ?? "can view";

const shareInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

interface ShareCandidate {
  name: string;
  email: string;
  initials: string;
  detail: string;
}

// The "can view" control: a dropdown exposing the available access levels and,
// for invited people, a "Remove access" action.
function ShareAccessMenu({
  value,
  onChange,
  onRemove,
}: {
  value: ShareAccess;
  onChange: (access: ShareAccess) => void;
  onRemove?: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-1 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground data-[popup-open]:bg-muted data-[popup-open]:text-foreground"
          />
        }
      >
        {shareAccessLabel(value)}
        <ChevronRight className="size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {SHARE_ACCESS_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onChange(option.value)}
            className="flex items-start gap-2"
          >
            <Check
              className={`mt-0.5 size-3.5 shrink-0 ${
                value === option.value ? "text-primary opacity-100" : "opacity-0"
              }`}
            />
            <span className="flex flex-col">
              <span className="text-[13px] capitalize leading-tight">{option.label}</span>
              <span className="text-[11px] leading-tight text-muted-foreground">
                {option.description}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
        {onRemove ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onRemove}>
              <Trash2 />
              Remove access
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SharePopover({
  open,
  onOpenChange,
  trigger,
  fileName,
  shareUrl,
  ownerName,
  suggestions,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactElement;
  fileName: string;
  shareUrl: string;
  ownerName: string;
  suggestions: ShareCandidate[];
}) {
  const [emails, setEmails] = useState("");
  // Invited people keyed by name, each with their chosen access level.
  const [invited, setInvited] = useState<{ name: string; access: ShareAccess }[]>([]);
  const [linkAccess, setLinkAccess] = useState<ShareAccess>("view");
  const [linkCopied, setLinkCopied] = useState(false);

  const addInvite = (name: string) => {
    setInvited((current) =>
      current.some((person) => person.name === name)
        ? current
        : [...current, { name, access: "view" }]
    );
  };

  const setInviteAccess = (name: string, access: ShareAccess) => {
    setInvited((current) =>
      current.map((person) =>
        person.name === name ? { ...person, access } : person
      )
    );
  };

  const removeInvite = (name: string) => {
    setInvited((current) => current.filter((person) => person.name !== name));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      window.prompt("Copy preview link", shareUrl);
    }
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[360px] border-[0.5px] border-border bg-background/90 p-0 shadow-lg ring-0 backdrop-blur-xl backdrop-saturate-150"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-3.5 py-2.5">
          <p className="text-[13px] font-medium leading-tight">Share this file</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyLink}
            className="h-7 gap-1.5 px-2 text-[12px] text-primary hover:bg-muted hover:text-primary"
          >
            {linkCopied ? (
              <Check className="size-3.5" />
            ) : (
              <Link2 className="size-3.5" />
            )}
            {linkCopied ? "Copied" : "Copy link"}
          </Button>
        </div>

        <div className="px-3.5 py-3">
          <div className="flex items-stretch gap-2">
            <Input
              value={emails}
              onChange={(event) => setEmails(event.target.value)}
              placeholder="Add comma separated emails to invite"
              aria-label="Invite by email"
              className="h-8 flex-1 text-[12px]"
            />
            <Button
              size="sm"
              disabled={emails.trim().length === 0}
              onClick={() => setEmails("")}
              className="h-8 shrink-0"
            >
              Invite
            </Button>
          </div>

          {suggestions.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {suggestions.map((person) => {
                const added = invited.some((entry) => entry.name === person.name);
                return (
                  <button
                    key={person.name}
                    type="button"
                    onClick={() => addInvite(person.name)}
                    title={person.email}
                    className={`inline-flex items-center gap-1.5 rounded-md border-[0.5px] px-2 py-1 text-[12px] transition-colors ${
                      added
                        ? "border-primary/30 bg-primary/10 text-foreground"
                        : "border-border text-foreground/80 hover:bg-muted"
                    }`}
                  >
                    {added ? (
                      <Check className="size-3 text-primary" />
                    ) : (
                      <Plus className="size-3 text-muted-foreground" />
                    )}
                    {person.name}
                  </button>
                );
              })}
            </div>
          ) : null}

          <p className="mt-4 text-[12px] font-medium text-muted-foreground">
            Who has access
          </p>
          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-full border-[0.5px] border-border text-muted-foreground">
                  <Globe className="size-3.5" />
                </span>
                <span className="text-[13px]">Anyone with the link</span>
              </div>
              <ShareAccessMenu
                value={linkAccess}
                onChange={setLinkAccess}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Avatar className="size-7">
                  <AvatarImage src={getAvatarSrc(ownerName)} alt={ownerName} />
                  <AvatarFallback className="text-[11px]">
                    {shareInitials(ownerName)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[13px]">
                  {ownerName}{" "}
                  <span className="text-muted-foreground">(you)</span>
                </span>
              </div>
              <span className="px-1.5 text-[13px] text-muted-foreground">
                owner
              </span>
            </div>

            {invited.map((person) => {
              const candidate = suggestions.find((entry) => entry.name === person.name);
              return (
                <div key={person.name} className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar className="size-7">
                      <AvatarImage src={getAvatarSrc(person.name)} alt={person.name} />
                      <AvatarFallback className="text-[11px]">
                        {shareInitials(person.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] leading-tight">{person.name}</span>
                      {candidate ? (
                        <span className="block truncate text-[11px] leading-tight text-muted-foreground">
                          {candidate.detail}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <ShareAccessMenu
                    value={person.access}
                    onChange={(access) => setInviteAccess(person.name, access)}
                    onRemove={() => removeInvite(person.name)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <p className="truncate border-t border-border px-3.5 py-2 text-[11px] text-muted-foreground">
          Sharing {fileName}
        </p>
      </PopoverContent>
    </Popover>
  );
}

export default function SurfaceGroupCanvasPage({
  params,
}: {
  params: Promise<{ id: string; group: string }>;
}) {
  const { id, group: groupSlug } = use(params);
  const project = getProject(id);
  const surface = getProjectSurfaceGroup(id, groupSlug);
  const filters = useSurfaceFilters();

  // People who can be invited to this surface: the TBN studio team plus the
  // client organisation's members, drawn from the real project memberships and
  // excluding the project owner (already listed as "you").
  const projectOrg = getProjectOrganization(id);
  const shareSuggestions: ShareCandidate[] = [
    ...getOrganizationMemberships("tbn"),
    ...getOrganizationMemberships(projectOrg.id).filter(
      (member) => member.organizationId !== "tbn"
    ),
  ]
    .filter((member) => member.name !== project.lead)
    .map((member) => ({
      name: member.name,
      email: member.email,
      initials: member.initials,
      detail:
        member.organizationId === "tbn"
          ? `TBN Studio · ${member.role}`
          : `${projectOrg.name} · ${member.role}`,
    }));
  const canvasRef = useRef<HTMLDivElement>(null);
  const designsRef = useRef<HTMLDivElement>(null);
  const hasCenteredCanvasRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  const lastPointerDownRef = useRef<{
    time: number;
    x: number;
    y: number;
    frameKey: string;
  } | null>(null);
  // Remembers the view (zoom + scroll) before zooming to 100% on a frame, so a
  // second double-click on the same frame restores the previous zoom level.
  const previousViewRef = useRef<{
    frameKey: string;
    zoom: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  // Handle for the in-flight zoom/scroll animation so it can be cancelled when a
  // new zoom is requested or the user starts panning.
  const viewAnimationRef = useRef<number | null>(null);
  const [zoom, setZoom] = useState(1);
  // Mirror of `zoom` for reads inside long-lived callbacks (the mount-time ref
  // callback, deferred timers) whose closures would otherwise see a stale zoom.
  const zoomRef = useRef(1);
  // Top-left origin of the scaled designs layer, in the scroll container's
  // content coordinates. The dot grid is anchored here so it scales out from the
  // same point as the designs (keeping dots locked to the screens during zoom).
  const [designOrigin, setDesignOrigin] = useState({ left: 0, top: 0 });
  const [zoomInput, setZoomInput] = useState<string | null>(null);
  const [isAgentMinimized, setIsAgentMinimized] = useState(() => {
    if (typeof window === "undefined") return true;

    const stored = window.localStorage.getItem(SURFACE_AGENT_STATE_KEY);
    return stored ? stored === "true" : true;
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const previewHref = `/projects/${id}/surfaces/${groupSlug}/preview`;

  const openPreview = () => {
    window.open(previewHref, "_blank", "noopener,noreferrer");
  };
  // Page group keys (e.g. "Procurement manager-Catalog-0") currently playing the
  // simulated "regenerating surface" animation.
  const [regeneratingGroups, setRegeneratingGroups] = useState<Record<string, boolean>>({});
  const regenTimersRef = useRef<Record<string, number>>({});
  // Individual frame keys currently mid "high-fidelity generation". Each frame
  // generates independently and finishes on its own staggered, difficulty-
  // weighted timer, so the canvas fills in fluidly rather than all-at-once or
  // strictly in sequence. Cleared per-frame when the frame "completes" (then it
  // reveals via the existing fade-in).
  const [generatingFrames, setGeneratingFrames] = useState<Record<string, boolean>>({});
  const generateTimersRef = useRef<Record<string, number>>({});
  // `${breakpoint}|${colorMode}` combinations the user has already generated in
  // high-fidelity. Lets the approval dialog show what's left, so the rest can be
  // generated in a later pass.
  const [generatedCombos, setGeneratedCombos] = useState<Set<string>>(
    () => new Set()
  );
  const visibleBreakpoints = getVisibleBreakpoints(filters.selectedBreakpoints);

  // Simulates a regeneration pass on a single page group: marks it as
  // regenerating, then clears it after a short, randomized delay so the canvas
  // returns to its normal state on its own.
  const startGroupRegeneration = (groupKey: string) => {
    if (regenTimersRef.current[groupKey]) {
      window.clearTimeout(regenTimersRef.current[groupKey]);
    }

    setRegeneratingGroups((current) => ({ ...current, [groupKey]: true }));

    regenTimersRef.current[groupKey] = window.setTimeout(() => {
      setRegeneratingGroups((current) => {
        const next = { ...current };
        delete next[groupKey];
        return next;
      });
      delete regenTimersRef.current[groupKey];
    }, 3200 + Math.random() * 1400);
  };

  // Regenerates every visible page group (all personas) at once.
  const startSurfaceRegeneration = () => {
    filters.selectedPersonas.forEach((personaName) => {
      designGroups.forEach((group) => {
        startGroupRegeneration(`${personaName}-${group.key}`);
      });
    });
  };

  // Kicks off the simulated high-fidelity generation for the chosen breakpoints
  // and color mode(s): records the selection as generated, marks the matching
  // visible frames as "generating", then schedules each to complete on its own
  // weighted timer so harder screens reveal later. Honours reduced-motion by
  // completing almost immediately. Breakpoints the user didn't pick are left for
  // a later pass.
  const startHighFidelityGeneration = (selection: HighFidelitySelection) => {
    const reducedMotion = prefersReducedMotion();

    // Record every chosen breakpoint × color-mode combo as generated.
    setGeneratedCombos((current) => {
      const next = new Set(current);
      selection.breakpoints.forEach((breakpoint) => {
        selection.colorModes.forEach((mode) => {
          next.add(`${breakpoint}|${mode}`);
        });
      });
      return next;
    });

    // Only animate the frames the user can currently see: the selected
    // breakpoints rendered in the active color mode. Other color modes are
    // recorded as generated and reveal instantly when toggled to.
    const selectedBreakpoints = new Set(selection.breakpoints);
    const frameKeys: { key: string; breakpoint: string; variantIndex: number }[] = [];
    filters.selectedPersonas.forEach((personaName) => {
      designGroups.forEach((group) => {
        const useCaseClusters =
          filters.selectedUseCases.length > 1
            ? clusterUseCasesByDesign(group.label, filters.selectedUseCases)
            : [{ signature: "__single__" }];
        useCaseClusters.forEach((cluster) => {
          group.breakpoints
            .filter((design) => selectedBreakpoints.has(design.breakpoint))
            .forEach((design) => {
              frameKeys.push({
                key: `${personaName}-${cluster.signature}-${design.key}`,
                breakpoint: design.breakpoint,
                variantIndex: group.index,
              });
            });
        });
      });
    });

    // Clear any in-flight generation timers before starting a fresh pass.
    Object.values(generateTimersRef.current).forEach((timer) =>
      window.clearTimeout(timer)
    );
    generateTimersRef.current = {};

    setGeneratingFrames(
      Object.fromEntries(frameKeys.map(({ key }) => [key, true]))
    );

    frameKeys.forEach(({ key, breakpoint, variantIndex }) => {
      const duration = reducedMotion
        ? 200 + Math.random() * 150
        : highFidelityFrameDurationMs(key, variantIndex, breakpoint);
      generateTimersRef.current[key] = window.setTimeout(() => {
        setGeneratingFrames((current) => {
          const next = { ...current };
          delete next[key];
          return next;
        });
        delete generateTimersRef.current[key];
      }, duration);
    });
  };

  useEffect(() => {
    const timers = regenTimersRef.current;
    const genTimers = generateTimersRef.current;
    return () => {
      Object.values(timers).forEach((timer) => window.clearTimeout(timer));
      Object.values(genTimers).forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    return () => {
      if (viewAnimationRef.current !== null) {
        window.cancelAnimationFrame(viewAnimationRef.current);
      }
    };
  }, []);

  const toggleSurfaceAgent = () => {
    setIsAgentMinimized((current) => {
      const next = !current;
      window.localStorage.setItem(SURFACE_AGENT_STATE_KEY, String(next));
      return next;
    });
  };

  // Keep React state in sync with the browser's native fullscreen state so the
  // canvas overlay and exit controls reflect reality even when the user exits
  // via the browser (Escape / native UI).
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement !== null);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Enters/exits the browser's native fullscreen on the canvas frame. State is
  // driven by the `fullscreenchange` listener above, not set directly here.
  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }

    const frame = document.getElementById("surface-canvas-frame");
    void frame?.requestFullscreen();
  };

  if (!surface) {
    return (
      <AppShell
        context="project"
        projectId={id}
        crumbs={[
          { label: project.name, href: `/projects/${id}` },
          { label: "Surfaces", href: `/projects/${id}/surfaces` },
          { label: "Not found" },
        ]}
      >
        <Card className="items-center p-10 text-center">
          <p className="text-[13.5px] text-muted-foreground">
            This surface group could not be found.
          </p>
          <Button className="mt-2" variant="outline" nativeButton={false} render={<Link href={`/projects/${id}/surfaces`} />}>
            Back to surfaces
          </Button>
        </Card>
      </AppShell>
    );
  }

  const previewCount = getPreviewCount({
    coverage: surface.coverage,
    persona: filters.persona,
    useCase: filters.useCase,
    stage: filters.stage,
  });
  const allSurfaceGroups = getProjectSurfaceGroups(id);
  const designGroups = Array.from({ length: previewCount }).map((_, index) => {
    const variant = surface.variants[index % surface.variants.length];
    const label = index < surface.variants.length ? variant : `${variant} ${index + 1}`;

    return {
      key: `${surface.name}-${index}`,
      label,
      index,
      breakpoints: visibleBreakpoints.map((breakpoint) => ({
        key: `${surface.name}-${index}-${breakpoint}`,
        label,
        breakpoint,
        index,
      })),
    };
  });
  // Pages rendered for a single breakpoint × color mode: every persona row times
  // the number of use-case columns on each page (use cases that share a design
  // collapse into one column). This is the per-breakpoint screen count the
  // approval dialog uses to estimate generation cost.
  const clusterCountForGroup = (groupLabel: string) =>
    filters.selectedUseCases.length > 1
      ? clusterUseCasesByDesign(groupLabel, filters.selectedUseCases).length
      : 1;
  const pagesPerBreakpoint =
    filters.selectedPersonas.length *
    designGroups.reduce(
      (sum, group) => sum + clusterCountForGroup(group.label),
      0
    );
  const breakpointFrameWidths: Record<(typeof visibleBreakpoints)[number], string> = {
    Desktop: "w-[1180px]",
    Tablet: "w-[720px]",
    Mobile: "w-[390px]",
  };
  const breakpointFramePixelWidths: Record<(typeof visibleBreakpoints)[number], number> = {
    Desktop: 1180,
    Tablet: 720,
    Mobile: 390,
  };
  const pageGroupRailWidth =
    visibleBreakpoints.reduce((sum, breakpoint) => sum + breakpointFramePixelWidths[breakpoint], 0) +
    Math.max(0, visibleBreakpoints.length - 1) * 32;
  // The page header bar spans every rendered use-case column of the same page
  // so they read as one page with side-by-side variations. Each column is a
  // block of breakpoint frames (pageGroupRailWidth wide) and columns are
  // separated by a gap-16 (64px) gutter. The column count is per-page because
  // use cases that share a design collapse into a single column.
  const pageHeaderRailWidthFor = (columnCount: number) =>
    pageGroupRailWidth * Math.max(1, columnCount) +
    Math.max(0, Math.max(1, columnCount) - 1) * 64;
  const breakpointIcons = {
    Desktop: Monitor,
    Tablet,
    Mobile: Smartphone,
  };

  const cancelViewAnimation = () => {
    if (viewAnimationRef.current !== null) {
      window.cancelAnimationFrame(viewAnimationRef.current);
      viewAnimationRef.current = null;
    }
  };

  // Smoothly tweens the zoom (scale) and the canvas scroll position together so
  // they stay perfectly in sync, avoiding the hard "snap" of an instant jump.
  const animateView = (
    targetZoom: number,
    targetScrollLeft: number,
    targetScrollTop: number,
    duration = 240,
    easing: (t: number) => number = (t) => 1 - Math.pow(1 - t, 3)
  ) => {
    const canvas = canvasRef.current;

    // Keep the ref in lockstep with state so reads in deferred callbacks (the
    // mount entrance) never see a stale zoom while the effect is still pending.
    const applyZoom = (value: number) => {
      zoomRef.current = value;
      setZoom(value);
    };

    if (!canvas) {
      applyZoom(targetZoom);
      return;
    }

    cancelViewAnimation();

    const startZoom = zoomRef.current;
    const startScrollLeft = canvas.scrollLeft;
    const startScrollTop = canvas.scrollTop;

    // Clamp against the LIVE scroll bounds each frame, not once up front: the
    // scrollable area grows/shrinks as the zoom animates, so a target computed
    // for the destination zoom would be wrongly clamped by the (different)
    // bounds at the current zoom — which is what made a zoom-in undershoot and
    // land off-target. `applyClampedScroll` re-reads the bounds at apply time.
    const applyClampedScroll = (left: number, top: number) => {
      canvas.scrollLeft = Math.max(0, Math.min(left, canvas.scrollWidth - canvas.clientWidth));
      canvas.scrollTop = Math.max(0, Math.min(top, canvas.scrollHeight - canvas.clientHeight));
    };

    if (duration <= 0 || (Math.abs(startZoom - targetZoom) < 0.0005 &&
      Math.abs(startScrollLeft - targetScrollLeft) < 0.5 &&
      Math.abs(startScrollTop - targetScrollTop) < 0.5)) {
      applyZoom(targetZoom);
      // Apply scroll after the new scale has painted so the bounds reflect the
      // target zoom.
      window.requestAnimationFrame(() => {
        applyClampedScroll(targetScrollLeft, targetScrollTop);
      });
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easing(progress);

      applyZoom(startZoom + (targetZoom - startZoom) * eased);
      applyClampedScroll(
        startScrollLeft + (targetScrollLeft - startScrollLeft) * eased,
        startScrollTop + (targetScrollTop - startScrollTop) * eased
      );

      if (progress < 1) {
        viewAnimationRef.current = window.requestAnimationFrame(step);
      } else {
        viewAnimationRef.current = null;
      }
    };

    viewAnimationRef.current = window.requestAnimationFrame(step);
  };

  const clampZoom = (value: number) =>
    Math.min(MAX_CANVAS_ZOOM, Math.max(MIN_CANVAS_ZOOM, value));

  // Resets to 100% and anchors the viewport to the start (top-left) of the
  // first design in the first persona row, clearing the floating overlays.
  const resetZoomToStart = () => {
    previousViewRef.current = null;

    const canvas = canvasRef.current;
    const designGroup = designsRef.current;

    if (!canvas || !designGroup) {
      setZoom(1);
      return;
    }

    const nextZoom = 1;

    // Anchor on the first design frame's top-left corner. Convert its current
    // on-screen position into unscaled content coordinates so the target scroll
    // can be computed for the new zoom without an intermediate jump.
    const firstFrame = designGroup.querySelector<HTMLElement>("[data-design-frame]");
    const anchor = firstFrame ?? designGroup;
    const canvasRect = canvas.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();

    const contentLeft =
      (canvas.scrollLeft + (anchorRect.left - canvasRect.left) - designGroup.offsetLeft) / zoom;
    const contentTop =
      (canvas.scrollTop + (anchorRect.top - canvasRect.top) - designGroup.offsetTop) / zoom;

    const targetScrollLeft = designGroup.offsetLeft + contentLeft * nextZoom - CANVAS_START_INSET;
    const targetScrollTop = designGroup.offsetTop + contentTop * nextZoom - CANVAS_TOP_INSET;

    animateView(nextZoom, targetScrollLeft, targetScrollTop);
  };

  const zoomCanvasAtPoint = (
    nextZoom: number,
    clientX: number,
    clientY: number,
    duration = 240
  ) => {
    previousViewRef.current = null;
    const canvas = canvasRef.current;
    const designGroup = designsRef.current;

    if (!canvas || !designGroup) {
      setZoom(nextZoom);
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();
    const pointerX = clientX - canvasRect.left;
    const pointerY = clientY - canvasRect.top;
    const contentX = (canvas.scrollLeft + pointerX - designGroup.offsetLeft) / zoom;
    const contentY = (canvas.scrollTop + pointerY - designGroup.offsetTop) / zoom;

    const targetScrollLeft = designGroup.offsetLeft + contentX * nextZoom - pointerX;
    const targetScrollTop = designGroup.offsetTop + contentY * nextZoom - pointerY;

    animateView(nextZoom, targetScrollLeft, targetScrollTop, duration);
  };

  const zoomCanvasToCenter = (nextZoom: number, duration = 240) => {
    const canvas = canvasRef.current;

    if (!canvas) {
      setZoom(nextZoom);
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();
    zoomCanvasAtPoint(
      nextZoom,
      canvasRect.left + canvas.clientWidth / 2,
      canvasRect.top + canvas.clientHeight / 2,
      duration
    );
  };

  // Entry view: scale the designs to fit the canvas height, anchor their left
  // edge just inside the left margin, and centre them vertically within the
  // region left clear by the floating overlays. This is what the canvas shows
  // when it first opens, matching the reference framing.
  const fitDesignsLeftAligned = (animate = true) => {
    previousViewRef.current = null;
    const canvas = canvasRef.current;
    const designGroup = designsRef.current;

    if (!canvas || !designGroup) {
      return;
    }

    const availableHeight = Math.max(
      0,
      canvas.clientHeight - CANVAS_TOP_INSET - CANVAS_BOTTOM_INSET
    );
    const availableWidth = Math.max(0, canvas.clientWidth - CANVAS_START_INSET - 48);

    const contentWidth = Math.max(designGroup.offsetWidth, designGroup.scrollWidth);
    const contentHeight = Math.max(designGroup.offsetHeight, designGroup.scrollHeight);

    if (contentWidth <= 0 || contentHeight <= 0) {
      return;
    }

    // Fit to the available height (with a little breathing room), but never let
    // the content overflow the available width and never exceed 100%.
    const heightFit = (availableHeight / contentHeight) * 0.9;
    const widthFit = availableWidth / contentWidth;
    const nextZoom = Math.min(1, Math.max(MIN_FIT_ZOOM, Math.min(heightFit, widthFit)));

    const visualHeight = designGroup.offsetHeight * nextZoom;
    const visibleCenterY =
      CANVAS_TOP_INSET + (canvas.clientHeight - CANVAS_TOP_INSET - CANVAS_BOTTOM_INSET) / 2;

    // Left edge sits at CANVAS_START_INSET from the canvas's left; content is
    // centred vertically in the open region.
    const targetScrollLeft = designGroup.offsetLeft - CANVAS_START_INSET;
    const targetScrollTop = designGroup.offsetTop + visualHeight / 2 - visibleCenterY;

    animateView(nextZoom, targetScrollLeft, targetScrollTop, animate ? 240 : 0);
  };

  // Toggles a frame between its previous view and a 100% top-left anchored view.
  // First double-click zooms to 100% and anchors the frame's top-left corner;
  // a second double-click on the same frame restores the prior zoom and scroll.
  const focusDesignFrame = (frameKey: string) => {
    const canvas = canvasRef.current;
    const designGroup = designsRef.current;

    if (!canvas || !designGroup) {
      return;
    }

    const previous = previousViewRef.current;

    if (previous && previous.frameKey === frameKey) {
      previousViewRef.current = null;
      animateView(previous.zoom, previous.scrollLeft, previous.scrollTop);
      return;
    }

    const frame = designGroup.querySelector<HTMLElement>(
      `[data-frame-key="${CSS.escape(frameKey)}"]`
    );

    if (!frame) {
      return;
    }

    const currentZoom = zoomRef.current;

    previousViewRef.current = {
      frameKey,
      zoom: currentZoom,
      scrollLeft: canvas.scrollLeft,
      scrollTop: canvas.scrollTop,
    };

    const nextZoom = 1;

    // Convert the frame's current on-screen position into unscaled content
    // coordinates so the target scroll for 100% zoom is known up front.
    const canvasRect = canvas.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    const contentLeft =
      (canvas.scrollLeft + (frameRect.left - canvasRect.left) - designGroup.offsetLeft) / currentZoom;
    const contentTop =
      (canvas.scrollTop + (frameRect.top - canvasRect.top) - designGroup.offsetTop) / currentZoom;

    const targetScrollLeft = designGroup.offsetLeft + contentLeft * nextZoom - CANVAS_START_INSET;
    const targetScrollTop = designGroup.offsetTop + contentTop * nextZoom - CANVAS_TOP_INSET;

    animateView(nextZoom, targetScrollLeft, targetScrollTop);
  };

  const commitZoomInput = () => {
    if (zoomInput === null) {
      return;
    }

    const parsed = Number(zoomInput);

    if (!Number.isNaN(parsed) && zoomInput.trim() !== "") {
      zoomCanvasToCenter(clampZoom(parsed / 100));
    }

    setZoomInput(null);
  };

  // Fade the dot grid with zoom so it doesn't read as a dense, intense field
  // when zoomed out. Opacity tracks the zoom percentage (zoom 1 = 100%),
  // clamped so it never drops below 20% or exceeds 100%.
  const dotOpacity = Math.min(1, Math.max(0.2, zoom));

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Surfaces", href: `/projects/${id}/surfaces` },
        { label: surface.name },
      ]}
        mainClassName="h-[calc(100vh-56px)] overflow-hidden p-0 md:p-0"
        contentClassName="h-full animate-none"
    >
        <div className={`h-full min-h-0 ${filters.colorMode === "Dark" ? surfaceDarkPreviewClass : ""}`}>
          <div
            id="surface-canvas-frame"
            className={
              isFullscreen
                ? "fixed inset-0 z-50 bg-[#F5F5F5]"
                : "relative h-full min-h-0"
            }
          >
            <div className="relative h-full min-h-0 w-full overflow-hidden">
            <div
              ref={canvasRef}
              className="h-full min-h-0 cursor-grab touch-none select-none overflow-auto rounded-xl bg-[#F0F0EF] p-8 pb-[100vh] pl-[50vw] pr-[100vw] pt-80 [background-attachment:local] active:cursor-grabbing"
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, rgba(207, 207, 207, ${dotOpacity}) 1px, transparent 0)`,
                backgroundSize: `${18 * zoom}px ${18 * zoom}px`,
                backgroundPosition: `${designOrigin.left}px ${designOrigin.top}px`,
              }}
              onPointerDownCapture={(event) => {
                if (event.button !== 0) {
                  return;
                }

                if (
                  event.target instanceof Element &&
                  event.target.closest("button, a, input, textarea, select, [role='button'], [data-canvas-control]")
                ) {
                  return;
                }

                const canvas = canvasRef.current;

                if (!canvas) {
                  return;
                }

                // Manual double-click detection. The canvas captures the
                // pointer on the first pointerdown, which suppresses the native
                // dblclick event, so we detect it ourselves here.
                const frameEl =
                  event.target instanceof Element
                    ? event.target.closest<HTMLElement>("[data-frame-key]")
                    : null;
                const frameKey = frameEl?.dataset.frameKey ?? null;

                if (frameKey) {
                  const now = Date.now();
                  const last = lastPointerDownRef.current;
                  const isDoubleClick =
                    last !== null &&
                    last.frameKey === frameKey &&
                    now - last.time < 350 &&
                    Math.abs(event.clientX - last.x) < 8 &&
                    Math.abs(event.clientY - last.y) < 8;

                  if (isDoubleClick) {
                    lastPointerDownRef.current = null;
                    focusDesignFrame(frameKey);
                    event.preventDefault();
                    return;
                  }

                  lastPointerDownRef.current = {
                    time: now,
                    x: event.clientX,
                    y: event.clientY,
                    frameKey,
                  };
                } else {
                  lastPointerDownRef.current = null;
                }

                cancelViewAnimation();
                dragRef.current = {
                  pointerId: event.pointerId,
                  startX: event.clientX,
                  startY: event.clientY,
                  scrollLeft: canvas.scrollLeft,
                  scrollTop: canvas.scrollTop,
                };
                canvas.setPointerCapture(event.pointerId);
                event.preventDefault();
              }}
              onPointerMoveCapture={(event) => {
                const drag = dragRef.current;
                const canvas = canvasRef.current;

                if (!drag || !canvas || drag.pointerId !== event.pointerId) {
                  return;
                }

                canvas.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
                canvas.scrollTop = drag.scrollTop - (event.clientY - drag.startY);
                event.preventDefault();
              }}
              onPointerUpCapture={(event) => {
                const canvas = canvasRef.current;

                if (canvas?.hasPointerCapture(event.pointerId)) {
                  canvas.releasePointerCapture(event.pointerId);
                }

                dragRef.current = null;
              }}
              onPointerCancelCapture={(event) => {
                const canvas = canvasRef.current;

                if (canvas?.hasPointerCapture(event.pointerId)) {
                  canvas.releasePointerCapture(event.pointerId);
                }

                dragRef.current = null;
              }}
              onWheelCapture={(event) => {
                const canvas = canvasRef.current;

                if (!canvas) {
                  return;
                }

                event.preventDefault();

                // Zoom on pinch (ctrlKey, emitted by trackpad pinch) or when
                // the user holds CMD (metaKey on macOS) / CTRL while scrolling.
                if (event.ctrlKey || event.metaKey) {
                  const nextZoom = Math.min(
                    MAX_CANVAS_ZOOM,
                    Math.max(
                      MIN_CANVAS_ZOOM,
                      Number((zoom * Math.exp(-event.deltaY * 0.005)).toFixed(3))
                    )
                  );

                  // Wheel/trackpad zoom should track the gesture instantly,
                  // so skip the easing tween here.
                  zoomCanvasAtPoint(nextZoom, event.clientX, event.clientY, 0);
                  return;
                }

                cancelViewAnimation();
                canvas.scrollLeft += event.deltaX;
                canvas.scrollTop += event.deltaY;
              }}
            >
              <div
                ref={(node) => {
                  designsRef.current = node;
                  if (!node || hasCenteredCanvasRef.current) {
                    return;
                  }

                  setDesignOrigin({ left: node.offsetLeft, top: node.offsetTop });
                  hasCenteredCanvasRef.current = true;
                  // Opening framing: scale the designs to the canvas height,
                  // left-aligned and vertically centred. Re-run after layout
                  // settles in case frames hadn't reached final size on first
                  // measure.
                  window.requestAnimationFrame(() => {
                    window.requestAnimationFrame(() => {
                      fitDesignsLeftAligned(false);
                      window.setTimeout(() => fitDesignsLeftAligned(false), 140);
                    });
                  });
                }}
                className="flex w-max origin-top-left flex-col items-start gap-80"
                style={{ transform: `scale(${zoom})` }}
              >
                {filters.selectedPersonas.map((personaName, personaIndex) => (
                  <div key={personaName} className="flex items-stretch gap-40">
                    <PersonaRailLabel personaName={personaName} />
                    <div className="flex w-max items-start gap-40">
                {designGroups.map((group, groupIndex) => {
                  const groupKey = `${personaName}-${group.key}`;
                  const isRegenerating = Boolean(regeneratingGroups[groupKey]);
                  // Collapse use cases that share this page's design into a
                  // single column. Multi-select only — a single use case never
                  // shows the marker.
                  const useCaseClusters =
                    filters.selectedUseCases.length > 1
                      ? clusterUseCasesByDesign(group.label, filters.selectedUseCases)
                      : [
                          {
                            signature: "__single__",
                            useCases: [
                              { name: filters.selectedUseCases[0] ?? "", index: 0 },
                            ],
                          },
                        ];
                  return (
                  <div key={groupKey} className="shrink-0">
                    <div
                      className="mb-10"
                      style={{ width: pageHeaderRailWidthFor(useCaseClusters.length) }}
                    >
                      <div className="flex h-[42px] w-fit items-center gap-0 rounded-t-xl border-[0.5px] border-border bg-muted py-1.5 pl-1.5 pr-1 backdrop-blur-xl backdrop-saturate-150">
                        <h2 className="truncate px-2 text-[13px] font-medium leading-tight text-foreground">
                          {group.label}
                        </h2>
                        <span className="mx-2 h-5 w-px shrink-0 bg-[#A7A7A8]/60" aria-hidden />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          data-canvas-control
                          className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                          aria-label={`Play ${group.label} prototype`}
                          title="Play prototype"
                          onClick={openPreview}
                        >
                          <Play className="size-4" />
                        </Button>
                        {isRegenerating ? (
                          <span className="ml-1 inline-flex items-center gap-1.5 self-center rounded-full border-[0.5px] border-primary/30 bg-[linear-gradient(110deg,transparent,color-mix(in_oklch,var(--primary),transparent_80%),transparent)] px-2 py-1 text-[11px] font-medium leading-none text-primary animate-surface-regen-shimmer">
                            <Sparkles className="size-3 animate-pulse" />
                            Regenerating…
                          </span>
                        ) : null}
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                                aria-label={`${group.label} actions`}
                                title={`${group.label} actions`}
                                data-canvas-control
                              />
                            }
                          >
                            <MoreHorizontal className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem>
                              <PenLine />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <History />
                              Version history
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={isRegenerating}
                              onClick={() => startGroupRegeneration(groupKey)}
                            >
                              <RefreshCw />
                              Re-generate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                downloadPage(project.name, surface, group.label)
                              }
                            >
                              <Download />
                              Download page
                            </DropdownMenuItem>
                            <SurfaceDownloadSubmenu
                              projectName={project.name}
                              surface={surface}
                              variantLabel={group.label}
                              allSurfaces={allSurfaceGroups}
                            />
                            <SurfaceGitSubmenu
                              projectId={id}
                              scopeLabel={`${surface.name} — ${group.label}`}
                            />
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive">
                              <Trash2 />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="h-1 w-full rounded-b-full bg-[#A7A7A8]" aria-hidden />
                    </div>
                    <div className="flex items-start gap-16">
                    {useCaseClusters.map((cluster, clusterIndex) => {
                    return (
                    <div key={cluster.signature} className="flex flex-col items-start gap-4">
                      {filters.selectedUseCases.length > 1 ? (
                        <UseCaseLabel useCases={cluster.useCases} />
                      ) : null}
                      <div className="flex items-start gap-8">
                      {group.breakpoints.map((design, breakpointIndex) => {
                      const frameKey = `${personaName}-${cluster.signature}-${design.key}`;
                      const isGenerating = Boolean(generatingFrames[frameKey]);
                      return (
                      <div
                        key={frameKey}
                        data-frame-key={frameKey}
                        className="group/frame relative shrink-0"
                        title="Double-click to zoom to this page"
                        {...(personaIndex === 0 && clusterIndex === 0 && groupIndex === 0 && breakpointIndex === 0
                          ? { "data-design-frame": "" }
                          : {})}
                      >
                        <span className="absolute left-0 top-3 h-[1.05rem] w-px -translate-y-1/2 bg-[#8E897C]/50 opacity-0 transition-opacity duration-150 group-hover/frame:opacity-100" aria-hidden />
                        <span className="absolute right-0 top-3 h-[1.05rem] w-px -translate-y-1/2 bg-[#8E897C]/50 opacity-0 transition-opacity duration-150 group-hover/frame:opacity-100" aria-hidden />
                        {(() => {
                          const BreakpointIcon = breakpointIcons[design.breakpoint];
                          return (
                            <div
                              className={`mb-2 flex h-6 items-center gap-2 opacity-0 transition-opacity duration-150 group-hover/frame:opacity-100 data-[popup-open]:opacity-100 ${
                                breakpointFrameWidths[design.breakpoint]
                              }`}
                            >
                              <span className="h-px min-w-4 flex-1 bg-[#8E897C]/50" aria-hidden />
                              <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium leading-none text-[#8E897C]">
                                <BreakpointIcon className={design.breakpoint === "Tablet" ? "size-3.5 rotate-90" : "size-3"} />
                                {design.breakpoint}
                              </span>
                              <span className="h-px min-w-4 flex-1 bg-[#8E897C]/50" aria-hidden />
                              <DropdownMenu>
                                <DropdownMenuTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon-sm"
                                      className="size-5 shrink-0 text-[#8E897C] hover:text-foreground data-[popup-open]:text-foreground"
                                      aria-label={`${design.label} ${design.breakpoint} actions`}
                                      title={`${design.label} (${design.breakpoint}) actions`}
                                      data-canvas-control
                                    />
                                  }
                                >
                                  <MoreHorizontal className="size-3.5" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                  <DropdownMenuItem
                                    onClick={() =>
                                      downloadPage(
                                        project.name,
                                        surface,
                                        design.label,
                                        design.breakpoint
                                      )
                                    }
                                  >
                                    <Download />
                                    Download {design.breakpoint}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      downloadPage(project.name, surface, design.label)
                                    }
                                  >
                                    <Download />
                                    Download page
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => downloadGroup(project.name, surface)}
                                  >
                                    <Download />
                                    Download group
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <SurfaceGitSubmenu
                                    projectId={id}
                                    scopeLabel={`${surface.name} — ${design.label} (${design.breakpoint})`}
                                  />
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          );
                        })()}
                        <div className="relative">
                          <div
                            className={
                              isRegenerating || isGenerating
                                ? "[filter:blur(7px)] [transition:filter_400ms_ease]"
                                : "[transition:filter_400ms_ease]"
                            }
                          >
                            {/* Re-key on generation completion so the freshly
                                "generated" screen reveals with a fade-in. */}
                            <div
                              key={isGenerating ? "generating" : "ready"}
                              className={isGenerating ? undefined : "animate-surface-preview-reveal"}
                            >
                              <SurfaceDesignFrame
                                surface={surface}
                                label={design.label}
                                breakpoint={design.breakpoint}
                                prototype={filters.prototype}
                                colorMode={filters.colorMode}
                                index={design.index}
                                forceLowFidelity={isGenerating}
                              />
                            </div>
                          </div>
                          {isRegenerating || isGenerating ? (
                            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px] ring-1 ring-inset ring-primary/25">
                              <SurfaceRegenShader className="absolute inset-0 h-full w-full" />
                            </div>
                          ) : null}
                          {isGenerating ? (
                            <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                              <span className="inline-flex items-center gap-1.5 rounded-full border-[0.5px] border-primary/30 bg-[linear-gradient(110deg,transparent,color-mix(in_oklch,var(--primary),transparent_80%),transparent)] bg-[length:200%_100%] px-2.5 py-1 text-[11px] font-medium leading-none text-primary shadow-sm backdrop-blur-sm animate-surface-regen-shimmer">
                                <Sparkles className="size-3 animate-pulse" />
                                Generating…
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </div>
                      );
                      })}
                      </div>
                    </div>
                    );
                    })}
                    </div>
                  </div>
                  );
                })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pointer-events-none absolute left-0 right-0 top-0 z-20 px-5 py-4 md:px-6">
              <div className="pointer-events-auto mb-3">
                <SurfaceFilterToolbar
                  filters={filters}
                  variant="split"
                  projectId={id}
                  onHighFidelityGenerated={startHighFidelityGeneration}
                  generatedHighFidelityCombos={generatedCombos}
                  highFidelityPagesPerBreakpoint={pagesPerBreakpoint}
                />
              </div>

              <div className="pointer-events-auto absolute left-5 top-4 flex w-fit max-w-[calc(100%-2.5rem)] items-center gap-2 md:left-6">
                <div className="flex w-fit items-center gap-1 rounded-xl border-[0.5px] border-border bg-background/35 py-1.5 pl-1.5 pr-1 shadow-sm backdrop-blur-xl backdrop-saturate-150">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                    nativeButton={false}
                    render={<Link href={`/projects/${id}/surfaces`} />}
                    aria-label="Back to surfaces"
                    title="Back to surfaces"
                  >
                    <ArrowLeft className="size-3.5" />
                  </Button>
                  <h1 className="truncate text-[13px] font-medium leading-tight">{surface.name}</h1>
                  <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium leading-none text-muted-foreground">
                    {previewCount}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="ml-2 size-7 shrink-0 text-muted-foreground hover:text-foreground"
                          aria-label={`${surface.name} actions`}
                          title={`${surface.name} actions`}
                        />
                      }
                    >
                      <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem>
                        <PenLine />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <History />
                        Version history
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Copy />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={startSurfaceRegeneration}>
                        <RefreshCw />
                        Re-generate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <SurfaceDownloadSubmenu
                        projectName={project.name}
                        surface={surface}
                        allSurfaces={allSurfaceGroups}
                      />
                      <SurfaceGitSubmenu projectId={id} scopeLabel={surface.name} />
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive">
                        <Trash2 />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="w-fit shrink-0 rounded-xl border-[0.5px] border-border bg-background/35 p-1 shadow-sm backdrop-blur-xl backdrop-saturate-150">
                  <SurfaceContextFilterPopover filters={filters} />
                </div>
              </div>

              <div
                className={`pointer-events-auto absolute top-4 flex w-fit items-center gap-1 rounded-xl border-[0.5px] border-border bg-background/35 p-1 shadow-sm backdrop-blur-xl backdrop-saturate-150 ${
                  isFullscreen ? "right-[88px]" : "right-5 md:right-6"
                }`}
              >
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={openPreview}
                  aria-label="Play prototype"
                  title="Play prototype"
                  data-canvas-control
                >
                  <Play className="size-4" />
                </Button>
                <SharePopover
                  open={shareOpen}
                  onOpenChange={setShareOpen}
                  fileName={surface.name}
                  shareUrl={
                    typeof window !== "undefined"
                      ? `${window.location.origin}${previewHref}`
                      : previewHref
                  }
                  ownerName={project.lead}
                  suggestions={shareSuggestions}
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="Share preview"
                      title="Share preview"
                      data-canvas-control
                    >
                      <Share2 className="size-4" />
                    </Button>
                  }
                />
                <span className="mx-0.5 h-5 w-px shrink-0 bg-[#A7A7A8]/60" aria-hidden />
                <SurfaceGitButton
                  projectId={id}
                  scopeLabel={surface.name}
                  className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                />
                <SurfaceDownloadMenu
                  projectName={project.name}
                  surface={surface}
                  allSurfaces={allSurfaceGroups}
                  className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                />
              </div>

            </div>

            <div className="absolute bottom-4 left-4 z-30 flex w-fit flex-col items-center gap-1 rounded-lg border-[0.5px] border-border bg-background/95 p-1 shadow-sm backdrop-blur">
              <button
                type="button"
                onClick={() => zoomCanvasToCenter(clampZoom(Number((zoom - 0.1).toFixed(2))))}
                disabled={zoom <= MIN_CANVAS_ZOOM}
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                title="Zoom out"
              >
                <Minus className="size-4" />
              </button>
              <label className="sr-only" htmlFor="surface-canvas-zoom">
                Zoom percentage
              </label>
              <input
                id="surface-canvas-zoom"
                value={zoomInput ?? String(Math.round(zoom * 100))}
                onChange={(event) => setZoomInput(event.target.value.replace(/[^0-9]/g, ""))}
                onFocus={(event) => event.currentTarget.select()}
                onBlur={commitZoomInput}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                  } else if (event.key === "Escape") {
                    setZoomInput(null);
                    event.currentTarget.blur();
                  }
                }}
                className="h-8 w-8 rounded-md border border-[#E4E4E7] bg-[#F5F5F5]/50 px-0.5 text-center text-[11px] tabular-nums text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
                inputMode="numeric"
                aria-label="Zoom percentage"
              />
              <button
                type="button"
                onClick={() => zoomCanvasToCenter(clampZoom(Number((zoom + 0.1).toFixed(2))))}
                disabled={zoom >= MAX_CANVAS_ZOOM}
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                title="Zoom in"
              >
                <Plus className="size-4" />
              </button>
              <span className="my-1 h-px w-5 bg-border" />
              <button
                type="button"
                onClick={resetZoomToStart}
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Zoom 100%"
              >
                <Maximize2 className="size-4" />
                <span className="sr-only">Zoom 100%</span>
              </button>
              <button
                type="button"
                onClick={() => fitDesignsLeftAligned()}
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="View all"
              >
                <Minimize2 className="size-4" />
                <span className="sr-only">View all</span>
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? <Shrink className="size-4" /> : <Expand className="size-4" />}
                <span className="sr-only">{isFullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
              </button>
            </div>

            {isFullscreen ? (
              <div className="pointer-events-auto absolute right-4 top-4 z-40 w-fit rounded-xl border-[0.5px] border-border bg-background/35 p-1 shadow-sm backdrop-blur-xl backdrop-saturate-150">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Exit fullscreen"
                  title="Exit fullscreen"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : null}
            </div>

            {/* Rendered inside #surface-canvas-frame so it stays visible when the
                frame is the browser's native fullscreen element. */}
            <SurfaceAgentPanel
              isMinimized={isAgentMinimized}
              onToggle={toggleSurfaceAgent}
              isFullscreen={isFullscreen}
              projectId={id}
              group={surface.name}
              mode={filters.prototype === "high" ? "High-fi" : "Low-fi"}
              breakpoint={visibleBreakpoints.join(", ")}
              state={filters.stage}
              commandPlaceholder={`Type a new command, for example: Generate ${surface.name.toLowerCase()} variants for ${filters.useCase.toLowerCase()}.`}
            />
          </div>
        </div>
    </AppShell>
  );
}
