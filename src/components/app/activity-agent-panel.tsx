"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUp,
  Bot,
  Check,
  CircleAlert,
  Minus,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useDemoSession } from "@/lib/demo-session-client";
import { requestGenerateVersion } from "@/components/app/context-sheets-version-store";
import { onOpenActivityAgent } from "@/components/app/activity-agent-store";
import {
  ScopePill,
  ALL_ARTIFACTS,
} from "@/components/app/surface-agent-panel";
import { getV2FoundationArtifacts } from "@/lib/project-v2";
import type { SourceArtifact } from "@/lib/data";

const AGENT_STATE_KEY = "tbnos:activity-agent-minimized";
const DOCK_WIDTH = "420px";
const ALL_SOURCES = "All documents";

type Prerequisite = { label: string; done: boolean };

type ChatMessage = { id: string; role: "user" | "agent"; text: string };

export function ActivityAgentPanel({
  projectId,
  activityLabel,
  prerequisites,
  sourceArtifacts,
  hideContext = false,
  introText,
  composerPlaceholder,
}: {
  projectId: string;
  activityLabel: string;
  prerequisites: Prerequisite[];
  sourceArtifacts: SourceArtifact[];
  /**
   * When true, hides the prerequisites section so the panel becomes a focused
   * "describe the change" composer. The artifacts and source documents
   * dropdowns are kept. Used by surfaces (e.g. Design tokens) that generate
   * from a prompt rather than source documents.
   */
  hideContext?: boolean;
  /** Optional helper copy explaining how to generate a new version. */
  introText?: string;
  /** Optional override for the composer placeholder text. */
  composerPlaceholder?: string;
}) {
  const session = useDemoSession();

  const artifactOptions = useMemo(
    () => getV2FoundationArtifacts(projectId).map((artifact) => artifact.label),
    [projectId]
  );

  const incomplete = prerequisites.filter((p) => !p.done);
  const prerequisitesMet = incomplete.length === 0;
  const hasSources = sourceArtifacts.length > 0;

  const [mounted, setMounted] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);
  const [docked, setDocked] = useState(false);

  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(sourceArtifacts.map((artifact) => [artifact.id, true]))
  );
  const [selectedArtifacts, setSelectedArtifacts] = useState<string[]>([]);

  const toggleArtifact = (value: string) => {
    if (value === ALL_ARTIFACTS) {
      const allSelected =
        artifactOptions.length > 0 &&
        artifactOptions.every((name) => selectedArtifacts.includes(name));
      setSelectedArtifacts(allSelected ? [] : [...artifactOptions]);
      return;
    }
    setSelectedArtifacts((current) =>
      current.includes(value)
        ? current.filter((name) => name !== value)
        : [...current, value]
    );
  };
  const [attachments, setAttachments] = useState<string[]>([
    "Updated pricing tiers.xlsx",
    "Q3 stakeholder feedback.pdf",
  ]);
  const [command, setCommand] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCount = sourceArtifacts.filter((a) => selected[a.id]).length;
  const canGenerate =
    session.canEdit && (!hasSources || selectedCount > 0);

  useEffect(() => setMounted(true), []);

  const setMinimized = (next: boolean) => {
    setIsMinimized(next);
    window.localStorage.setItem(AGENT_STATE_KEY, String(next));
  };

  // External "Generate" trigger: open the panel and focus the composer.
  useEffect(() => {
    return onOpenActivityAgent(() => {
      setIsMinimized(false);
      window.localStorage.setItem(AGENT_STATE_KEY, "false");
      window.setTimeout(() => {
        const el = document.getElementById("activity-agent-command");
        if (el instanceof HTMLTextAreaElement) el.focus();
      }, 60);
    });
  }, []);

  // The docked panel is `fixed` to the viewport, so it overlays the page
  // instead of shrinking it. Reserve space by padding the document body
  // (which shifts the whole layout left) while the panel is docked.
  useEffect(() => {
    const reserve = docked && !isMinimized;
    const bodyEl = document.body;
    bodyEl.style.transition = "padding-right 200ms ease";
    bodyEl.style.paddingRight = reserve ? DOCK_WIDTH : "";

    return () => {
      bodyEl.style.paddingRight = "";
    };
  }, [docked, isMinimized]);

  const toggleSource = (id: string) =>
    setSelected((current) => ({ ...current, [id]: !current[id] }));

  const setAllSources = (value: boolean) =>
    setSelected(Object.fromEntries(sourceArtifacts.map((a) => [a.id, value])));

  const selectedSourceNames = sourceArtifacts
    .filter((a) => selected[a.id])
    .map((a) => a.name);

  const toggleSourceOption = (value: string) => {
    if (value === ALL_SOURCES) {
      setAllSources(!(selectedCount === sourceArtifacts.length));
      return;
    }
    const artifact = sourceArtifacts.find((a) => a.name === value);
    if (artifact) toggleSource(artifact.id);
  };

  const onPickFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const names = Array.from(event.target.files ?? []).map((file) => file.name);
    if (names.length > 0) setAttachments((prev) => [...prev, ...names]);
    event.target.value = "";
  };

  const generate = () => {
    if (!canGenerate || isThinking) return;

    const instruction = command.trim();
    const sourceSummary = hasSources
      ? `${selectedCount} source ${selectedCount === 1 ? "document" : "documents"}`
      : "the activity context";
    const attachmentSummary =
      attachments.length > 0
        ? ` and ${attachments.length} new attachment${attachments.length === 1 ? "" : "s"}`
        : "";

    const userText = instruction
      ? `Generate a new version of ${activityLabel} from ${sourceSummary}${attachmentSummary}. ${instruction}`
      : `Generate a new version of ${activityLabel} from ${sourceSummary}${attachmentSummary}.`;

    const userId = `${Date.now()}`;
    setMessages((prev) => [...prev, { id: userId, role: "user", text: userText }]);
    setCommand("");
    setIsThinking(true);
    requestGenerateVersion();
    toast.success(
      hasSources
        ? `Generating a new version from ${sourceSummary}…`
        : "Generating a new version…"
    );

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${userId}_reply`,
          role: "agent",
          text: `Drafted a new version of ${activityLabel} using ${sourceSummary}${attachmentSummary}${
            instruction ? `, applying your instruction` : ""
          }. Review it in the document viewer.`,
        },
      ]);
      setIsThinking(false);
      setAttachments([]);
    }, 1100);
  };

  const sendInstruction = () => {
    // In this flow, sending the composer always drives a generation pass.
    generate();
  };

  if (!session.canEdit || !mounted) return null;

  const minimizedButton = (
    <aside className="pointer-events-none fixed bottom-4 right-4 z-30 hidden xl:block">
      <button
        type="button"
        onClick={() => setMinimized(false)}
        aria-label="Open TBN Agent"
        title="TBN Agent"
        className="pointer-events-auto flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-2xl transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Bot className="size-5" />
      </button>
    </aside>
  );

  const expandedPanel = (
    <aside
      style={docked ? { width: DOCK_WIDTH } : undefined}
      className={cn(
        "z-30",
        docked
          ? "pointer-events-none fixed inset-y-0 right-0 hidden border-l border-border bg-sidebar xl:block"
          : "pointer-events-none fixed bottom-4 right-4 hidden w-[380px] xl:block"
      )}
    >
      <Card
        className={cn(
          "pointer-events-auto gap-3 overflow-hidden border-border bg-card p-4 ring-border",
          docked
            ? "h-full rounded-none border-0 border-l ring-0"
            : "h-[78vh] rounded-xl border shadow-2xl"
        )}
      >
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
            <Bot className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[13px] font-medium leading-tight">TBN Agent</h2>
            <p className="truncate text-[11px] leading-tight text-muted-foreground">
              Generate a new version of {activityLabel}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setDocked((prev) => !prev)}
            aria-label={docked ? "Float panel" : "Dock to right"}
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
            onClick={() => setMinimized(true)}
            aria-label="Minimize TBN Agent"
            title="Minimize"
            className="text-muted-foreground"
          >
            <Minus className="size-4" />
          </Button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
          {/* Optional intro / how-to copy */}
          {introText ? (
            <div className="rounded-lg bg-background/35 px-2.5 py-2 text-[12.5px] leading-relaxed text-muted-foreground">
              {introText}
            </div>
          ) : null}

          {/* Prerequisites */}
          {!hideContext ? (
            <div className="rounded-lg bg-background/35 px-2.5 py-0">
              <div className="eyebrow mb-1.5">Prerequisites</div>
              {prerequisites.length === 0 ? (
                <p className="text-[12px] text-muted-foreground">
                  No prerequisites required.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {prerequisites.map((p) =>
                    p.done ? (
                      <li
                        key={p.label}
                        className="flex items-start gap-2 text-[12.5px]"
                      >
                        <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" />
                        <span>{p.label}</span>
                      </li>
                    ) : (
                      <TooltipProvider key={p.label} delay={300}>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <li className="flex cursor-default items-start gap-2 text-[12.5px] text-amber-700" />
                            }
                          >
                            <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
                            <span>{p.label}</span>
                          </TooltipTrigger>
                          <TooltipContent
                            side="left"
                            className="max-w-56 text-left"
                          >
                            Still incomplete. You can generate now, but completing
                            it helps the agent produce a stronger result.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )
                  )}
                </ul>
              )}
            </div>
          ) : null}

          {/* Agent context: available artifacts + source documents */}
          {artifactOptions.length > 0 || hasSources ? (
            <div className="grid grid-cols-1 gap-1.5 rounded-lg bg-background/25 text-[11.5px]">
              {artifactOptions.length > 0 ? (
                <ScopePill
                  term="Artifacts"
                  values={selectedArtifacts}
                  options={[ALL_ARTIFACTS, ...artifactOptions]}
                  onToggle={toggleArtifact}
                  selectAllValue={ALL_ARTIFACTS}
                  fitLabel
                />
              ) : null}
              {hasSources ? (
                <ScopePill
                  term="Documents"
                  values={selectedSourceNames}
                  options={[ALL_SOURCES, ...sourceArtifacts.map((a) => a.name)]}
                  onToggle={toggleSourceOption}
                  selectAllValue={ALL_SOURCES}
                  fitLabel
                />
              ) : null}
            </div>
          ) : null}

          {artifactOptions.length > 0 || hasSources ? (
            <div className="h-px shrink-0 bg-border" />
          ) : null}

          {/* Attached new material */}
          {attachments.length > 0 ? (
            <div className="rounded-lg bg-background/35">
              <ul className="grid grid-cols-2 gap-x-1 gap-y-4">
                {attachments.map((name, index) => (
                  <li
                    key={`${name}-${index}`}
                    className="flex w-[169px] min-w-0 items-center gap-2 rounded-md bg-muted px-2 py-1.5 text-[12px]"
                  >
                    <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />
                    <TooltipProvider delay={300}>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <span className="min-w-0 flex-1 truncate" />
                          }
                        >
                          {name}
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-xs break-all">
                          {name}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((_, i) => i !== index))
                      }
                      aria-label={`Remove ${name}`}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Conversation */}
          {messages.length > 0 || isThinking ? (
            <div className="space-y-2 rounded-lg bg-background/35 p-2.5">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-lg px-2.5 py-1.5 text-[12.5px] leading-snug",
                      message.role === "user"
                        ? "bg-foreground text-background"
                        : "bg-muted text-foreground"
                    )}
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
        </div>

        {/* Composer */}
        <div className="mt-auto shrink-0">
          <div className="flex flex-col rounded-lg border border-border bg-background/35 p-2">
            <Textarea
              id="activity-agent-command"
              rows={3}
              value={command}
              onChange={(event) => setCommand(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  sendInstruction();
                }
              }}
              placeholder={
                composerPlaceholder ??
                `Tell the agent what to change in the new ${activityLabel.toLowerCase()}. For example: tighten the executive summary, add a risks section, or reflect the latest stakeholder feedback.`
              }
              className="min-h-0 resize-none overflow-y-auto border-0 bg-transparent p-1 text-[12px]/[18px] font-normal text-foreground shadow-none focus-visible:ring-0"
            />
            <div className="flex items-center justify-between pt-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={onPickFiles}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="gap-1.5 bg-muted text-[12px]/[18px] font-normal text-foreground"
              >
                <Paperclip className="size-3.5" />
                Attach
              </Button>
              <Button
                size="sm"
                onClick={generate}
                disabled={!canGenerate || isThinking}
                className="gap-1.5"
              >
                {command.trim() ? <ArrowUp className="size-3.5" /> : <Sparkles className="size-3.5" />}
                {hasSources && selectedCount === 0
                  ? "Select a source"
                  : "Generate"}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </aside>
  );

  return createPortal(
    isMinimized ? minimizedButton : expandedPanel,
    document.body
  );
}
