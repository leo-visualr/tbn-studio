"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUp,
  Bot,
  Check,
  ChevronDown,
  Minus,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SURFACE_FILTERS,
  SURFACE_GROUPS,
  getV2FoundationArtifacts,
} from "@/lib/project-v2";

export const SURFACE_AGENT_DOCK_WIDTH = "420px";
const DOCK_WIDTH = SURFACE_AGENT_DOCK_WIDTH;
const SURFACE_AGENT_DOCK_STATE_KEY = "tbnos:surface-agent-docked";

const SCOPE_DESCRIPTIONS: Record<string, string> = {
  Groups: "Which surface groups the agent works on (e.g. Home page, Products).",
  Mode: "Fidelity of the output: low-fi exploration or high-fi production-grade.",
  Breakpoint: "Screen sizes the agent generates variants for.",
  State: "Production stage the generated surfaces should target.",
  Artifacts: "Generated project artifacts the agent should use as context.",
};

function splitScopeValue(value: string): string[] {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

const ALL_SURFACES = "All surfaces";
export const ALL_ARTIFACTS = "All artifacts";
const GROUP_NAMES = SURFACE_GROUPS.map((surfaceGroup) => surfaceGroup.name);

const SCOPE_OPTIONS: Record<string, readonly string[]> = {
  Groups: [ALL_SURFACES, ...GROUP_NAMES],
  Mode: ["Low-fi", "High-fi"],
  Breakpoint: SURFACE_FILTERS.breakpoints,
  State: SURFACE_FILTERS.productionStates,
};

function normalizeGroupValue(value: string): string[] {
  const entries = splitScopeValue(value);
  return entries.includes(ALL_SURFACES) ? [...GROUP_NAMES] : entries;
}

export function ScopePill({
  term,
  values,
  options,
  onToggle,
  selectAllValue,
  fitLabel = false,
  className = "",
}: {
  term: string;
  values: string[];
  options: readonly string[];
  onToggle: (value: string) => void;
  selectAllValue?: string;
  fitLabel?: boolean;
  className?: string;
}) {
  const realOptions = selectAllValue
    ? options.filter((option) => option !== selectAllValue)
    : options;
  const allSelected =
    realOptions.length > 0 && realOptions.every((option) => values.includes(option));

  const isOptionSelected = (option: string) =>
    option === selectAllValue ? allSelected : values.includes(option);

  const summary =
    selectAllValue && allSelected
      ? selectAllValue
      : values.length > 0
        ? values.join(", ")
        : "None";

  const description = SCOPE_DESCRIPTIONS[term];

  return (
    <div className={`flex items-center gap-2 rounded-md bg-muted px-2 py-1.5 ${className}`}>
      <span
        className={`${fitLabel ? "" : "w-16 "}shrink-0 text-[12px]/4 font-normal text-muted-foreground`}
      >
        {term}
      </span>
      <DropdownMenu>
        <TooltipProvider delay={1000}>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger className="flex w-full min-w-0 flex-1 items-center justify-between gap-1 rounded text-left text-[12px] font-medium text-[#40412F] outline-none transition-colors hover:text-[#40412F] focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="truncate">{summary}</span>
                  <ChevronDown className="size-3 shrink-0 opacity-60" />
                </DropdownMenuTrigger>
              }
            />
            {description ? (
              <TooltipContent side="top" className="max-w-56 text-left">
                {description}
              </TooltipContent>
            ) : null}
          </Tooltip>
        </TooltipProvider>
        <DropdownMenuContent align="start" className="min-w-40">
          {options.map((option) => (
            <DropdownMenuItem
              key={option}
              closeOnClick={false}
              onClick={() => onToggle(option)}
              className="justify-between gap-2"
            >
              <span className="truncate">{option}</span>
              {isOptionSelected(option) ? (
                <Check className="size-4 shrink-0 opacity-70" />
              ) : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function SurfaceAgentPanel({
  isMinimized,
  onToggle,
  projectId,
  group,
  mode,
  breakpoint,
  state,
  commandPlaceholder,
  isFullscreen = false,
}: {
  isMinimized: boolean;
  onToggle: () => void;
  projectId: string;
  group: string;
  mode: string;
  breakpoint: string;
  state: string;
  commandPlaceholder: string;
  isFullscreen?: boolean;
  placement?: "canvas" | "floating";
}) {
  const artifactOptions = useMemo(
    () => getV2FoundationArtifacts(projectId).map((artifact) => artifact.label),
    [projectId]
  );

  const [mounted, setMounted] = useState(false);
  const [fullscreenEl, setFullscreenEl] = useState<Element | null>(null);
  const [docked, setDocked] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(SURFACE_AGENT_DOCK_STATE_KEY) === "true";
  });

  const toggleDocked = () =>
    setDocked((prev) => {
      const next = !prev;
      window.localStorage.setItem(SURFACE_AGENT_DOCK_STATE_KEY, String(next));
      return next;
    });
  const [scope, setScope] = useState(() => ({
    group: normalizeGroupValue(group),
    mode: splitScopeValue(mode),
    breakpoint: splitScopeValue(breakpoint),
    state: splitScopeValue(state),
    artifacts: [] as string[],
  }));
  const [command, setCommand] = useState("");
  const [messages, setMessages] = useState<
    { id: string; role: "user" | "agent"; text: string }[]
  >([]);
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // During native fullscreen, only the fullscreen element's subtree is
  // rendered, so portal the panel into it instead of document.body. Otherwise
  // the panel (and its toggle button) is invisible in fullscreen.
  useEffect(() => {
    const updateFullscreenEl = () => setFullscreenEl(document.fullscreenElement);
    updateFullscreenEl();
    document.addEventListener("fullscreenchange", updateFullscreenEl);
    return () =>
      document.removeEventListener("fullscreenchange", updateFullscreenEl);
  }, []);

  useEffect(() => {
    setScope((prev) => ({
      group: normalizeGroupValue(group),
      mode: splitScopeValue(mode),
      breakpoint: splitScopeValue(breakpoint),
      state: splitScopeValue(state),
      artifacts: prev.artifacts,
    }));
  }, [group, mode, breakpoint, state]);

  useEffect(() => {
    const reserve = docked && !isMinimized;

    // Outside fullscreen the docked panel is fixed to the viewport, so we
    // reserve space by padding the document body (shifts the whole layout). In
    // native fullscreen only the fullscreen element is painted and it is a
    // `fixed inset-0` overlay that body padding can't move, so we instead inset
    // the fullscreen element's right edge to make room for the docked panel.
    const bodyEl = document.body;
    bodyEl.style.transition = "padding-right 200ms ease";

    if (fullscreenEl instanceof HTMLElement) {
      bodyEl.style.paddingRight = "";
      fullscreenEl.style.transition = "padding-right 200ms ease";
      // Reserve exactly the panel width so the canvas sits flush against the
      // docked panel's left border.
      fullscreenEl.style.paddingRight = reserve ? DOCK_WIDTH : "";
    } else {
      // Reserve exactly the panel width so the canvas sits flush against the
      // docked panel's left border.
      bodyEl.style.paddingRight = reserve ? DOCK_WIDTH : "";
    }

    return () => {
      bodyEl.style.paddingRight = "";
      if (fullscreenEl instanceof HTMLElement) {
        fullscreenEl.style.paddingRight = "";
      }
    };
  }, [docked, isMinimized, fullscreenEl]);

  const toggleScopeValue = (key: keyof typeof scope, value: string) =>
    setScope((prev) => {
      const current = prev[key];

      if (key === "group" && value === ALL_SURFACES) {
        const allSelected = GROUP_NAMES.every((name) => current.includes(name));
        return { ...prev, group: allSelected ? [] : [...GROUP_NAMES] };
      }

      if (key === "artifacts" && value === ALL_ARTIFACTS) {
        const allSelected =
          artifactOptions.length > 0 &&
          artifactOptions.every((name) => current.includes(name));
        return { ...prev, artifacts: allSelected ? [] : [...artifactOptions] };
      }

      const next = current.includes(value)
        ? current.filter((entry) => entry !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });

  const sendCommand = () => {
    const trimmed = command.trim();
    if (!trimmed || isThinking) return;

    const userId = `m_${Date.now()}`;
    setMessages((prev) => [...prev, { id: userId, role: "user", text: trimmed }]);
    setCommand("");
    setIsThinking(true);

    const scopeSummary =
      scope.group.length === GROUP_NAMES.length
        ? ALL_SURFACES.toLowerCase()
        : scope.group.length > 0
          ? scope.group.join(", ")
          : "the selected surfaces";

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${userId}_reply`,
          role: "agent",
          text: `Updated ${scopeSummary} based on "${trimmed}". Generated 2 new variants and applied the change. Review them on the canvas.`,
        },
      ]);
      setIsThinking(false);
    }, 1100);
  };

  const panel = isMinimized ? (
    <aside
      className={`pointer-events-none fixed bottom-4 right-4 hidden xl:block ${
        isFullscreen ? "z-[60]" : "z-30"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-label="Expand Surface Agent"
        title="Surface Agent"
        className="pointer-events-auto flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-2xl transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Bot className="size-5" />
      </button>
    </aside>
  ) : (
    <aside
      style={docked ? { width: DOCK_WIDTH } : undefined}
      className={`${isFullscreen ? "z-[60]" : "z-30"} ${
        docked
          ? "pointer-events-none fixed inset-y-0 right-0 hidden border-l border-border bg-sidebar xl:block"
          : "pointer-events-none fixed bottom-4 right-4 hidden w-[360px] xl:block"
      }`}
    >
      <Card
        className={`pointer-events-auto gap-3 overflow-hidden border-border bg-card p-4 backdrop-blur-xl backdrop-saturate-150 ring-border ${
          docked
            ? "h-full rounded-none border-0 border-l ring-0"
            : "h-[70vh] rounded-xl border shadow-2xl"
        }`}
      >
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
            <Bot className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[13px] font-medium leading-tight">TBN Agent</h2>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleDocked}
            aria-label={docked ? "Float Surface Agent" : "Dock Surface Agent to the right"}
            title={docked ? "Float panel" : "Dock to right"}
            className="text-muted-foreground"
          >
            {docked ? (
              <PanelRightClose className="size-4" />
            ) : (
              <PanelRightOpen className="size-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggle}
            aria-label="Minimize Surface Agent"
            title="Minimize"
            className="text-muted-foreground"
          >
            <Minus className="size-4" />
          </Button>
        </div>

        <>
            <div className="rounded-lg bg-background/25">
              <div className="grid grid-cols-1 gap-1.5 text-[11.5px]">
                {([
                  ["Groups", "group"],
                ] as const).map(([term, key]) => (
                  <ScopePill
                    key={term}
                    term={term}
                    values={scope[key]}
                    options={SCOPE_OPTIONS[term]}
                    onToggle={(value) => toggleScopeValue(key, value)}
                    selectAllValue={key === "group" ? ALL_SURFACES : undefined}
                  />
                ))}
                <ScopePill
                  term="Artifacts"
                  values={scope.artifacts}
                  options={[ALL_ARTIFACTS, ...artifactOptions]}
                  onToggle={(value) => toggleScopeValue("artifacts", value)}
                  selectAllValue={ALL_ARTIFACTS}
                />
              </div>
            </div>

            <div className="h-px shrink-0 bg-border" />

            <div className="flex min-h-0 flex-1 flex-col gap-2">
              {messages.length > 0 || isThinking ? (
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto rounded-lg bg-background/35 p-2.5">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={
                        message.role === "user" ? "flex justify-end" : "flex justify-start"
                      }
                    >
                      <div
                        className={`max-w-[85%] rounded-lg px-2.5 py-1.5 text-[12.5px] leading-snug ${
                          message.role === "user"
                            ? "bg-foreground text-background"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {message.text}
                      </div>
                    </div>
                  ))}
                  {isThinking ? (
                    <div className="flex justify-start">
                      <div className="rounded-lg bg-muted px-2.5 py-1.5 text-[12.5px] text-muted-foreground">
                        Working on it…
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-auto flex h-40 shrink-0 flex-col rounded-lg border border-border bg-background/35 p-2">
                <Textarea
                  id="surface-agent-command"
                  rows={4}
                  value={command}
                  onChange={(event) => setCommand(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault();
                      sendCommand();
                    }
                  }}
                  placeholder={commandPlaceholder}
                  className="min-h-0 flex-1 resize-none overflow-y-auto border-0 bg-transparent p-1 text-[12px]/[18px] font-normal text-foreground shadow-none focus-visible:ring-0"
                />
                <div className="flex items-center justify-between pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="bg-muted text-[12px]/[18px] font-normal text-foreground"
                  >
                    Attachment
                  </Button>
                  <Button
                    size="icon-sm"
                    onClick={sendCommand}
                    disabled={!command.trim() || isThinking}
                    aria-label="Send"
                    title="Send"
                  >
                    <ArrowUp />
                  </Button>
                </div>
              </div>
            </div>
          </>
      </Card>
    </aside>
  );

  if (!mounted) {
    return null;
  }

  return createPortal(panel, fullscreenEl ?? document.body);
}
