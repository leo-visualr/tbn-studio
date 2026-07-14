"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Check,
  CircleDashed,
  Monitor,
  Moon,
  PenLine,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Tablet as TabletIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SURFACE_FILTERS,
  getV2FoundationArtifacts,
  type SurfaceGroup,
} from "@/lib/project-v2";
import { MeridianSurface, MeridianSurfaceThumbnail } from "@/components/app/meridian-surface";
import { MeridianWireframe, MeridianWireframeThumbnail } from "@/components/app/meridian-wireframe";
export type Breakpoint = (typeof SURFACE_FILTERS.breakpoints)[number];
export type ColorMode = (typeof SURFACE_FILTERS.colorModes)[number];
export type Persona = (typeof SURFACE_FILTERS.personas)[number];
export type UseCase = (typeof SURFACE_FILTERS.useCases)[number];
export type Version = (typeof SURFACE_FILTERS.versions)[number];
export type Stage = (typeof SURFACE_FILTERS.productionStates)[number];
export type PrototypeMode = "low" | "high";

export interface SurfaceFilterState {
  prototype: PrototypeMode;
  selectedBreakpoints: Breakpoint[];
  colorMode: ColorMode;
  /** Personas to render as swimlanes. Always has at least one entry. */
  selectedPersonas: Persona[];
  /** Convenience: the primary (first) selected persona. */
  persona: Persona;
  /** Use cases to render. Always has at least one entry. */
  selectedUseCases: UseCase[];
  /** Convenience: the primary (first) selected use case. */
  useCase: UseCase;
  version: Version;
  stage: Stage;
  /**
   * Whether the user has approved generating the high-fidelity prototype.
   * Surfaces start life as low-fidelity only; the first switch to high-fi is
   * gated behind an approval step (see the high-fidelity approval dialog).
   */
  highFidelityApproved: boolean;
}

export interface SurfaceFilterActions {
  setPrototype: (value: PrototypeMode) => void;
  /** Mark the high-fidelity prototype as approved/generated. */
  approveHighFidelity: () => void;
  toggleBreakpoint: (value: Breakpoint) => void;
  /** Replace the selected breakpoints wholesale (always keeps ≥1). */
  setBreakpoints: (value: Breakpoint[]) => void;
  setColorMode: (value: ColorMode) => void;
  setPersona: (value: Persona) => void;
  togglePersona: (value: Persona) => void;
  setUseCase: (value: UseCase) => void;
  toggleUseCase: (value: UseCase) => void;
  setVersion: (value: Version) => void;
  setStage: (value: Stage) => void;
}

export const surfaceDarkPreviewClass =
  "[&_.surface-preview-block]:bg-background/15 [&_.surface-preview-cta]:bg-primary/45 [&_.surface-preview-frame]:border-background/15 [&_.surface-preview-frame]:bg-[oklch(0.16_0.01_260)] [&_.surface-preview-line]:bg-background/25 [&_.surface-preview-panel]:bg-background/15";

export const filterLabelClass =
  "mb-1 block text-[12px]/4 font-medium tracking-normal text-[#A7A7A8]";

// Shared "segmented control" container + option pill styling used by the
// surface filter toggles (prototype / breakpoint / color mode). Exported so
// other toolbars (e.g. the activity status controls) can match the same spec.
export const filterToggleGroupClass =
  "flex w-fit items-center gap-1 rounded-lg border bg-muted/40 p-0.5";

export const filterTogglePillClass =
  "flex h-7 items-center justify-center gap-1.5 rounded-md px-2 text-center text-[12px] font-medium leading-none text-[#5E5E60] transition-colors [&_svg]:text-[#A7A7A8] data-[checked]:bg-background data-[checked]:text-[#40412F] data-[checked]:shadow-[0_0_0_1px_var(--color-border)] data-[checked]:[&_svg]:text-[#46464A]";

const fidelityModes = [
  {
    label: "Low",
    description: "Fast exploration: structure, flow, variants, and lower-cost generation.",
    active: true,
    icon: PenLine,
  },
  {
    label: "High",
    description: "Production-grade: brand, components, quality, and implementation readiness.",
    active: false,
    icon: Sparkles,
  },
];

const breakpointIcons = {
  Desktop: Monitor,
  Tablet: TabletIcon,
  Mobile: Smartphone,
};

const breakpointDescriptions: Record<string, string> = {
  Desktop: "Wide layouts for large screens (≥1280px).",
  Tablet: "Mid-width layouts for tablets (≈768–1024px).",
  Mobile: "Narrow, single-column layouts for phones (≤480px).",
};

const colorModeIcons = {
  Light: Sun,
  Dark: Moon,
};

const colorModeDescriptions: Record<string, string> = {
  Light: "Preview surfaces on a light background.",
  Dark: "Preview surfaces on a dark background.",
};

const SURFACE_BREAKPOINTS_STORAGE_KEY = "tbnos:surface-selected-breakpoints";
const SURFACE_PROTOTYPE_STORAGE_KEY = "tbnos:surface-prototype";
const SURFACE_COLOR_MODE_STORAGE_KEY = "tbnos:surface-color-mode";
// Whether the user has approved generating the high-fidelity prototype for the
// first time. Surfaces are generated low-fi first; switching to high-fi the
// first time goes through an approval dialog. Once approved it stays approved.
const SURFACE_HIGH_FIDELITY_APPROVED_STORAGE_KEY = "tbnos:surface-high-fidelity-approved";

// SSR-safe localStorage read. Returns null on the server (and if storage is
// unavailable) so the hook can fall back to its defaults during the initial
// render, then hydrate the persisted value on the client.
function readStored(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

// In-memory cache of the resolved filter selection, shared across the surfaces
// list / canvas / preview pages within a single client session. It stays empty
// until the first client mount hydrates it from localStorage. We seed each
// page's initial state from this cache so that following an in-prototype link
// (a full client navigation that remounts the page) starts already on the
// correct fidelity / breakpoint / color mode — no flash to the defaults. On the
// very first load the cache is empty, so the initial render matches the
// server-rendered defaults and there is no hydration mismatch; the layout
// effect below then fills both the cache and state from storage.
interface SurfaceFilterCache {
  prototype: PrototypeMode;
  selectedBreakpoints: Breakpoint[];
  colorMode: ColorMode;
  highFidelityApproved: boolean;
}
let surfaceFilterCache: SurfaceFilterCache | null = null;

function parseStoredBreakpoints(value: string | null): Breakpoint[] | null {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) return null;

    const breakpoints = parsed.filter((item): item is Breakpoint =>
      SURFACE_FILTERS.breakpoints.includes(item as Breakpoint)
    );

    return breakpoints.length > 0 ? breakpoints : null;
  } catch {
    return null;
  }
}

function parseStoredPrototype(value: string | null): PrototypeMode | null {
  return value === "low" || value === "high" ? value : null;
}

function parseStoredColorMode(value: string | null): ColorMode | null {
  return SURFACE_FILTERS.colorModes.includes(value as ColorMode) ? (value as ColorMode) : null;
}

function parseStoredHighFidelityApproved(value: string | null): boolean {
  return value === "true";
}

const personaVariantDelta: Record<Persona, number> = {
  "Procurement manager": 0,
  "Warehouse operator": 1,
  "Finance approver": -1,
};

const useCaseVariantDelta: Record<UseCase, number> = {
  "First purchase": 0,
  "Repeat order": 1,
  "Quote request": 1,
  "Urgent replenishment": 2,
};

const stageVariantMultiplier: Record<Stage, number> = {
  Exploring: 1,
  "Ready for review": 0.75,
  Approved: 0.5,
  Published: 0.35,
};

