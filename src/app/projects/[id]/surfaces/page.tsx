"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";

import {
  Bot,
  Check,
  Copy,
  History,
  Loader2,
  MoreHorizontal,
  Paperclip,
  PenLine,
  Play,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import {
  ALL_ARTIFACTS,
  ScopePill,
  SurfaceAgentPanel,
} from "@/components/app/surface-agent-panel";
import {
  SurfaceFilterToolbar,
  SurfacePreviewFrame,
  getPreviewCount,
  getVisibleBreakpoints,
  highFidelityFrameDurationMs,
  prefersReducedMotion,
  surfaceDarkPreviewClass,
  useSurfaceFilters,
  type HighFidelitySelection,
} from "@/components/app/surface-canvas";
import {
  SurfaceDownloadMenu,
  SurfaceDownloadSubmenu,
} from "@/components/app/surface-download-menu";
import {
  SurfaceGitButton,
  SurfaceGitSubmenu,
} from "@/components/app/surface-git-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getProject } from "@/lib/data";
import {
  getProjectSurfaceGroups,
  getSimulatedSurfaceGroups,
  getV2FoundationArtifacts,
  surfaceGroupSlug,
  type SurfaceGroup,
} from "@/lib/project-v2";

const SURFACE_PREVIEW_CARD_WIDTH = 208;
const SURFACE_PREVIEW_CARD_GAP = 16;
const SURFACE_AGENT_STATE_KEY = "tbnos:surface-agent-minimized";

function SurfacePreviewStrip({
  href,
  draftName,
  surface,
  previewCount,
  filters,
  generatingPreviews,
}: {
  href: string;
  draftName: string;
  surface: SurfaceGroup;
  previewCount: number;
  filters: ReturnType<typeof useSurfaceFilters>;
  /** Preview keys (`${surface.name}-${index}`) currently being generated. */
  generatingPreviews?: Set<string>;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const capacity =
    availableWidth > 0
      ? Math.max(
          1,
          Math.floor(
            (availableWidth + SURFACE_PREVIEW_CARD_GAP) /
              (SURFACE_PREVIEW_CARD_WIDTH + SURFACE_PREVIEW_CARD_GAP)
          )
        )
      : previewCount;
  const visibleCount =
    capacity >= previewCount ? previewCount : Math.max(0, capacity - 1);
  const hiddenCount = Math.max(0, previewCount - visibleCount);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;

    const updateWidth = () => setAvailableWidth(strip.clientWidth);
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(strip);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stripRef}
      className="flex w-full min-w-0 max-w-full flex-nowrap gap-4 overflow-hidden px-px pt-px pb-2"
    >
      {Array.from({ length: visibleCount }).map((_, index) => {
        const variant = surface.variants[index % surface.variants.length];
        const label = index < surface.variants.length ? variant : `${variant} ${index + 1}`;
        const isGenerating = Boolean(
          generatingPreviews?.has(`${surface.name}-${index}`)
        );

        return (
          <Link
            key={`${surface.name}-${index}`}
            href={href}
            className="surface-preview-card flex h-[118px] w-52 shrink-0 flex-col rounded-lg outline outline-[0.5px] outline-border bg-muted/25 p-2 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
            title={isGenerating ? `Generating ${draftName}: ${label}` : `${draftName}: ${label}`}
            aria-label={`Open ${surface.name} canvas`}
          >
            <div className="flex min-h-0 flex-1 items-stretch justify-center gap-1.5 overflow-hidden">
              {getVisibleBreakpoints(filters.selectedBreakpoints).map((breakpoint) => (
                <SurfacePreviewFrame
                  key={breakpoint}
                  breakpoint={breakpoint}
                  prototype={filters.prototype}
                  surface={surface}
                  label={label}
                  colorMode={filters.colorMode}
                  index={index}
                  generating={isGenerating}
                />
              ))}
            </div>
          </Link>
        );
      })}
      {hiddenCount > 0 ? (
        <Link
          href={href}
          className="flex h-[118px] w-52 shrink-0 items-center justify-center rounded-lg border border-dotted bg-muted/25 text-[18px] font-medium text-muted-foreground transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring"
          title={`${hiddenCount} more ${hiddenCount === 1 ? "page" : "pages"}`}
          aria-label={`Open ${surface.name} canvas to see ${hiddenCount} more ${hiddenCount === 1 ? "page" : "pages"}`}
        >
          + {hiddenCount}
        </Link>
      ) : null}
    </div>
  );
}

