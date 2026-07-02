"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, Eye, Moon, Sun } from "lucide-react";

import {
  HighFidelityApprovalDialog,
  SurfaceDesignFrame,
  getVisibleBreakpoints,
  surfaceDarkPreviewClass,
  useSurfaceFilters,
  type PrototypeMode,
} from "@/components/app/surface-canvas";
import { MeridianNavProvider, type MeridianNavTarget } from "@/components/app/meridian-nav";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PROJECTS, getProject } from "@/lib/data";
import {
  SURFACE_FILTERS,
  getProjectSurfaceGroup,
  getProjectSurfaceGroups,
  surfaceGroupSlug,
} from "@/lib/project-v2";

const PREVIEW_BAR_HEIGHT = 56;

// Breadcrumb-style selector for the preview path (project, flow, page). Renders
// as inline text with a chevron; opening it lets the user switch what is shown.
function PathSelect({
  value,
  options,
  onSelect,
  emphasis = "muted",
  ariaLabel,
}: {
  value: string;
  options: { value: string; label: string }[];
  onSelect: (value: string) => void;
  emphasis?: "muted" | "strong";
  ariaLabel: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={ariaLabel}
            className={`-mx-1 inline-flex min-w-0 items-center gap-1 rounded-md px-1 py-0.5 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 data-[popup-open]:bg-white/10 data-[popup-open]:text-white ${
              emphasis === "strong"
                ? "font-semibold text-white"
                : "text-white/55"
            }`}
          />
        }
      >
        <span className="truncate">{value}</span>
        <ChevronDown className="size-3 shrink-0 text-white/40" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onSelect(option.value)}
            data-active={option.value === value || undefined}
            className="data-[active]:font-medium"
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Context control: a quiet label + an editable value. The value opens a menu so
// the user can change the previewed persona, use case, version, or stage.
function ContextControl({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onSelect: (value: string) => void;
}) {
  return (
    <div className="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap">
      <span className="text-[12px] font-normal tracking-normal text-[#8E897C]">
        {label}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="-mx-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[12px] font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 data-[popup-open]:bg-white/10 data-[popup-open]:text-white"
              aria-label={`Change ${label.toLowerCase()}`}
            />
          }
        >
          {value}
          <ChevronDown className="size-3 text-white/45" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-44">
          {options.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => onSelect(option)}
              data-active={option === value || undefined}
              className="data-[active]:font-medium"
            >
              {option}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default function SurfacePreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; group: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { id, group } = use(params);
  const { variant: variantParam } = use(searchParams);
  const router = useRouter();
  const project = getProject(id);
  const surface = getProjectSurfaceGroup(id, group);
  const filters = useSurfaceFilters();
  const [highFidelityDialogOpen, setHighFidelityDialogOpen] = useState(false);

  // Surfaces start low-fidelity; gate the first switch to high-fi behind the
  // approval dialog. Selecting low (or high once approved) applies directly.
  const selectPrototype = (value: PrototypeMode) => {
    if (value === "high" && !filters.highFidelityApproved) {
      setHighFidelityDialogOpen(true);
      return;
    }
    filters.setPrototype(value);
  };
  const [variantIndex, setVariantIndex] = useState(() => {
    const parsed = Number(variantParam);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
  });

  // When navigation lands on a different surface group (the route segment
  // changes), adopt the variant from the URL so cross-surface links open the
  // intended page. Within the same group we keep the local variant state.
  const prevGroupRef = useRef(group);
  useEffect(() => {
    if (prevGroupRef.current !== group) {
      prevGroupRef.current = group;
      const parsed = Number(variantParam);
      setVariantIndex(Number.isInteger(parsed) && parsed >= 0 ? parsed : 0);
    }
  }, [group, variantParam]);

  if (!surface) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
        <p className="text-[14px] text-muted-foreground">
          This surface could not be found.
        </p>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/projects/${id}/surfaces`} />}
        >
          <ArrowLeft className="size-4" />
          Back to surfaces
        </Button>
      </div>
    );
  }

  // Present a single designed page only. Use the first visible breakpoint and
  // the selected variant so the preview renders one page, not the multi-screen
  // studio canvas.
  const breakpoint = getVisibleBreakpoints(filters.selectedBreakpoints)[0] ?? "Desktop";
  const safeVariantIndex = Math.min(variantIndex, surface.variants.length - 1);
  const label = surface.variants[safeVariantIndex] ?? surface.name;
  const isDark = filters.colorMode === "Dark";

  const projectOptions = PROJECTS.map((entry) => ({
    value: entry.id,
    label: entry.name,
  }));
  const flowOptions = getProjectSurfaceGroups(id).map((entry) => ({
    value: surfaceGroupSlug(entry.name),
    label: entry.name,
  }));
  const variantOptions = surface.variants.map((variant, index) => ({
    value: String(index),
    label: variant,
  }));

  // Makes the rendered prototype interactive: in-screen links / buttons call
  // this to move between surfaces (URL change) and variants (state change),
  // preserving the current fidelity, breakpoint and color-mode selection.
  const navigator = {
    navigate: ({ group: targetGroup, variant = 0 }: MeridianNavTarget) => {
      if (!targetGroup || targetGroup === group) {
        setVariantIndex(variant);
        return;
      }
      router.push(`/projects/${id}/surfaces/${targetGroup}/preview?variant=${variant}`);
    },
  };

  return (
    <div
      className={`min-h-screen bg-[#F4F4F5] ${isDark ? surfaceDarkPreviewClass : ""}`}
    >
      <header
        className="fixed inset-x-0 top-0 z-50 flex items-center gap-3 border-b border-white/[0.08] bg-[#1B1B1B] px-3 text-white shadow-[0_1px_0_oklch(1_0_0_/_0.04),0_8px_24px_-12px_oklch(0_0_0_/_0.5)]"
        style={{ height: PREVIEW_BAR_HEIGHT }}
      >
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-white/65 hover:bg-white/10 hover:text-white"
          aria-label="Back to surfaces"
          nativeButton={false}
          render={<Link href={`/projects/${id}/surfaces`} />}
        >
          <ArrowLeft className="size-4" />
        </Button>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-white/[0.07] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/65 ring-1 ring-inset ring-white/[0.06]">
          <Eye className="size-3" />
          Preview
        </span>

        <div className="mx-0.5 h-5 w-px shrink-0 bg-white/10" aria-hidden />

        <nav
          aria-label="Previewing"
          className="flex min-w-0 items-center gap-0.5 whitespace-nowrap text-[13px]"
        >
          <PathSelect
            ariaLabel="Change project"
            value={project.name}
            options={projectOptions}
            onSelect={(nextId) => router.push(`/projects/${nextId}/surfaces`)}
          />
          <ChevronRight className="size-3.5 shrink-0 text-white/25" aria-hidden />
          <PathSelect
            ariaLabel="Change flow"
            value={surface.name}
            options={flowOptions}
            onSelect={(slug) => {
              setVariantIndex(0);
              router.push(`/projects/${id}/surfaces/${slug}/preview`);
            }}
          />
          <ChevronRight className="size-3.5 shrink-0 text-white/25" aria-hidden />
          <PathSelect
            ariaLabel="Change page"
            emphasis="strong"
            value={label}
            options={variantOptions}
            onSelect={(index) => setVariantIndex(Number(index))}
          />
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-3.5 lg:flex">
            <ContextControl
              label="Persona"
              value={filters.persona}
              options={SURFACE_FILTERS.personas}
              onSelect={(value) =>
                filters.setPersona(value as (typeof SURFACE_FILTERS.personas)[number])
              }
            />
            <ContextControl
              label="Use case"
              value={filters.useCase}
              options={SURFACE_FILTERS.useCases}
              onSelect={(value) =>
                filters.setUseCase(value as (typeof SURFACE_FILTERS.useCases)[number])
              }
            />
            <ContextControl
              label="Version"
              value={filters.version}
              options={SURFACE_FILTERS.versions}
              onSelect={(value) =>
                filters.setVersion(value as (typeof SURFACE_FILTERS.versions)[number])
              }
            />
            <ContextControl
              label="Stage"
              value={filters.stage}
              options={SURFACE_FILTERS.productionStates}
              onSelect={(value) =>
                filters.setStage(value as (typeof SURFACE_FILTERS.productionStates)[number])
              }
            />
          </div>

          <div className="hidden h-5 w-px bg-white/10 lg:block" aria-hidden />

          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Prototype fidelity"
          >
            <span className="text-[12px] font-normal tracking-normal text-[#8E897C]">
              Fidelity
            </span>
            <div className="flex items-center rounded-lg bg-white/[0.07] p-0.5 ring-1 ring-inset ring-white/[0.06]">
              {(["low", "high"] as const).map((mode) => {
                const active = filters.prototype === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => selectPrototype(mode)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-[color,background-color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      active
                        ? "bg-white text-[#1B1B1B] shadow-sm"
                        : "text-white/55 hover:text-white/90"
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="flex items-center rounded-lg bg-white/[0.07] p-0.5 ring-1 ring-inset ring-white/[0.06]"
            role="group"
            aria-label="Color theme"
          >
            {([
              { mode: "Light", Icon: Sun },
              { mode: "Dark", Icon: Moon },
            ] as const).map(({ mode, Icon }) => {
              const active = filters.colorMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => filters.setColorMode(mode)}
                  aria-pressed={active}
                  aria-label={`${mode} theme`}
                  title={`${mode} theme`}
                  className={`flex items-center justify-center rounded-md p-1.5 transition-[color,background-color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                    active
                      ? "bg-white text-[#1B1B1B] shadow-sm"
                      : "text-white/55 hover:text-white/90"
                  }`}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div
        className="flex min-h-screen justify-center overflow-x-auto p-6 sm:p-10"
        style={{ paddingTop: PREVIEW_BAR_HEIGHT + 24 }}
      >
        <MeridianNavProvider value={navigator}>
          <SurfaceDesignFrame
            surface={surface}
            label={label}
            breakpoint={breakpoint}
            prototype={filters.prototype}
            colorMode={filters.colorMode}
            index={safeVariantIndex}
          />
        </MeridianNavProvider>
      </div>

      <HighFidelityApprovalDialog
        open={highFidelityDialogOpen}
        onOpenChange={setHighFidelityDialogOpen}
        onConfirm={() => {
          filters.approveHighFidelity();
          filters.setPrototype("high");
        }}
        projectId={id}
      />
    </div>
  );
}