function FilterGroup({
  label,
  options,
  variant = "single",
  selectedBreakpoints = [],
  onToggleBreakpoint,
  showLabel = true,
  iconOnly = false,
  compact = false,
}: {
  label: string;
  options: readonly string[];
  variant?: "single" | "breakpoint";
  selectedBreakpoints?: Breakpoint[];
  onToggleBreakpoint?: (option: Breakpoint) => void;
  showLabel?: boolean;
  iconOnly?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="min-w-0">
      {showLabel ? <div className={filterLabelClass}>{label}</div> : null}
      <TooltipProvider delay={1000}>
      <div className={variant === "breakpoint" ? filterToggleGroupClass : "flex w-fit flex-wrap gap-1.5"}>
        {options.map((option, index) => {
          const isSelectedBreakpoint =
            variant === "breakpoint" && selectedBreakpoints.includes(option as Breakpoint);
          const isOnlySelectedBreakpoint = isSelectedBreakpoint && selectedBreakpoints.length === 1;

          return variant === "breakpoint" ? (
            <Tooltip key={option}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isSelectedBreakpoint}
                    aria-disabled={isOnlySelectedBreakpoint || undefined}
                    aria-label={`Toggle ${option} breakpoint`}
                    onClick={() => {
                      if (isOnlySelectedBreakpoint) return;
                      onToggleBreakpoint?.(option as Breakpoint);
                    }}
                    className={isOnlySelectedBreakpoint ? "min-w-0 cursor-not-allowed opacity-80" : "min-w-0 cursor-pointer"}
                  >
                    <span
                      data-checked={isSelectedBreakpoint || undefined}
                      className={`${filterTogglePillClass} ${compact ? "min-w-14" : ""}`}
                    >
                      {(() => {
                        const Icon = breakpointIcons[option as keyof typeof breakpointIcons];
                        return Icon ? (
                          <Icon className={option === "Tablet" ? "size-3 rotate-90" : "size-3"} />
                        ) : null;
                      })()}
                      {iconOnly ? <span className="sr-only">{option}</span> : option}
                    </span>
                  </button>
                }
              />
              <TooltipContent className="max-w-56 text-left">
                {breakpointDescriptions[option] ?? option}
              </TooltipContent>
            </Tooltip>
          ) : (
            <span
              key={option}
              className={`rounded-full border px-2.5 py-1 text-[12px] ${
                index === 0 ? "bg-foreground text-background" : "bg-background text-muted-foreground"
              }`}
            >
              {option}
            </span>
          );
        })}
      </div>
      </TooltipProvider>
    </div>
  );
}