const GENERATION_PLAN = [
  { name: "Home page", screens: ["Concept", "MVP", "Month 3"] },
  { name: "Products", screens: ["Listing", "Detail", "Contract pricing", "Out of stock"] },
  { name: "Cart", screens: ["Bulk edit", "Low stock", "Saved order"] },
  { name: "Checkout", screens: ["Delivery", "Payment", "Approval required"] },
  { name: "About us", screens: ["Brand story", "Credentials"] },
  { name: "Contact us", screens: ["Sales", "Support", "Account manager"] },
] as const;

const GENERATION_STEP_MS = 1560;

function EmptySurfacesPrompt({
  projectId,
  projectName,
  isGenerating,
  onGenerate,
  onGenerationComplete,
}: {
  projectId: string;
  projectName: string;
  isGenerating: boolean;
  onGenerate: () => void;
  onGenerationComplete: () => void;
}) {
  const artifactOptions = getV2FoundationArtifacts(projectId).map(
    (artifact) => artifact.label
  );
  const [selectedArtifacts, setSelectedArtifacts] = useState<string[]>([]);
  const [revealedGroups, setRevealedGroups] = useState(0);

  useEffect(() => {
    if (!isGenerating) {
      setRevealedGroups(0);
      return;
    }

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    GENERATION_PLAN.forEach((_, index) => {
      timers.push(
        setTimeout(() => {
          if (!cancelled) setRevealedGroups(index + 1);
        }, GENERATION_STEP_MS * (index + 1))
      );
    });

    timers.push(
      setTimeout(() => {
        if (!cancelled) onGenerationComplete();
      }, GENERATION_STEP_MS * (GENERATION_PLAN.length + 1))
    );

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [isGenerating, onGenerationComplete]);

  const allArtifactsSelected =
    artifactOptions.length > 0 &&
    artifactOptions.every((option) => selectedArtifacts.includes(option));

  const toggleArtifact = (value: string) => {
    if (value === ALL_ARTIFACTS) {
      setSelectedArtifacts(allArtifactsSelected ? [] : [...artifactOptions]);
      return;
    }
    setSelectedArtifacts((prev) =>
      prev.includes(value)
        ? prev.filter((entry) => entry !== value)
        : [...prev, value]
    );
  };

  if (isGenerating) {
    return (
      <div className="flex min-h-[calc(100vh-260px)] items-center justify-center py-10">
        <div className="w-full max-w-4xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-2xl shadow-foreground/15">
              <Loader2 className="size-5 animate-spin" />
            </div>
            <h2 className="title-serif text-[32px] leading-tight">
              Generating surfaces for {projectName}
            </h2>
            <p className="mt-2 text-[13px] text-muted-foreground">
              Mapping groups and laying out screens from your brief
            </p>
          </div>

          <Card className="gap-0 overflow-hidden rounded-3xl border border-border ring-border bg-background/80 p-2 shadow-2xl shadow-foreground/5">
            <div className="divide-y divide-border">
              {GENERATION_PLAN.map((group, index) => {
                const revealed = index < revealedGroups;
                const active = index === revealedGroups;
                if (!revealed && !active) return null;
                return (
                  <div
                    key={group.name}
                    className="animate-fade-up px-3 py-3.5"
                  >
                    <div className="flex items-center gap-2">
                      {revealed ? (
                        <Check className="size-4 text-[#008052]" />
                      ) : (
                        <Loader2 className="size-4 animate-spin text-muted-foreground" />
                      )}
                      <span className="text-[14px] font-medium text-foreground">
                        {group.name}
                      </span>
                      <span className="text-[12px] text-muted-foreground">
                        {group.screens.length} screens
                      </span>
                    </div>
                    {revealed ? (
                      <div className="mt-2.5 flex flex-wrap gap-2 pl-6">
                        {group.screens.map((screen) => (
                          <div
                            key={screen}
                            className="animate-fade-up flex h-14 w-24 flex-col justify-end rounded-md border border-border bg-muted/40 p-1.5"
                          >
                            <span className="truncate text-[10px] text-muted-foreground">
                              {screen}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2.5 flex flex-wrap gap-2 pl-6">
                        {group.screens.map((screen) => (
                          <div
                            key={screen}
                            className="h-14 w-24 animate-pulse rounded-md bg-muted/60"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-260px)] items-center justify-center py-10">
      <div className="w-full max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-2xl shadow-foreground/15">
            <Bot className="size-5" />
          </div>
          <h2 className="title-serif text-[32px] leading-tight">
            Create the first surfaces for {projectName}
          </h2>
        </div>

        <Card className="gap-0 overflow-hidden rounded-3xl border border-border ring-border bg-background/80 p-0 shadow-2xl shadow-foreground/5">
          <label className="sr-only" htmlFor="empty-surface-agent-prompt">
            Surface generation prompt
          </label>
          <Textarea
            id="empty-surface-agent-prompt"
            rows={7}
            placeholder="Ask the agent to create surfaces, for example: Generate the first ecommerce journey with Home, Products, Cart, Checkout, and responsive variants for repeat-order buyers."
            className="min-h-32 resize-none border-0 bg-transparent px-5 py-5 text-[15px] leading-relaxed shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 bg-muted text-[12px]/[18px] font-normal text-foreground"
              >
                <Paperclip className="size-3.5" />
                Attachments
              </Button>
              <ScopePill
                term="Artifacts"
                values={selectedArtifacts}
                options={[ALL_ARTIFACTS, ...artifactOptions]}
                onToggle={toggleArtifact}
                selectAllValue={ALL_ARTIFACTS}
                fitLabel
                className="h-8"
              />
            </div>
            <Button onClick={onGenerate} className="h-8">
              Create surfaces
              <Send />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function ProjectSurfacesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const project = getProject(id);
  const [surfaceGroups, setSurfaceGroups] = useState<SurfaceGroup[]>(() =>
    getProjectSurfaceGroups(id)
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const filters = useSurfaceFilters();
  const totalSurfaceCount = surfaceGroups.reduce(
    (total, surface) =>
      total +
      getPreviewCount({
        coverage: surface.coverage,
        persona: filters.persona,
        useCase: filters.useCase,
        stage: filters.stage,
      }),
    0
  );

  // Per-preview-card keys (`${surface.name}-${index}`) currently mid simulated
  // high-fidelity generation, plus the breakpoint × color-mode combos already
  // generated. Drives the "generating" state on each preview frame.
  const [generatingPreviews, setGeneratingPreviews] = useState<Set<string>>(
    () => new Set()
  );
  const [generatedCombos, setGeneratedCombos] = useState<Set<string>>(
    () => new Set()
  );
  const generateTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const timers = generateTimersRef.current;
    return () => {
      Object.values(timers).forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  // Simulates generating high-fidelity for the chosen breakpoints / color modes:
  // records the selection as generated, then marks every preview card across all
  // surfaces as "generating" and clears each on its own staggered, difficulty-
  // weighted timer so screens fill in fluidly (harder ones later).
  const startHighFidelityGeneration = (selection: HighFidelitySelection) => {
    const reducedMotion = prefersReducedMotion();

    setGeneratedCombos((current) => {
      const next = new Set(current);
      selection.breakpoints.forEach((breakpoint) => {
        selection.colorModes.forEach((mode) => {
          next.add(`${breakpoint}|${mode}`);
        });
      });
      return next;
    });

    const keys: { key: string; index: number }[] = [];
    surfaceGroups.forEach((surface) => {
      const previewCount = getPreviewCount({
        coverage: surface.coverage,
        persona: filters.persona,
        useCase: filters.useCase,
        stage: filters.stage,
      });
      for (let index = 0; index < previewCount; index += 1) {
        keys.push({ key: `${surface.name}-${index}`, index });
      }
    });

    Object.values(generateTimersRef.current).forEach((timer) =>
      window.clearTimeout(timer)
    );
    generateTimersRef.current = {};

    setGeneratingPreviews(new Set(keys.map(({ key }) => key)));

    keys.forEach(({ key, index }) => {
      const duration = reducedMotion
        ? 200 + Math.random() * 150
        : highFidelityFrameDurationMs(key, index);
      generateTimersRef.current[key] = window.setTimeout(() => {
        setGeneratingPreviews((current) => {
          const next = new Set(current);
          next.delete(key);
          return next;
        });
        delete generateTimersRef.current[key];
      }, duration);
    });
  };
  const [isAgentMinimized, setIsAgentMinimized] = useState(() => {
    if (typeof window === "undefined") return true;

    const stored = window.localStorage.getItem(SURFACE_AGENT_STATE_KEY);
    return stored ? stored === "true" : true;
  });
  const [editingSurfaceIndex, setEditingSurfaceIndex] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState<{ name: string; slug: string } | null>(null);
  const [surfaceDrafts, setSurfaceDrafts] = useState(() =>
    surfaceGroups.map((surface) => ({
      name: surface.name,
      slug: surfaceGroupSlug(surface.name),
    }))
  );

  const startEditingSurface = (index: number) => {
    setEditingSurfaceIndex(index);
    setEditingDraft(surfaceDrafts[index] ?? {
      name: surfaceGroups[index]?.name ?? "",
      slug: surfaceGroups[index] ? surfaceGroupSlug(surfaceGroups[index].name) : "",
    });
  };

  const saveEditingSurface = () => {
    if (editingSurfaceIndex === null || !editingDraft) return;

    setSurfaceDrafts((current) =>
      current.map((draft, draftIndex) =>
        draftIndex === editingSurfaceIndex ? editingDraft : draft
      )
    );
    setEditingSurfaceIndex(null);
    setEditingDraft(null);
  };

  const cancelEditingSurface = () => {
    setEditingSurfaceIndex(null);
    setEditingDraft(null);
  };

  const toggleSurfaceAgent = () => {
    setIsAgentMinimized((current) => {
      const next = !current;
      window.localStorage.setItem(SURFACE_AGENT_STATE_KEY, String(next));
      return next;
    });
  };

  const openSurfaceAgent = () => {
    setIsAgentMinimized(false);
    window.localStorage.setItem(SURFACE_AGENT_STATE_KEY, "false");
  };

  const handleGenerateSurfaces = () => {
    if (isGenerating) return;
    setIsGenerating(true);
  };

  // When the simulated generation completes, populate the groups and keep the
  // editable drafts in sync with the freshly generated set.
  const handleGenerationComplete = () => {
    const generated = getSimulatedSurfaceGroups();
    setSurfaceGroups(generated);
    setSurfaceDrafts(
      generated.map((surface) => ({
        name: surface.name,
        slug: surfaceGroupSlug(surface.name),
      }))
    );
    // Freshly created surfaces always start as low-fidelity drafts; high-fidelity
    // is an explicit, separately-approved step. Reset any persisted "high" state.
    filters.setPrototype("low");
    setIsGenerating(false);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "n") {
        event.preventDefault();
        openSurfaceAgent();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Surfaces" },
      ]}
      mainClassName="overflow-x-hidden"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="title-serif text-[30px] leading-tight">Surfaces</h1>
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="inline-flex h-5 min-w-5 shrink-0 cursor-default items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium leading-none text-muted-foreground" />
              }
            >
              {totalSurfaceCount}
            </TooltipTrigger>
            <TooltipContent>
              {totalSurfaceCount} surface {totalSurfaceCount === 1 ? "variant" : "variants"} across all groups
            </TooltipContent>
          </Tooltip>
        </div>
        {surfaceGroups.length > 0 ? (
          <div className="flex items-center gap-1">
            <SurfaceGitButton
              projectId={id}
              scopeLabel="all surfaces"
              className="text-muted-foreground hover:text-foreground"
            />
            <SurfaceDownloadMenu
              projectName={project.name}
              allSurfaces={surfaceGroups}
              className="text-muted-foreground hover:text-foreground"
            />
            <Button onClick={openSurfaceAgent} className="rounded-[8px] border-[0.5px] border-[#008052]">
            New surface
            <span className="ml-1 inline-flex items-center gap-0.5">
              <kbd className="inline-flex size-5 items-center justify-center rounded bg-primary-foreground/15 font-sans text-[11px] font-medium leading-none text-primary-foreground/90">
                <span className="text-[12px]">⌘</span>
              </kbd>
              <kbd className="inline-flex size-5 items-center justify-center rounded bg-primary-foreground/15 font-sans text-[11px] font-medium leading-none text-primary-foreground/90">
                N
              </kbd>
            </span>
          </Button>
          </div>
        ) : null}
      </div>

      {surfaceGroups.length === 0 ? (
        <EmptySurfacesPrompt
          projectId={id}
          projectName={project.name}
          isGenerating={isGenerating}
          onGenerate={handleGenerateSurfaces}
          onGenerationComplete={handleGenerationComplete}
        />
      ) : (
      <div className={`min-w-0 overflow-x-hidden ${filters.colorMode === "Dark" ? surfaceDarkPreviewClass : ""}`}>
        <Card className="m-0 w-fit min-w-0 gap-0 rounded-none bg-transparent p-0 ring-0">
          <SurfaceFilterToolbar
            filters={filters}
            showContextFilters={false}
            compact
            prototypeLabels="fidelity"
            projectId={id}
            highFidelityPagesPerBreakpoint={totalSurfaceCount}
            onHighFidelityGenerated={startHighFidelityGeneration}
            generatedHighFidelityCombos={generatedCombos}
          />
        </Card>

        <div className="mt-6 grid min-w-0 gap-6">
          <div className="min-w-0 space-y-6">
            <Card className="min-w-0 gap-0 divide-y divide-border rounded-none bg-transparent p-0 ring-0">
              {surfaceGroups.map((surface, surfaceIndex) => {
                const previewCount = getPreviewCount({
                  coverage: surface.coverage,
                  persona: filters.persona,
                  useCase: filters.useCase,
                  stage: filters.stage,
                });
                const draft = surfaceDrafts[surfaceIndex] ?? {
                  name: surface.name,
                  slug: surfaceGroupSlug(surface.name),
                };
                const isEditingSurface = editingSurfaceIndex === surfaceIndex;
                const activeDraft = isEditingSurface && editingDraft ? editingDraft : draft;
                const href = `/projects/${id}/surfaces/${draft.slug}`;

                return (
                  <div
                    key={surface.name}
                    className="group/row relative min-w-0 space-y-2.5 p-4 transition-colors hover:bg-[#F5F5F5]/50"
                  >
                    <div className="absolute right-3 top-3 flex items-center gap-1">
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover/row:opacity-100"
                            aria-label={`Play ${draft.name} prototype`}
                            onClick={() =>
                              window.open(
                                `${href}/preview`,
                                "_blank",
                                "noopener,noreferrer"
                              )
                            }
                          />
                        }
                      >
                        <Play className="size-4" />
                      </TooltipTrigger>
                      <TooltipContent>Play prototype</TooltipContent>
                    </Tooltip>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover/row:opacity-100 data-[popup-open]:opacity-100"
                            aria-label={`${draft.name} actions`}
                            title={`${draft.name} actions`}
                          />
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => startEditingSurface(surfaceIndex)}>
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
                        <DropdownMenuItem>
                          <RefreshCw />
                          Re-generate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <SurfaceDownloadSubmenu
                          projectName={project.name}
                          surface={surface}
                          allSurfaces={surfaceGroups}
                        />
                        <SurfaceGitSubmenu
                          projectId={id}
                          scopeLabel={draft.name}
                        />
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive">
                          <Trash2 />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    </div>

                    <div className="grid min-w-0 gap-3 pr-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {isEditingSurface ? (
                            <Input
                              value={activeDraft.name}
                              onChange={(event) =>
                                setEditingDraft((current) =>
                                  current ? { ...current, name: event.target.value } : current
                                )
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") saveEditingSurface();
                                if (event.key === "Escape") cancelEditingSurface();
                              }}
                              aria-label={`${surface.name} group name`}
                              className="h-8 max-w-sm font-serif text-[20px]"
                              autoFocus
                            />
                          ) : (
                            <Link
                              href={href}
                              className="truncate font-sans text-[18px] font-semibold leading-[28px] text-[oklch(0.3694_0.0262_110.574)] hover:underline"
                            >
                              {draft.name}
                            </Link>
                          )}
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <span className="inline-flex h-5 min-w-5 shrink-0 cursor-default items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium leading-none text-muted-foreground" />
                              }
                            >
                              {previewCount}
                            </TooltipTrigger>
                            <TooltipContent>
                              {previewCount} surface {previewCount === 1 ? "variant" : "variants"} in this group
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        {isEditingSurface ? (
                          <Input
                            value={activeDraft.slug}
                            onChange={(event) =>
                              setEditingDraft((current) =>
                                current ? { ...current, slug: event.target.value } : current
                              )
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") saveEditingSurface();
                              if (event.key === "Escape") cancelEditingSurface();
                            }}
                            aria-label={`${surface.name} slug`}
                            className="mt-1 h-7 max-w-xs font-mono text-[12px]"
                          />
                        ) : (
                          null
                        )}
                        {isEditingSurface ? (
                          <div className="mt-2 flex items-center gap-2">
                            <Button size="sm" onClick={saveEditingSurface}>
                              Save
                            </Button>
                            <Button variant="outline" size="sm" onClick={cancelEditingSurface}>
                              Cancel
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <SurfacePreviewStrip
                      href={href}
                      draftName={draft.name}
                      surface={surface}
                      previewCount={previewCount}
                      filters={filters}
                      generatingPreviews={generatingPreviews}
                    />
                  </div>
                );
              })}
            </Card>
          </div>

        </div>
        <SurfaceAgentPanel
          isMinimized={isAgentMinimized}
          onToggle={toggleSurfaceAgent}
          projectId={id}
          group="All surfaces"
          mode={filters.prototype === "high" ? "High-fi" : "Low-fi"}
          breakpoint={getVisibleBreakpoints(filters.selectedBreakpoints).join(", ")}
          state={filters.stage}
          commandPlaceholder="Type a new command, for example: Generate mobile cart variants for urgent replenishment."
          placement="floating"
        />
      </div>
      )}
    </AppShell>
  );
}