function FilterDropdown({
  label,
  options,
  value,
  onValueChange,
  className = "",
}: {
  label: string;
  options: readonly string[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label className={filterLabelClass}>{label}</label>
      <Select value={value} onValueChange={(nextValue) => onValueChange(nextValue ?? value)}>
        <SelectTrigger size="sm" className="h-7 w-full justify-between bg-background text-[12px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start">
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function FilterToggle({
  label,
  options,
  value,
  onValueChange,
  showLabel = true,
  iconOnly = false,
  compact = false,
  descriptions,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onValueChange: (value: string) => void;
  showLabel?: boolean;
  iconOnly?: boolean;
  compact?: boolean;
  descriptions?: Record<string, string>;
}) {
  return (
    <fieldset className="min-w-0">
      {showLabel ? <legend className={filterLabelClass}>{label}</legend> : null}
      <TooltipProvider delay={1000}>
      <div className={filterToggleGroupClass}>
        {options.map((option) => {
          const isSelected = value === option;
          const optionButton = (
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Use ${option} color mode`}
              onClick={() => onValueChange(option)}
              className="min-w-0 cursor-pointer"
            >
              <span
                data-checked={isSelected || undefined}
                className={`${filterTogglePillClass} ${compact ? "min-w-14" : ""}`}
              >
                {(() => {
                  const Icon = colorModeIcons[option as keyof typeof colorModeIcons];
                  return Icon ? <Icon className="size-3" /> : null;
                })()}
                {iconOnly ? <span className="sr-only">{option}</span> : option}
              </span>
            </button>
          );

          const description = descriptions?.[option];
          if (!description) {
            return <span key={option}>{optionButton}</span>;
          }

          return (
            <Tooltip key={option}>
              <TooltipTrigger render={optionButton} />
              <TooltipContent className="max-w-56 text-left">
                {description}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      </TooltipProvider>
    </fieldset>
  );
}

export function useSurfaceFilters(): SurfaceFilterState & SurfaceFilterActions {
  // Seed from the session cache when it exists (subsequent client navigations),
  // otherwise the defaults (first load / SSR). See surfaceFilterCache above.
  const [prototype, setPrototypeState] = useState<PrototypeMode>(
    () => surfaceFilterCache?.prototype ?? "low"
  );
  const [selectedBreakpoints, setSelectedBreakpoints] = useState<Breakpoint[]>(
    () => surfaceFilterCache?.selectedBreakpoints ?? ["Desktop"]
  );
  const [colorMode, setColorModeState] = useState<ColorMode>(
    () => surfaceFilterCache?.colorMode ?? "Light"
  );
  const [highFidelityApproved, setHighFidelityApprovedState] = useState<boolean>(
    () => surfaceFilterCache?.highFidelityApproved ?? false
  );
  const [selectedPersonas, setSelectedPersonas] = useState<Persona[]>([
    SURFACE_FILTERS.personas[0],
  ]);
  const [selectedUseCases, setSelectedUseCases] = useState<UseCase[]>([
    "First purchase",
  ]);
  const [version, setVersion] = useState<Version>("Latest");
  const [stage, setStage] = useState<Stage>("Exploring");

  // First client mount only: read persisted values from storage into state and
  // the session cache. Runs before paint to minimise any flash on the initial
  // load; later navigations are already seeded from the cache so this is a
  // no-op for them. Guarded by the cache so we don't re-clobber user changes.
  useLayoutEffect(() => {
    if (surfaceFilterCache) return;
    const storedHighFidelityApproved = parseStoredHighFidelityApproved(
      readStored(SURFACE_HIGH_FIDELITY_APPROVED_STORAGE_KEY)
    );
    const rawStoredPrototype = parseStoredPrototype(readStored(SURFACE_PROTOTYPE_STORAGE_KEY)) ?? "low";
    // Never reveal high-fidelity before it has been approved/generated, even if
    // a stale "high" preference is sitting in storage.
    const storedPrototype =
      rawStoredPrototype === "high" && !storedHighFidelityApproved ? "low" : rawStoredPrototype;
    const storedBreakpoints =
      parseStoredBreakpoints(readStored(SURFACE_BREAKPOINTS_STORAGE_KEY)) ?? ["Desktop"];
    const storedColorMode = parseStoredColorMode(readStored(SURFACE_COLOR_MODE_STORAGE_KEY)) ?? "Light";

    surfaceFilterCache = {
      prototype: storedPrototype,
      selectedBreakpoints: storedBreakpoints,
      colorMode: storedColorMode,
      highFidelityApproved: storedHighFidelityApproved,
    };

    setPrototypeState(storedPrototype);
    setSelectedBreakpoints(storedBreakpoints);
    setColorModeState(storedColorMode);
    setHighFidelityApprovedState(storedHighFidelityApproved);
  }, []);

  // Keep other open tabs in sync with changes made elsewhere.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === SURFACE_BREAKPOINTS_STORAGE_KEY) {
        const next = parseStoredBreakpoints(event.newValue);
        if (next) setSelectedBreakpoints(next);
      }
      if (event.key === SURFACE_PROTOTYPE_STORAGE_KEY) {
        const next = parseStoredPrototype(event.newValue);
        if (next) setPrototypeState(next);
      }
      if (event.key === SURFACE_COLOR_MODE_STORAGE_KEY) {
        const next = parseStoredColorMode(event.newValue);
        if (next) setColorModeState(next);
      }
      if (event.key === SURFACE_HIGH_FIDELITY_APPROVED_STORAGE_KEY) {
        const next = parseStoredHighFidelityApproved(event.newValue);
        setHighFidelityApprovedState(next);
        if (surfaceFilterCache) surfaceFilterCache.highFidelityApproved = next;
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Persist on change, and mirror into the session cache so the next client
  // navigation seeds from the latest selection. The first run after hydration
  // writes back the same value it just read (a harmless no-op).
  useEffect(() => {
    window.localStorage.setItem(
      SURFACE_BREAKPOINTS_STORAGE_KEY,
      JSON.stringify(selectedBreakpoints)
    );
    if (surfaceFilterCache) surfaceFilterCache.selectedBreakpoints = selectedBreakpoints;
  }, [selectedBreakpoints]);

  useEffect(() => {
    window.localStorage.setItem(SURFACE_PROTOTYPE_STORAGE_KEY, prototype);
    if (surfaceFilterCache) surfaceFilterCache.prototype = prototype;
  }, [prototype]);

  useEffect(() => {
    window.localStorage.setItem(SURFACE_COLOR_MODE_STORAGE_KEY, colorMode);
    if (surfaceFilterCache) surfaceFilterCache.colorMode = colorMode;
  }, [colorMode]);

  useEffect(() => {
    window.localStorage.setItem(
      SURFACE_HIGH_FIDELITY_APPROVED_STORAGE_KEY,
      String(highFidelityApproved)
    );
    if (surfaceFilterCache) surfaceFilterCache.highFidelityApproved = highFidelityApproved;
  }, [highFidelityApproved]);

  const setPrototype = (value: PrototypeMode) => {
    setPrototypeState(value);
  };

  const approveHighFidelity = () => {
    setHighFidelityApprovedState(true);
  };

  const setColorMode = (value: ColorMode) => {
    setColorModeState(value);
  };

  const toggleBreakpoint = (breakpoint: Breakpoint) => {
    setSelectedBreakpoints((current) =>
      current.includes(breakpoint)
        ? current.length === 1
          ? current
          : current.filter((item) => item !== breakpoint)
        : [...current, breakpoint]
    );
  };

  // Replace the breakpoint selection wholesale, ordered by the canonical list
  // and guaranteed to keep at least one (falls back to Desktop if given empty).
  const setBreakpoints = (next: Breakpoint[]) => {
    const ordered = SURFACE_FILTERS.breakpoints.filter((item) =>
      next.includes(item)
    );
    setSelectedBreakpoints(ordered.length > 0 ? ordered : ["Desktop"]);
  };

  // Keep persona selection ordered by the canonical persona list so swimlanes
  // render in a stable order regardless of click order.
  const setPersona = (value: Persona) => {
    setSelectedPersonas([value]);
  };

  const togglePersona = (value: Persona) => {
    setSelectedPersonas((current) =>
      current.includes(value)
        ? current.length === 1
          ? current
          : current.filter((item) => item !== value)
        : SURFACE_FILTERS.personas.filter(
            (item) => current.includes(item) || item === value
          )
    );
  };

  const persona = selectedPersonas[0] ?? SURFACE_FILTERS.personas[0];

  const setUseCase = (value: UseCase) => {
    setSelectedUseCases([value]);
  };

  // Keep use case selection ordered by the canonical list so they render in a
  // stable order regardless of click order.
  const toggleUseCase = (value: UseCase) => {
    setSelectedUseCases((current) =>
      current.includes(value)
        ? current.length === 1
          ? current
          : current.filter((item) => item !== value)
        : SURFACE_FILTERS.useCases.filter(
            (item) => current.includes(item) || item === value
          )
    );
  };

  const useCase = selectedUseCases[0] ?? SURFACE_FILTERS.useCases[0];

  return {
    prototype,
    selectedBreakpoints,
    colorMode,
    selectedPersonas,
    persona,
    selectedUseCases,
    useCase,
    version,
    stage,
    highFidelityApproved,
    setPrototype,
    approveHighFidelity,
    toggleBreakpoint,
    setBreakpoints,
    setColorMode,
    setPersona,
    togglePersona,
    setUseCase,
    toggleUseCase,
    setVersion,
    setStage,
  };
}

// Key foundation artifacts we recommend having in place before committing to a
// high-fidelity prototype. These feed brand, tokens, and context into the
// production-grade render, so an approved foundation produces better output —
// but they are recommendations, not hard requirements.
const HIGH_FIDELITY_RECOMMENDED_FOUNDATIONS = [
  "Briefing",
  "Context Sheets",
  "Design tokens",
] as const;

interface FoundationReadiness {
  label: string;
  approved: boolean;
  href?: string;
}

function getHighFidelityFoundationReadiness(
  projectId: string | undefined
): FoundationReadiness[] {
  if (!projectId) {
    return HIGH_FIDELITY_RECOMMENDED_FOUNDATIONS.map((label) => ({
      label,
      approved: false,
    }));
  }

  const artifacts = getV2FoundationArtifacts(projectId);

  return HIGH_FIDELITY_RECOMMENDED_FOUNDATIONS.map((label) => {
    const artifact = artifacts.find(
      (item) => item.label.toLowerCase() === label.toLowerCase()
    );
    return {
      label,
      approved: artifact?.approvalStatus === "approved",
      href: artifact
        ? `/projects/${projectId}/workflow/${artifact.phaseSlug}/${artifact.activitySlug}`
        : undefined,
    };
  });
}

// The breakpoint + color-mode combinations chosen in the high-fidelity dialog.
// The user picks what to generate now; anything left unchecked can be generated
// in a later pass.
export interface HighFidelitySelection {
  breakpoints: Breakpoint[];
  colorModes: ColorMode[];
}

// --- High-fidelity generation cost model -----------------------------------
// Rough, deterministic estimates for "how much will it cost to generate these
// screens" surfaced in the approval dialog. These are planning estimates, not
// guarantees; the constants are tuned to read plausibly for a production-grade
// per-screen render and to stay consistent with the canvas generation model.

// Baseline output tokens for one rendered screen (markup + styles + content),
// before the breakpoint complexity multiplier.
const TOKENS_PER_SCREEN_BASE = 5200;
// Wider layouts carry more structure, so they cost proportionally more. Matches
// the relative ordering used by the canvas generation timing.
const BREAKPOINT_TOKEN_MULTIPLIER: Record<Breakpoint, number> = {
  Desktop: 1,
  Tablet: 0.78,
  Mobile: 0.6,
};
// Dark mode reuses the light layout but re-derives theme tokens / contrast, a
// modest add-on rather than a second full render.
const DARK_MODE_TOKEN_MULTIPLIER = 1.12;
// Wall-clock seconds to generate one screen, by breakpoint. Generation runs a
// few screens in parallel, so total time divides by this concurrency.
const SECONDS_PER_SCREEN: Record<Breakpoint, number> = {
  Desktop: 7.5,
  Tablet: 6,
  Mobile: 4.5,
};
const GENERATION_CONCURRENCY = 4;

export interface GenerationEstimate {
  screens: number;
  tokens: number;
  seconds: number;
}

/**
 * Estimates the screens, output tokens and wall-clock time to generate the
 * given breakpoint × color-mode combinations, for a surface that renders
 * `pagesPerBreakpoint` pages (personas × use-case columns × variants) per
 * breakpoint.
 */
export function estimateGeneration(
  pagesPerBreakpoint: number,
  breakpoints: Breakpoint[],
  colorModes: ColorMode[]
): GenerationEstimate {
  let screens = 0;
  let tokens = 0;
  let seconds = 0;

  for (const breakpoint of breakpoints) {
    for (const mode of colorModes) {
      const modeTokenFactor = mode === "Dark" ? DARK_MODE_TOKEN_MULTIPLIER : 1;
      screens += pagesPerBreakpoint;
      tokens +=
        pagesPerBreakpoint *
        TOKENS_PER_SCREEN_BASE *
        BREAKPOINT_TOKEN_MULTIPLIER[breakpoint] *
        modeTokenFactor;
      // Dark mode shares the layout pass, so it adds only the token overhead,
      // not a full second render's worth of time.
      const modeTimeFactor = mode === "Dark" ? 0.4 : 1;
      seconds += pagesPerBreakpoint * SECONDS_PER_SCREEN[breakpoint] * modeTimeFactor;
    }
  }

  return {
    screens,
    tokens: Math.round(tokens),
    seconds: seconds / GENERATION_CONCURRENCY,
  };
}

// --- High-fidelity generation timing ---------------------------------------
// Shared per-screen "generation" timing used to drive the simulated generating
// state on both the canvas and the surfaces list. Non-uniform so harder screens
// (wider breakpoints, later/derived variants) finish later, with deterministic
// per-key jitter so similar screens don't complete in lockstep.
const HIGH_FIDELITY_GEN_BASE_MS = 2600;
const HIGH_FIDELITY_GEN_SPREAD_MS = 7000;
const BREAKPOINT_GEN_DIFFICULTY: Record<string, number> = {
  Desktop: 1,
  Tablet: 0.62,
  Mobile: 0.34,
};

function genKeyHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Wall-clock milliseconds a single screen spends "generating" before it reveals.
 * `breakpoint` defaults to a mid weight when omitted (e.g. multi-breakpoint
 * preview cards on the list).
 */
export function highFidelityFrameDurationMs(
  key: string,
  variantIndex: number,
  breakpoint?: string
): number {
  const layout = breakpoint ? (BREAKPOINT_GEN_DIFFICULTY[breakpoint] ?? 0.5) : 0.66;
  const depth = Math.min(1, Math.log2(variantIndex + 2) / 3);
  const jitter = (genKeyHash(key) % 1000) / 1000;
  const weight = 0.45 * layout + 0.3 * depth + 0.25 * jitter;
  return HIGH_FIDELITY_GEN_BASE_MS + weight * HIGH_FIDELITY_GEN_SPREAD_MS;
}

/** Whether the user has reduced-motion enabled (SSR-safe). */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

/** Compact token label: 1234 -> "1.2K", 1_200_000 -> "1.2M". */
export function formatTokenCount(tokens: number): string {
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(tokens);
}

/** Human duration from seconds: "12s", "3m 20s", "1h 4m". */
export function formatDuration(totalSeconds: number): string {
  const rounded = Math.max(1, Math.round(totalSeconds));
  if (rounded < 60) return `${rounded}s`;
  const minutes = Math.floor(rounded / 60);
  const seconds = rounded % 60;
  if (minutes < 60) {
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  return remMinutes > 0 ? `${hours}h ${remMinutes}m` : `${hours}h`;
}

/**
 * Confirmation dialog shown the first time the user switches the prototype to
 * high-fidelity. Surfaces are generated low-fi first; high-fi is a heavier,
 * production-grade render, so we ask the user to approve generating it — and to
 * choose which breakpoints and color mode(s) to generate now. Anything they
 * leave unchecked can be generated in a later pass, so the dialog also shows
 * which combinations have already been generated. We also surface a friendly,
 * non-blocking reminder about which foundation materials (briefing, context
 * sheets, design tokens) are approved — better foundations produce a better
 * high-fi result — but the user can proceed regardless.
 */
export function HighFidelityApprovalDialog({
  open,
  onOpenChange,
  onConfirm,
  projectId,
  defaultBreakpoints,
  defaultColorModes,
  generatedCombos,
  pagesPerBreakpoint = 0,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (selection: HighFidelitySelection) => void;
  projectId?: string;
  /** Pre-checked breakpoints (defaults to the toolbar's current selection). */
  defaultBreakpoints?: Breakpoint[];
  /** Pre-checked color modes (defaults to the toolbar's current color mode). */
  defaultColorModes?: ColorMode[];
  /**
   * Already-generated `${breakpoint}|${colorMode}` combinations, shown as done
   * so the user can see what's left to generate.
   */
  generatedCombos?: Set<string>;
  /**
   * Pages rendered per breakpoint (personas × use-case columns × variants).
   * Drives the per-option screen / token / time estimates. When 0, estimates
   * are hidden.
   */
  pagesPerBreakpoint?: number;
}) {
  const readiness = getHighFidelityFoundationReadiness(projectId);
  const pending = readiness.filter((item) => !item.approved);
  const alreadyGenerated = generatedCombos ?? new Set<string>();

  const [breakpoints, setBreakpoints] = useState<Breakpoint[]>(
    defaultBreakpoints && defaultBreakpoints.length > 0
      ? defaultBreakpoints
      : ["Desktop"]
  );
  const [colorModes, setColorModes] = useState<ColorMode[]>(
    defaultColorModes && defaultColorModes.length > 0
      ? defaultColorModes
      : ["Light"]
  );

  // Re-seed the selection whenever the dialog is (re)opened so it reflects the
  // toolbar's current breakpoints / color mode each time.
  useEffect(() => {
    if (!open) return;
    setBreakpoints(
      defaultBreakpoints && defaultBreakpoints.length > 0
        ? defaultBreakpoints
        : ["Desktop"]
    );
    setColorModes(
      defaultColorModes && defaultColorModes.length > 0
        ? defaultColorModes
        : ["Light"]
    );
    // defaultBreakpoints/defaultColorModes are derived from filter state; we
    // intentionally only re-seed on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggleBreakpoint = (value: Breakpoint) => {
    setBreakpoints((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : SURFACE_FILTERS.breakpoints.filter(
            (item) => current.includes(item) || item === value
          )
    );
  };

  const toggleColorMode = (value: ColorMode) => {
    setColorModes((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : SURFACE_FILTERS.colorModes.filter(
            (item) => current.includes(item) || item === value
          )
    );
  };

  const selectionCount = breakpoints.length * colorModes.length;
  // Count how many of the chosen combinations are new (not already generated).
  const newCount = breakpoints.reduce(
    (sum, breakpoint) =>
      sum +
      colorModes.filter(
        (mode) => !alreadyGenerated.has(`${breakpoint}|${mode}`)
      ).length,
    0
  );
  const canGenerate = selectionCount > 0;

  const showEstimates = pagesPerBreakpoint > 0;
  // Total estimate for the current selection (all chosen breakpoints × modes).
  const totalEstimate = showEstimates
    ? estimateGeneration(pagesPerBreakpoint, breakpoints, colorModes)
    : null;
  // Breakpoint estimates are quoted per single combo (this breakpoint in one
  // color mode) so each row stays stable and comparable regardless of what else
  // is selected. The combined figure lives in the "Estimated total" row.
  const breakpointUnitEstimate = (breakpoint: Breakpoint) =>
    estimateGeneration(pagesPerBreakpoint, [breakpoint], ["Light"]);
  // Color mode rows show a qualifier rather than an absolute (cost depends on
  // the chosen breakpoints): Light is the baseline, Dark a token overhead.
  const colorModeNote = (mode: ColorMode) =>
    mode === "Dark"
      ? `+${Math.round((DARK_MODE_TOKEN_MULTIPLIER - 1) * 100)}% tokens`
      : "baseline";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mb-1 flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="size-4" />
          </div>
          <DialogTitle>
            {alreadyGenerated.size > 0
              ? "Generate more high-fidelity screens?"
              : "Generate the high-fidelity prototype?"}
          </DialogTitle>
          <DialogDescription>
            {alreadyGenerated.size > 0
              ? "Pick the breakpoints and color mode to generate next. Combinations you've already generated are marked done; the rest can be generated whenever you're ready."
              : "Your surfaces are currently low-fidelity. Generating high-fidelity produces production-grade screens with brand, components, and real content. Pick the breakpoints and color mode to generate now; you can generate the rest later."}
          </DialogDescription>
        </DialogHeader>

        {/* Non-blocking foundations reminder: a quiet status line first, so the
            user reads context before making the primary choice below. */}
        <div className="rounded-lg border bg-muted/30 p-3">
          <p className="mb-2.5 text-xs font-medium text-foreground">
            {pending.length === 0
              ? "Your foundations are ready"
              : "For the best result, set and approve your foundations first"}
          </p>
          <ul className="grid gap-2">
            {readiness.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-2 text-[13px]"
              >
                {item.approved ? (
                  <Check className="size-3.5 shrink-0 text-primary" />
                ) : (
                  <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" />
                )}
                {item.href ? (
                  <Link
                    href={item.href}
                    className="text-foreground underline-offset-2 hover:underline"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-foreground">{item.label}</span>
                )}
                <span
                  className={`ml-auto text-[11px] font-medium ${
                    item.approved ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {item.approved ? "Approved" : "Pending"}
                </span>
              </li>
            ))}
          </ul>
          {pending.length > 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              You can still generate now; just expect a better result once
              these are approved.
            </p>
          ) : null}
        </div>

        {/* Primary choice: what to generate. Sits last, directly above the
            confirm button that acts on it. */}
        <div className="grid gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[13px] font-medium text-foreground">
              What to generate
            </h3>
            <p className="text-[11px] tabular-nums text-muted-foreground">
              {canGenerate
                ? `${selectionCount} ${selectionCount === 1 ? "screen set" : "screen sets"}${
                    newCount < selectionCount ? ` · ${newCount} new` : ""
                  }`
                : "Nothing selected"}
            </p>
          </div>

          <fieldset>
            <legend className={filterLabelClass}>Breakpoints</legend>
            <div className="grid gap-1.5">
              {SURFACE_FILTERS.breakpoints.map((option) => {
                const Icon =
                  breakpointIcons[option as keyof typeof breakpointIcons];
                const checked = breakpoints.includes(option as Breakpoint);
                // Fully generated when every color mode for this breakpoint is done.
                const fullyGenerated =
                  alreadyGenerated.size > 0 &&
                  SURFACE_FILTERS.colorModes.every((mode) =>
                    alreadyGenerated.has(`${option}|${mode}`)
                  );
                const estimate = showEstimates
                  ? breakpointUnitEstimate(option as Breakpoint)
                  : null;
                return (
                  <GenerationOptionToggle
                    key={option}
                    label={option}
                    checked={checked}
                    generated={fullyGenerated}
                    onToggle={() => toggleBreakpoint(option as Breakpoint)}
                    estimate={estimate}
                    icon={
                      Icon ? (
                        <Icon
                          className={
                            option === "Tablet" ? "size-3.5 rotate-90" : "size-3.5"
                          }
                        />
                      ) : null
                    }
                  />
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className={filterLabelClass}>Color mode</legend>
            <div className="grid gap-1.5">
              {SURFACE_FILTERS.colorModes.map((option) => {
                const Icon =
                  colorModeIcons[option as keyof typeof colorModeIcons];
                const checked = colorModes.includes(option as ColorMode);
                const fullyGenerated =
                  alreadyGenerated.size > 0 &&
                  SURFACE_FILTERS.breakpoints.every((breakpoint) =>
                    alreadyGenerated.has(`${breakpoint}|${option}`)
                  );
                return (
                  <GenerationOptionToggle
                    key={option}
                    label={option}
                    checked={checked}
                    generated={fullyGenerated}
                    onToggle={() => toggleColorMode(option as ColorMode)}
                    note={showEstimates ? colorModeNote(option as ColorMode) : undefined}
                    icon={Icon ? <Icon className="size-3.5" /> : null}
                  />
                );
              })}
            </div>
          </fieldset>

          {showEstimates && totalEstimate && canGenerate ? (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-muted/40 px-3 py-2 text-[12px]">
              <span className="font-medium text-foreground">Estimated total</span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums text-muted-foreground">
                <span>{totalEstimate.screens} screens</span>
                <span aria-hidden className="text-muted-foreground/40">·</span>
                <span>~{formatTokenCount(totalEstimate.tokens)} tokens</span>
                <span aria-hidden className="text-muted-foreground/40">·</span>
                <span>~{formatDuration(totalEstimate.seconds)}</span>
              </span>
            </div>
          ) : null}
        </div>

        <DialogFooter className="sm:items-center sm:justify-between">
          <p
            className={`text-[12px] text-muted-foreground transition-opacity ${
              canGenerate ? "opacity-0" : "opacity-100"
            }`}
            aria-hidden={canGenerate}
          >
            Select at least one breakpoint and color mode
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Not now
            </Button>
            <Button
              disabled={!canGenerate}
              onClick={() => {
                onConfirm({ breakpoints, colorModes });
                onOpenChange(false);
              }}
            >
              {alreadyGenerated.size > 0 ? "Generate selected" : "Generate high-fidelity"}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Checkbox-style toggle used in the high-fidelity dialog to pick breakpoints and
// color modes. Reads as a selectable card: checked state borrows the primary
// tint so the chosen combinations stand out.
function GenerationOptionToggle({
  label,
  checked,
  onToggle,
  icon,
  generated = false,
  estimate = null,
  note,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
  icon?: ReactNode;
  /** Whether this option has already been generated (all its combos done). */
  generated?: boolean;
  /** Per-option screen / token / time estimate, shown on the trailing edge. */
  estimate?: GenerationEstimate | null;
  /** Short trailing qualifier (used by color modes instead of an estimate). */
  note?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      title={generated ? `${label} already generated: re-generate` : undefined}
      className={`flex min-h-11 items-center gap-2.5 rounded-lg border px-3 py-2 text-[13px] font-medium transition-[color,background-color,border-color] duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
        checked
          ? "border-primary/40 bg-primary/10 text-foreground"
          : "border-border bg-background text-muted-foreground hover:bg-muted/60"
      }`}
    >
      <span
        className={`flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
          checked
            ? "border-primary bg-primary text-primary-foreground"
            : "border-muted-foreground/40"
        }`}
      >
        {checked ? <Check className="size-3" /> : null}
      </span>
      {icon ? <span className="shrink-0 text-[#46464A]">{icon}</span> : null}
      <span className="text-left">{label}</span>
      {generated ? (
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium leading-none text-primary"
          aria-label="Already generated"
        >
          <Check className="size-2.5" />
          Done
        </span>
      ) : null}
      {estimate ? (
        <span className="ml-auto flex shrink-0 items-center gap-2 text-[11px] font-normal tabular-nums text-muted-foreground">
          <span>{estimate.screens} screens</span>
          <span aria-hidden className="text-muted-foreground/40">·</span>
          <span>~{formatTokenCount(estimate.tokens)}</span>
          <span aria-hidden className="text-muted-foreground/40">·</span>
          <span>~{formatDuration(estimate.seconds)}</span>
        </span>
      ) : note ? (
        <span className="ml-auto shrink-0 text-[11px] font-normal text-muted-foreground">
          {note}
        </span>
      ) : null}
    </button>
  );
}

export function SurfaceFilterToolbar({
  filters,
  variant = "single",
  showContextFilters = true,
  compact = false,
  prototypeLabels = "short",
  projectId,
  onHighFidelityGenerated,
  generatedHighFidelityCombos,
  highFidelityPagesPerBreakpoint = 0,
}: {
  filters: SurfaceFilterState & SurfaceFilterActions;
  variant?: "single" | "split";
  showContextFilters?: boolean;
  compact?: boolean;
  prototypeLabels?: "short" | "fidelity";
  projectId?: string;
  /**
   * Fired when the user approves generating high-fidelity, with the breakpoints
   * and color mode(s) they chose to generate now. The canvas simulates
   * per-screen generation for that selection (each frame shows a "generating"
   * state, then fades in when ready); anything left unselected can be generated
   * in a later pass.
   */
  onHighFidelityGenerated?: (selection: HighFidelitySelection) => void;
  /**
   * Already-generated `${breakpoint}|${colorMode}` combinations, surfaced in the
   * approval dialog so the user can see what's left to generate.
   */
  generatedHighFidelityCombos?: Set<string>;
  /**
   * Pages rendered per breakpoint (personas × use-case columns × variants), used
   * by the approval dialog to estimate generation cost per option.
   */
  highFidelityPagesPerBreakpoint?: number;
}) {
  const showHeaders = variant !== "split" && !compact;
  const [highFidelityDialogOpen, setHighFidelityDialogOpen] = useState(false);

  // Are there breakpoint × color-mode combinations that haven't been generated
  // yet? Drives whether tapping "High" offers to generate more.
  const hasUngeneratedCombos = (() => {
    const generated = generatedHighFidelityCombos;
    if (!generated) return true;
    for (const breakpoint of SURFACE_FILTERS.breakpoints) {
      for (const mode of SURFACE_FILTERS.colorModes) {
        if (!generated.has(`${breakpoint}|${mode}`)) return true;
      }
    }
    return false;
  })();

  // Switching to high-fi the first time goes through the approval dialog. Once
  // approved, tapping "High" again re-opens the dialog whenever screens remain
  // ungenerated, so the user can generate the rest in a later pass; if every
  // combination is already generated we just switch directly.
  const selectPrototype = (value: PrototypeMode) => {
    if (value === "high" && (!filters.highFidelityApproved || hasUngeneratedCombos)) {
      setHighFidelityDialogOpen(true);
      return;
    }
    filters.setPrototype(value);
  };

  const prototypeFilter = (
    <div className="min-w-0">
        {showHeaders ? <div className={filterLabelClass}>Prototype</div> : null}
        <TooltipProvider delay={1000}>
        <div className="grid w-fit grid-cols-2 gap-1 rounded-lg border bg-muted/40 p-0.5">
          {fidelityModes.map((mode) => {
            const value = mode.label.startsWith("High") ? "high" : "low";
            return (
              <Tooltip key={mode.label}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      role="radio"
                      aria-checked={filters.prototype === value}
                      aria-label={`${mode.label}: ${mode.description}`}
                      onClick={() => selectPrototype(value)}
                      className="cursor-pointer"
                    >
                      <span
                        data-checked={filters.prototype === value || undefined}
                        className={`${filterTogglePillClass} ${compact ? "min-w-14" : ""}`}
                      >
                        <mode.icon className="size-3" />
                        {prototypeLabels === "fidelity" ? `${mode.label}-fidelity` : mode.label}
                      </span>
                    </button>
                  }
                />
                <TooltipContent className="max-w-56 text-left">
                  {mode.description}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
        </TooltipProvider>
      </div>
  );

  const breakpointFilter = (
      <FilterGroup
        label="Breakpoint"
        options={SURFACE_FILTERS.breakpoints}
        variant="breakpoint"
        selectedBreakpoints={filters.selectedBreakpoints}
        onToggleBreakpoint={filters.toggleBreakpoint}
        showLabel={showHeaders}
        iconOnly={variant === "split"}
        compact={compact || variant === "split"}
      />
  );

  const colorModeFilter = (
      <FilterToggle
        label="Color mode"
        options={SURFACE_FILTERS.colorModes}
        value={filters.colorMode}
        onValueChange={(value) => filters.setColorMode(value as ColorMode)}
        showLabel={showHeaders}
        iconOnly={variant === "split"}
        compact={compact || variant === "split"}
        descriptions={colorModeDescriptions}
      />
  );

  const personaFilter = (className = "") => (
      <FilterDropdown
        label="Persona"
        options={SURFACE_FILTERS.personas}
        value={filters.persona}
        onValueChange={(value) => filters.setPersona(value as Persona)}
        className={className}
      />
  );

  const useCaseFilter = (
      <FilterDropdown
        label="Use case"
        options={SURFACE_FILTERS.useCases}
        value={filters.useCase}
        onValueChange={(value) => filters.setUseCase(value as UseCase)}
      />
  );

  const stageFilter = (
      <FilterDropdown
        label="Stage"
        options={SURFACE_FILTERS.productionStates}
        value={filters.stage}
        onValueChange={(value) => filters.setStage(value as Stage)}
      />
  );

  // When re-opening to "generate more", pre-check the breakpoints / color modes
  // that still have ungenerated combinations so the user lands on the remaining
  // work; on the first run, fall back to the toolbar's current selection.
  const generated = generatedHighFidelityCombos;
  const ungeneratedBreakpoints = generated
    ? SURFACE_FILTERS.breakpoints.filter((breakpoint) =>
        SURFACE_FILTERS.colorModes.some(
          (mode) => !generated.has(`${breakpoint}|${mode}`)
        )
      )
    : [];
  const ungeneratedColorModes = generated
    ? SURFACE_FILTERS.colorModes.filter((mode) =>
        SURFACE_FILTERS.breakpoints.some(
          (breakpoint) => !generated.has(`${breakpoint}|${mode}`)
        )
      )
    : [];
  const dialogDefaultBreakpoints =
    filters.highFidelityApproved && ungeneratedBreakpoints.length > 0
      ? ungeneratedBreakpoints
      : filters.selectedBreakpoints;
  const dialogDefaultColorModes =
    filters.highFidelityApproved && ungeneratedColorModes.length > 0
      ? ungeneratedColorModes
      : [filters.colorMode];

  const approvalDialog = (
    <HighFidelityApprovalDialog
      open={highFidelityDialogOpen}
      onOpenChange={setHighFidelityDialogOpen}
      defaultBreakpoints={dialogDefaultBreakpoints}
      defaultColorModes={dialogDefaultColorModes}
      generatedCombos={generatedHighFidelityCombos}
      pagesPerBreakpoint={highFidelityPagesPerBreakpoint}
      onConfirm={(selection) => {
        filters.approveHighFidelity();
        // Apply the chosen breakpoints and (primary) color mode so the canvas
        // shows exactly what was just generated.
        filters.setBreakpoints(selection.breakpoints);
        if (selection.colorModes.length > 0) {
          filters.setColorMode(selection.colorModes[0]);
        }
        filters.setPrototype("high");
        onHighFidelityGenerated?.(selection);
      }}
      projectId={projectId}
    />
  );

  if (variant === "split") {
    return (
      <>
        <div className="mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border-[0.5px] border-[#EFEEED] bg-background/35 p-1.5 shadow-sm backdrop-blur-xl backdrop-saturate-150">
          {prototypeFilter}
          {breakpointFilter}
          {colorModeFilter}
        </div>
        {approvalDialog}
      </>
    );
  }

  return (
    <>
      <div className={showContextFilters ? "grid items-end gap-x-3 gap-y-3 lg:grid-cols-[1.05fr_1.1fr_0.72fr_1fr_1fr_0.9fr]" : "flex flex-wrap items-end gap-x-5 gap-y-3"}>
        {prototypeFilter}
        {breakpointFilter}
        {colorModeFilter}
        {showContextFilters ? (
          <>
            {personaFilter("lg:border-l lg:pl-3")}
            {useCaseFilter}
            {stageFilter}
          </>
        ) : null}
      </div>
      {approvalDialog}
    </>
  );
}

export function SurfaceContextFilterStack({
  filters,
}: {
  filters: SurfaceFilterState & SurfaceFilterActions;
}) {
  const multiSelectFilters = [
    {
      label: "Personas",
      options: SURFACE_FILTERS.personas,
      selected: filters.selectedPersonas as readonly string[],
      onToggle: (value: string) => filters.togglePersona(value as Persona),
    },
    {
      label: "Use cases",
      options: SURFACE_FILTERS.useCases,
      selected: filters.selectedUseCases as readonly string[],
      onToggle: (value: string) => filters.toggleUseCase(value as UseCase),
    },
  ];

  const singleSelectFilters = [
    {
      label: "Version",
      value: filters.version,
      options: SURFACE_FILTERS.versions,
      onValueChange: (value: string) => filters.setVersion(value as Version),
    },
    {
      label: "Stage",
      value: filters.stage,
      options: SURFACE_FILTERS.productionStates,
      onValueChange: (value: string) => filters.setStage(value as Stage),
    },
  ];

  return (
    <div className="grid gap-3.5">
      {multiSelectFilters.map((filter) => (
        <div key={filter.label}>
          <span className={filterLabelClass}>{filter.label}</span>
          <div className="grid gap-0.5">
            {filter.options.map((option) => {
              const checked = filter.selected.includes(option);
              const isOnlySelected = checked && filter.selected.length === 1;
              return (
                <label
                  key={option}
                  className={`flex h-8 items-center gap-2 rounded-md px-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                    isOnlySelected ? "cursor-default" : "cursor-pointer"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isOnlySelected}
                    onChange={() => filter.onToggle(option)}
                    className="size-3.5 shrink-0 accent-primary"
                    aria-label={option}
                  />
                  <span className="min-w-0 truncate">{option}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}

      <div className="grid gap-2.5">
        {singleSelectFilters.map((filter) => (
          <div key={filter.label}>
            <span className={filterLabelClass}>{filter.label}</span>
            <Select
              value={filter.value}
              onValueChange={(value) => {
                if (value !== null) filter.onValueChange(value);
              }}
            >
              <SelectTrigger
                size="sm"
                className="h-8 w-full min-w-0 justify-between gap-1.5 bg-background text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                {filter.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
    </div>
  );
}

const SURFACE_CONTEXT_FILTER_DEFAULTS: Record<string, string> = {
  persona: SURFACE_FILTERS.personas[0],
  useCase: SURFACE_FILTERS.useCases[0],
  version: SURFACE_FILTERS.versions[0],
  stage: SURFACE_FILTERS.productionStates[0],
};

export function SurfaceContextFilterPopover({
  filters,
}: {
  filters: SurfaceFilterState & SurfaceFilterActions;
}) {
  const personaChanged =
    filters.selectedPersonas.length > 1 ||
    filters.selectedPersonas[0] !== SURFACE_CONTEXT_FILTER_DEFAULTS.persona;
  const useCaseChanged =
    filters.selectedUseCases.length > 1 ||
    filters.selectedUseCases[0] !== SURFACE_CONTEXT_FILTER_DEFAULTS.useCase;
  const activeCount = [
    personaChanged,
    useCaseChanged,
    filters.version !== SURFACE_CONTEXT_FILTER_DEFAULTS.version,
    filters.stage !== SURFACE_CONTEXT_FILTER_DEFAULTS.stage,
  ].filter(Boolean).length;

  const resetFilters = () => {
    filters.setPersona(SURFACE_CONTEXT_FILTER_DEFAULTS.persona as Persona);
    filters.setUseCase(SURFACE_CONTEXT_FILTER_DEFAULTS.useCase as UseCase);
    filters.setVersion(SURFACE_CONTEXT_FILTER_DEFAULTS.version as Version);
    filters.setStage(SURFACE_CONTEXT_FILTER_DEFAULTS.stage as Stage);
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 px-2.5 text-[13px] font-medium text-[#40412F]"
          />
        }
      >
        <SlidersHorizontal className="size-3.5 opacity-70" />
        Filters
        {activeCount > 0 ? (
          <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground">
            {activeCount}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        {activeCount > 0 ? (
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className={filterLabelClass + " mb-0"}>
              {activeCount} active
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
            >
              Reset
            </button>
          </div>
        ) : null}
        <SurfaceContextFilterStack filters={filters} />
      </PopoverContent>
    </Popover>
  );
}

export function getPreviewCount({
  coverage,
  persona,
  useCase,
  stage,
}: {
  coverage: number;
  persona: Persona;
  useCase: UseCase;
  stage: Stage;
}) {
  const stagedCount = Math.ceil(coverage * stageVariantMultiplier[stage]);
  const adjustedCount =
    stagedCount + personaVariantDelta[persona] + useCaseVariantDelta[useCase];

  return Math.min(coverage, Math.max(1, adjustedCount));
}

export function getVisibleBreakpoints(selectedBreakpoints: Breakpoint[]) {
  const visible = selectedBreakpoints.length > 0 ? selectedBreakpoints : SURFACE_FILTERS.breakpoints;
  return SURFACE_FILTERS.breakpoints.filter((breakpoint) => visible.includes(breakpoint));
}

// Base time each preview spends in its skeleton state before revealing, plus a
// small per-card stagger so a strip of previews cascades in rather than all
// snapping at once. Capped so even long strips finish loading promptly.
const PREVIEW_LOAD_BASE_MS = 240;
const PREVIEW_LOAD_STAGGER_MS = 90;
const PREVIEW_LOAD_MAX_MS = 900;

function usePreviewLoading(index: number) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      setLoaded(true);
      return;
    }

    // Honour reduced-motion by skipping the simulated load entirely.
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setLoaded(true);
      return;
    }

    const delay = Math.min(
      PREVIEW_LOAD_MAX_MS,
      PREVIEW_LOAD_BASE_MS + index * PREVIEW_LOAD_STAGGER_MS
    );
    const timer = window.setTimeout(() => setLoaded(true), delay);
    return () => window.clearTimeout(timer);
  }, [index]);

  return loaded;
}

export function SurfacePreviewFrame({
  breakpoint,
  prototype,
  surface,
  label,
  colorMode = "Light",
  index = 0,
  generating = false,
}: {
  breakpoint: Breakpoint;
  prototype: PrototypeMode;
  surface?: SurfaceGroup;
  label?: string;
  colorMode?: ColorMode;
  index?: number;
  /**
   * When true, the frame shows the "generating high-fidelity" state (skeleton +
   * agent dot-field) instead of its content, until generation completes.
   */
  generating?: boolean;
}) {
  const loaded = usePreviewLoading(index);
  const sizeClass =
    breakpoint === "Desktop"
      ? "min-w-[72px] flex-1"
      : breakpoint === "Tablet"
        ? "w-12 shrink-0"
        : "w-8 shrink-0";

  const frameClass = `${sizeClass} surface-preview-frame relative h-full overflow-hidden rounded border bg-background`;

  // Skeleton placeholder shown while the preview "loads". Mirrors the rough
  // structure of a rendered screen (a header line + body region) so the
  // pending state reads as a forthcoming layout, not an empty box.
  const skeleton = (
    <div className="surface-preview-skeleton absolute inset-0 rounded" aria-hidden />
  );

  let content: ReactNode;
  let title: string;

  // Low-fidelity wireframe miniature, shown beneath the generating overlay so a
  // screen reads as "drafted in low-fi, now being upgraded to high-fi" before it
  // reveals its high-fidelity render.
  const lowFiContent: ReactNode = surface ? (
    <MeridianWireframeThumbnail
      surface={surface}
      label={label ?? surface.variants[0]}
      breakpoint={breakpoint}
      colorMode={colorMode}
      index={index}
    />
  ) : (
    <div className="flex h-full flex-col gap-1.5 p-1.5">
      <div className="surface-preview-line h-2 w-2/3 rounded-full bg-foreground/20" />
      {breakpoint === "Desktop" ? (
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-1.5">
          <div className="surface-preview-block rounded bg-foreground/10" />
          <div className="surface-preview-block rounded bg-foreground/10" />
        </div>
      ) : (
        <div className="surface-preview-block min-h-0 flex-1 rounded bg-foreground/10" />
      )}
    </div>
  );

  // High-fidelity preview: render a true, scaled-down miniature of the real
  // Meridian screen so the strip matches what the canvas shows.
  if (prototype === "high" && surface) {
    title = `${surface.name}${label ? `: ${label}` : ""} (${breakpoint})`;
    content = (
      <MeridianSurfaceThumbnail
        surface={surface}
        label={label ?? surface.variants[0]}
        breakpoint={breakpoint}
        colorMode={colorMode}
        index={index}
      />
    );
  } else if (prototype === "high") {
    title = `${breakpoint} preview`;
    content =
      breakpoint === "Desktop" ? (
        <div className="grid h-full grid-cols-[1fr_1.5fr] gap-1.5 p-1.5">
          <div className="surface-preview-panel rounded bg-[color-mix(in_oklch,var(--primary),var(--background)_82%)]" />
          <div className="space-y-1">
            <div className="surface-preview-line h-1.5 rounded-full bg-foreground/25" />
            <div className="surface-preview-line h-1.5 w-3/4 rounded-full bg-foreground/15" />
            <div className="surface-preview-cta mt-1 h-2.5 w-12 rounded bg-primary/25" />
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col gap-1 p-1">
          <div className="surface-preview-panel min-h-0 flex-1 rounded bg-[color-mix(in_oklch,var(--primary),var(--background)_82%)]" />
          <div className="surface-preview-line h-1.5 rounded-full bg-foreground/20" />
        </div>
      );
  } else if (surface) {
    // Low-fidelity preview: render a true, scaled-down miniature of the real
    // wireframe so the strip matches the low-fi canvas exactly (just smaller).
    title = `${surface.name}${label ? `: ${label}` : ""} (${breakpoint})`;
    content = (
      <MeridianWireframeThumbnail
        surface={surface}
        label={label ?? surface.variants[0]}
        breakpoint={breakpoint}
        colorMode={colorMode}
        index={index}
      />
    );
  } else {
    title = `${breakpoint} preview`;
    content = (
      <div className="flex h-full flex-col gap-1.5 p-1.5">
        <div className="surface-preview-line h-2 w-2/3 rounded-full bg-foreground/20" />
        {breakpoint === "Desktop" ? (
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-1.5">
            <div className="surface-preview-block rounded bg-foreground/10" />
            <div className="surface-preview-block rounded bg-foreground/10" />
          </div>
        ) : (
          <div className="surface-preview-block min-h-0 flex-1 rounded bg-foreground/10" />
        )}
      </div>
    );
  }

  return (
    <div className={frameClass} title={generating ? `Generating ${title}` : title}>
      {generating ? (
        <>
          {/* The low-fi wireframe stays visible underneath, so the screen reads
              as an existing low-fi draft being upgraded to high-fi. */}
          <div className="h-full w-full opacity-80">{lowFiContent}</div>
          <div
            className="surface-preview-generating absolute inset-0 flex items-center justify-center overflow-hidden rounded ring-1 ring-inset ring-primary/45"
            aria-hidden
          >
            <span className="surface-preview-generating-dot" />
          </div>
        </>
      ) : loaded ? (
        <div className="animate-surface-preview-reveal h-full w-full">{content}</div>
      ) : (
        skeleton
      )}
    </div>
  );
}

export function SurfaceDesignFrame({
  surface,
  label,
  breakpoint,
  prototype,
  colorMode,
  index,
  forceLowFidelity = false,
}: {
  surface: SurfaceGroup;
  label: string;
  breakpoint: Breakpoint;
  prototype: PrototypeMode;
  colorMode: ColorMode;
  index: number;
  /**
   * Render the low-fidelity wireframe regardless of `prototype`. Used while a
   * high-fidelity screen is "generating" so it reads as an existing low-fi draft
   * being upgraded, then reveals the real high-fi render once complete.
   */
  forceLowFidelity?: boolean;
}) {
  const frameSize =
    breakpoint === "Desktop"
      ? "w-[1180px]"
      : breakpoint === "Tablet"
        ? "w-[720px]"
        : "w-[390px]";
  const contentHeight =
    breakpoint === "Desktop"
      ? "min-h-[1040px]"
      : breakpoint === "Tablet"
        ? "min-h-[1180px]"
        : "min-h-[1320px]";
  const isHigh = prototype === "high" && !forceLowFidelity;
  const isDark = colorMode === "Dark";

  // High-fidelity: render the real Meridian Kitchenware storefront screen.
  // Low-fidelity keeps the abstract wireframe below for fast exploration.
  if (isHigh) {
    return (
      <article
        className={`${frameSize} surface-preview-frame shrink-0 overflow-hidden rounded-[18px] border ${
          isDark ? "border-background/15 shadow-2xl" : "border-foreground/10 shadow-sm"
        }`}
        title={`${surface.name}: ${label} (${breakpoint})`}
      >
        <div className={`${contentHeight} w-full`}>
          <MeridianSurface
            surface={surface}
            label={label}
            breakpoint={breakpoint}
            colorMode={colorMode}
            index={index}
          />
        </div>
      </article>
    );
  }

  // Low-fidelity: render a real wireframe of the Meridian screen — page
  // structure, navigation links, headings, button labels and field labels in
  // monochrome wireframe style — so it reads as a true wireframe rather than an
  // abstract block layout.
  const frameTone = isDark
    ? "border-background/15 shadow-2xl"
    : "border-foreground/10 shadow-sm";

  return (
    <article
      className={`${frameSize} surface-preview-frame shrink-0 overflow-hidden rounded-[18px] border ${frameTone}`}
      title={`${surface.name}: ${label} (${breakpoint})`}
    >
      <div className={`${contentHeight} w-full`}>
        <MeridianWireframe
          surface={surface}
          label={label}
          breakpoint={breakpoint}
          colorMode={colorMode}
          index={index}
        />
      </div>
    </article>
  );
}
