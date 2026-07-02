"use client";

import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Minus,
  Plus,
  Maximize2,
  Minimize2,
  Expand,
  Shrink,
  Trash2,
  Bot,
  User,
  KanbanSquare,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDemoSession } from "@/lib/demo-session-client";
import { EditOnly } from "@/components/app/edit-gate";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LLM_PROVIDERS,
  getLlmModelLabel,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type EstimateRow = { id: string; label: string; hours: number };
type Estimate = EstimateRow[];

// Token-usage estimate for agent-delivered stories.
type TokenEstimate = {
  modelId: string;
  inputTokens: number;
  outputTokens: number;
};

type UseCase = { id: string; text: string };
type Blocker = { id: string; text: string };

type StoryTag = "MVP" | "Release 1" | "Backlog" | "Out of scope";

type StoryOwner = "human" | "agent";

type Story = {
  id: string;
  title: string;
  description: string;
  assignee: string;
  tag: StoryTag;
  owner: StoryOwner;
  estimate: Estimate;
  tokenEstimate: TokenEstimate;
  useCases: UseCase[];
  blockers: Blocker[];
};

// Only providers/models an admin left enabled can power agent stories.
const ENABLED_LLM_PROVIDERS = LLM_PROVIDERS.filter((provider) => provider.enabled);

// Rough indicative blended price per 1M tokens (USD), for the prototype estimate only.
const TOKEN_PRICE_PER_M: Record<string, { input: number; output: number }> = {
  "claude-opus-4": { input: 15, output: 75 },
  "claude-sonnet-4": { input: 3, output: 15 },
  "claude-haiku-3-5": { input: 0.8, output: 4 },
  "gpt-4o": { input: 2.5, output: 10 },
  "gpt-4-1": { input: 2, output: 8 },
  o3: { input: 10, output: 40 },
  "gemini-2-5-pro": { input: 1.25, output: 10 },
  "gemini-2-5-flash": { input: 0.3, output: 2.5 },
  "deepseek-v3": { input: 0.27, output: 1.1 },
  "deepseek-r1": { input: 0.55, output: 2.19 },
  "grok-4": { input: 5, output: 15 },
  "grok-3-mini": { input: 0.3, output: 0.5 },
};

function tokenEstimateCost(estimate: TokenEstimate) {
  const price = TOKEN_PRICE_PER_M[estimate.modelId];
  if (!price) return null;
  return (
    (estimate.inputTokens / 1_000_000) * price.input +
    (estimate.outputTokens / 1_000_000) * price.output
  );
}

function formatTokens(tokens: number) {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(0)}k`;
  return `${tokens}`;
}

function formatCost(cost: number) {
  if (cost < 1) return `$${cost.toFixed(2)}`;
  return `$${cost.toFixed(2)}`;
}

type Epic = {
  id: string;
  title: string;
  objective: string;
  tag: StoryTag;
  stories: Story[];
};

type DragPayload =
  | { type: "epic"; epicId: string }
  | { type: "story"; storyId: string }
  | { type: "useCase"; useCaseId: string; fromStoryId: string };

type Editing =
  | { kind: "epic"; epicId: string }
  | { kind: "story"; storyId: string }
  | { kind: "useCase"; storyId: string; useCaseId: string }
  | { kind: "blocker"; storyId: string; blockerId: string }
  | { kind: "estimate"; storyId: string };

const STORY_TAGS: StoryTag[] = ["MVP", "Release 1", "Backlog", "Out of scope"];

const STORY_OWNERS: StoryOwner[] = ["human", "agent"];

const OWNER_META: Record<
  StoryOwner,
  { label: string; icon: typeof User; description: string }
> = {
  human: { label: "Human", icon: User, description: "Delivered by a person" },
  agent: { label: "Agent", icon: Bot, description: "Delivered by an AI agent" },
};

// ── Card taxonomy tints (subtle, semantic, FigJam-inspired) ──────────────
const CARD_TINTS = {
  epic: "bg-emerald-500/10 ring-emerald-500/25 dark:bg-emerald-500/15",
  story: "bg-blue-500/[0.07] ring-blue-500/20 dark:bg-blue-500/10",
  useCase: "bg-amber-500/10 ring-amber-500/25 dark:bg-amber-500/15",
  blocker: "bg-pink-500/10 ring-pink-500/30 dark:bg-pink-500/15",
  estimate: "bg-card ring-foreground/10",
} as const;

const STORY_TAG_STYLE: Record<StoryTag, string> = {
  MVP: "bg-foreground text-background",
  "Release 1": "bg-blue-500/15 text-blue-700 ring-1 ring-blue-500/30 dark:text-blue-300",
  Backlog: "bg-muted text-muted-foreground ring-1 ring-foreground/10",
  "Out of scope":
    "bg-transparent text-muted-foreground ring-1 ring-foreground/15 line-through decoration-foreground/30",
};

const LEGEND = [
  { tint: CARD_TINTS.epic, label: "Epic", hint: "Groups related stories / an objective" },
  { tint: CARD_TINTS.story, label: "Story", hint: "A feature or function we deliver (INVEST)" },
  { tint: CARD_TINTS.useCase, label: "Use case", hint: "Proves a story is complete" },
  { tint: CARD_TINTS.blocker, label: "Blocker", hint: "An unknown or risk to resolve" },
  { tint: CARD_TINTS.estimate, label: "Estimate", hint: "Level of effort per role (hours)" },
];

let seq = 0;
const uid = (prefix: string) => `${prefix}-${seq++}`;
const uc = (text: string): UseCase => ({ id: uid("uc"), text });
const blk = (text: string): Blocker => ({ id: uid("blk"), text });
const est = (label: string, hours: number): EstimateRow => ({
  id: uid("est"),
  label,
  hours,
});

// ── Northwind trade storefront roadmap (FigJam kanban format) ────────────
const INITIAL_EPICS: Epic[] = [
  {
    id: uid("epic"),
    title: "Trade account & access",
    objective: "Trusted, account-aware entry",
    tag: "MVP",
    stories: [
      {
        id: uid("story"),
        title: "Single sign-on for trade accounts",
        description:
          "Buyers sign in with existing Northwind trade-account credentials; pricing and history load against their account.",
        assignee: "Daniel R.",
        tag: "MVP",
        owner: "human",
        estimate: [est("UI", 4), est("FE", 12), est("BE", 10)],
        tokenEstimate: { modelId: "claude-sonnet-4", inputTokens: 180_000, outputTokens: 60_000 },
        useCases: [
          uc("Existing account number maps to an online profile"),
          uc("Multiple buyers can belong to one account"),
          uc("Session resolves the account's pricing tier on login"),
        ],
        blockers: [blk("Who owns the identity source — Pronto or a new directory?")],
      },
      {
        id: uid("story"),
        title: "Account dashboard",
        description: "Account home with quick reorder, recent orders, saved carts and the branch picker.",
        assignee: "Vanessa P.",
        tag: "MVP",
        owner: "agent",
        estimate: [est("UI", 10), est("FE", 8), est("BE", 4)],
        tokenEstimate: { modelId: "claude-sonnet-4", inputTokens: 220_000, outputTokens: 90_000 },
        useCases: [
          uc("Surfaces the buyer's most-ordered SKUs"),
          uc("Branch picker sets default fulfilment branch"),
          uc("Empty state for first-time buyers"),
        ],
        blockers: [],
      },
    ],
  },
  {
    id: uid("epic"),
    title: "Catalogue & pricing",
    objective: "Find products at the right price",
    tag: "MVP",
    stories: [
      {
        id: uid("story"),
        title: "Live catalogue with trade pricing",
        description: "Full 28k-SKU catalogue with account-based pricing surfaced at catalogue, product and cart.",
        assignee: "Vanessa P.",
        tag: "MVP",
        owner: "agent",
        estimate: [est("UI", 12), est("FE", 16), est("BE", 14), est("Copy", 6)],
        tokenEstimate: { modelId: "gpt-4o", inputTokens: 480_000, outputTokens: 160_000 },
        useCases: [
          uc("Department → category → product hierarchy from Pronto"),
          uc("Account price shown inline, never list price"),
          uc("Filter by brand, branch availability and pack size"),
          uc("‘Previously ordered’ filter for fast rebuy"),
        ],
        blockers: [blk("Should unauthenticated users see the catalogue without pricing?")],
      },
      {
        id: uid("story"),
        title: "Branch stock visibility",
        description: "Real-time, branch-level stock and pickup availability from the Pronto ERP on product pages.",
        assignee: "Daniel R.",
        tag: "Release 1",
        owner: "human",
        estimate: [est("UI", 6), est("FE", 18), est("BE", 20)],
        tokenEstimate: { modelId: "claude-sonnet-4", inputTokens: 300_000, outputTokens: 120_000 },
        useCases: [
          uc("Stock badge per branch on product detail"),
          uc("Pickup-availability shown at cart"),
          uc("Substitute suggestion when a SKU is out of stock"),
        ],
        blockers: [blk("Real-time feed from Pronto vs. nightly sync latency")],
      },
    ],
  },
  {
    id: uid("epic"),
    title: "Ordering & reorder",
    objective: "Effortless repeat ordering",
    tag: "Release 1",
    stories: [
      {
        id: uid("story"),
        title: "One-click reorder",
        description: "Saved carts and one-click reorder for the 200 highest-volume accounts first.",
        assignee: "Vanessa P.",
        tag: "MVP",
        owner: "agent",
        estimate: [est("UI", 8), est("FE", 10), est("BE", 6)],
        tokenEstimate: { modelId: "gemini-2-5-pro", inputTokens: 260_000, outputTokens: 100_000 },
        useCases: [
          uc("Reorder a full past order in one action"),
          uc("Save and name recurring carts"),
          uc("Schedule a weekly recurring order"),
        ],
        blockers: [],
      },
      {
        id: uid("story"),
        title: "Approvals for large orders",
        description: "Multi-buyer approval flow so larger organisations can review carts before they become orders.",
        assignee: "Daniel R.",
        tag: "Release 1",
        owner: "human",
        estimate: [est("UI", 6), est("FE", 12), est("BE", 12)],
        tokenEstimate: { modelId: "claude-sonnet-4", inputTokens: 240_000, outputTokens: 90_000 },
        useCases: [
          uc("Carts above a threshold route to an approver"),
          uc("Approver queue with approve/return"),
          uc("Order status visible to the buyer throughout"),
        ],
        blockers: [blk("Are approval thresholds per-account configurable in v1?")],
      },
    ],
  },
  {
    id: uid("epic"),
    title: "Handoff & rollout",
    objective: "Migrate without losing trust",
    tag: "Backlog",
    stories: [
      {
        id: uid("story"),
        title: "Pilot branch rollout",
        description: "Launch with one pilot branch and the top 200 accounts before a wider release.",
        assignee: "Tom Sawyer",
        tag: "Backlog",
        owner: "human",
        estimate: [est("UI", 0), est("FE", 6), est("BE", 6)],
        tokenEstimate: { modelId: "claude-sonnet-4", inputTokens: 120_000, outputTokens: 40_000 },
        useCases: [
          uc("Feature-flag the storefront to pilot accounts"),
          uc("Two weeks live with no critical defects"),
          uc("Feedback loop with account managers"),
        ],
        blockers: [],
      },
      {
        id: uid("story"),
        title: "Retire the legacy portal",
        description: "Migrate remaining accounts and decommission the old ordering portal once adoption is proven.",
        assignee: "Tom Sawyer",
        tag: "Out of scope",
        owner: "agent",
        estimate: [est("UI", 2), est("FE", 8), est("BE", 10)],
        tokenEstimate: { modelId: "claude-haiku-3-5", inputTokens: 160_000, outputTokens: 50_000 },
        useCases: [
          uc("Account migration checklist"),
          uc("Redirects from legacy portal URLs"),
          uc("Decommission sign-off with operations"),
        ],
        blockers: [blk("Cutover window that avoids peak trade ordering")],
      },
    ],
  },
];

function estimateHours(estimate: Estimate) {
  return estimate.reduce((sum, row) => sum + row.hours, 0);
}

function epicHours(epic: Epic) {
  return epic.stories
    .filter((story) => story.owner === "human")
    .reduce((sum, story) => sum + estimateHours(story.estimate), 0);
}

// Aggregate agent token usage + cost across an epic's agent-delivered stories.
function epicTokenTotals(epic: Epic) {
  return epic.stories
    .filter((story) => story.owner === "agent")
    .reduce(
      (totals, story) => {
        const { inputTokens, outputTokens } = story.tokenEstimate;
        const cost = tokenEstimateCost(story.tokenEstimate);
        return {
          tokens: totals.tokens + inputTokens + outputTokens,
          cost: totals.cost + (cost ?? 0),
          count: totals.count + 1,
        };
      },
      { tokens: 0, cost: 0, count: 0 }
    );
}

function EstimateCard({
  story,
  onClick,
}: {
  story: Story;
  onClick?: () => void;
}) {
  const wrapperClass = cn(
    "flex flex-col gap-1 rounded-lg px-2.5 py-1.5 text-[11px] ring-1",
    onClick && "cursor-pointer transition-colors hover:ring-foreground/25",
    CARD_TINTS.estimate
  );

  // Agent-delivered stories estimate AI model token usage, not human hours.
  if (story.owner === "agent") {
    const token = story.tokenEstimate;
    const totalTokens = token.inputTokens + token.outputTokens;
    const cost = tokenEstimateCost(token);
    const modelLabel = getLlmModelLabel(token.modelId) ?? "Model not set";

    return (
      <div onClick={onClick} className={wrapperClass}>
        {/* Line 1: icon + LLM name */}
        <div className="flex items-center gap-1.5">
          <Bot className="size-3 shrink-0 text-muted-foreground" />
          <span className="truncate font-medium text-muted-foreground">{modelLabel}</span>
        </div>
        {/* Line 2: in/out + tokens/cost */}
        <div className="flex items-center gap-x-3">
          <span className="flex items-center gap-1">
            <span className="font-medium text-muted-foreground">In:</span>
            <span className="tabular-nums">{formatTokens(token.inputTokens)}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="font-medium text-muted-foreground">Out:</span>
            <span className="tabular-nums">{formatTokens(token.outputTokens)}</span>
          </span>
          <span className="ml-auto text-[10.5px] text-muted-foreground">
            {formatTokens(totalTokens)} tok{cost !== null ? ` · ~${formatCost(cost)}` : ""}
          </span>
        </div>
      </div>
    );
  }

  const estimate = story.estimate;
  const total = estimateHours(estimate);

  return (
    <div onClick={onClick} className={wrapperClass}>
      {/* Line 1: icon + skills */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
        <User className="size-3 shrink-0 text-muted-foreground" />
        {estimate.length === 0 ? (
          <span className="text-[10.5px] italic text-muted-foreground">No estimate</span>
        ) : (
          estimate.map((row) => (
            <span key={row.id} className="flex items-center gap-1">
              <span className="font-medium text-muted-foreground">{row.label}:</span>
              <span className="tabular-nums">{row.hours}h</span>
            </span>
          ))
        )}
      </div>
      {/* Line 2: sum */}
      <div className="flex items-center">
        <span className="ml-auto text-[10.5px] text-muted-foreground">{total}h total</span>
      </div>
    </div>
  );
}

export function RoadmapBoard() {
  const session = useDemoSession();
  const [epics, setEpics] = useState<Epic[]>(INITIAL_EPICS);
  const [dragging, setDragging] = useState<DragPayload | null>(null);
  const [dropTargetStory, setDropTargetStory] = useState<string | null>(null);
  const [dropTargetEpic, setDropTargetEpic] = useState<string | null>(null);
  // Epic id we'd insert the dragged epic before (or "end" to append).
  const [epicReorderTarget, setEpicReorderTarget] = useState<string | null>(null);
  // Story id we'd insert the dragged story before.
  const [storyReorderTarget, setStoryReorderTarget] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [zoom, setZoom] = useState(1);
  // Free-text zoom entry, committed on blur/Enter so typing doesn't fight the
  // live zoom value mid-edit.
  const [zoomInput, setZoomInput] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const totalHours = epics.reduce((sum, epic) => sum + epicHours(epic), 0);
  const totalTokens = epics.reduce(
    (totals, epic) => {
      const epicTotals = epicTokenTotals(epic);
      return {
        tokens: totals.tokens + epicTotals.tokens,
        cost: totals.cost + epicTotals.cost,
        count: totals.count + epicTotals.count,
      };
    },
    { tokens: 0, cost: 0, count: 0 }
  );

  const fitIntoView = () => {
    const canvas = canvasRef.current;
    const content = contentRef.current;
    if (!canvas || !content) {
      setZoom(1);
      return;
    }
    const styles = window.getComputedStyle(canvas);
    const paddingX =
      parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
    const paddingY =
      parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    const availableWidth = canvas.clientWidth - paddingX;
    const availableHeight = canvas.clientHeight - paddingY;
    // scrollWidth/Height reflect the unscaled layout box (CSS transforms don't affect it).
    const contentWidth = content.scrollWidth;
    const contentHeight = content.scrollHeight;
    if (contentWidth <= 0 || contentHeight <= 0) {
      setZoom(1);
      return;
    }
    const widthScale = availableWidth / contentWidth;
    const heightScale = availableHeight > 0 ? availableHeight / contentHeight : widthScale;
    const nextZoom = Math.min(1, widthScale, heightScale);
    setZoom(Math.max(0.3, Number(nextZoom.toFixed(3))));
    window.requestAnimationFrame(() => {
      canvas.scrollLeft = 0;
      canvas.scrollTop = 0;
    });
  };

  // Click-and-drag panning of the canvas. Only starts when the pointer goes
  // down on empty canvas background, so it never hijacks card clicks, buttons,
  // inputs, or the existing HTML5 drag-and-drop on epics/stories.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let panning = false;
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;
    let pointerId: number | null = null;

    const isInteractive = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest(
        'button, a, input, textarea, select, [role="button"], [draggable="true"], [contenteditable="true"]'
      ) !== null;

    const onPointerDown = (event: PointerEvent) => {
      // Primary button only; ignore drags that begin on interactive content.
      if (event.button !== 0 || isInteractive(event.target)) return;
      panning = true;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startScrollLeft = canvas.scrollLeft;
      startScrollTop = canvas.scrollTop;
      canvas.setPointerCapture(event.pointerId);
      setIsPanning(true);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!panning) return;
      canvas.scrollLeft = startScrollLeft - (event.clientX - startX);
      canvas.scrollTop = startScrollTop - (event.clientY - startY);
    };

    const endPan = () => {
      if (!panning) return;
      panning = false;
      if (pointerId !== null && canvas.hasPointerCapture(pointerId)) {
        canvas.releasePointerCapture(pointerId);
      }
      pointerId = null;
      setIsPanning(false);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endPan);
    canvas.addEventListener("pointercancel", endPan);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endPan);
      canvas.removeEventListener("pointercancel", endPan);
    };
  }, []);

  const clampZoom = (value: number) =>
    Math.min(1.45, Math.max(0.65, value));

  const commitZoomInput = () => {
    if (zoomInput === null) return;
    const parsed = Number(zoomInput);
    if (!Number.isNaN(parsed) && zoomInput.trim() !== "") {
      setZoom(clampZoom(parsed / 100));
    }
    setZoomInput(null);
  };

  const toggleFullscreen = () => {
    const frame = document.getElementById("roadmap-canvas-frame");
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
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => fitIntoView())
      );
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const setData = (event: DragEvent, payload: DragPayload) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", payload.type);
    setDragging(payload);
  };

  const clearDrag = () => {
    setDragging(null);
    setDropTargetStory(null);
    setDropTargetEpic(null);
    setEpicReorderTarget(null);
    setStoryReorderTarget(null);
  };

  // Reorder an epic (with all its nested stories) before `beforeEpicId`, or to the end.
  const reorderEpic = (epicId: string, beforeEpicId: string | "end") => {
    setEpics((current) => {
      const fromIndex = current.findIndex((epic) => epic.id === epicId);
      if (fromIndex === -1) return current;
      const moved = current[fromIndex];
      const without = current.filter((epic) => epic.id !== epicId);
      if (beforeEpicId === "end") return [...without, moved];
      const targetIndex = without.findIndex((epic) => epic.id === beforeEpicId);
      if (targetIndex === -1) return [...without, moved];
      return [
        ...without.slice(0, targetIndex),
        moved,
        ...without.slice(targetIndex),
      ];
    });
  };

  // Move an entire story (with estimate, use cases, blockers) to another epic.
  const moveStoryToEpic = (storyId: string, targetEpicId: string) => {
    setEpics((current) => {
      let moved: Story | undefined;
      const stripped = current.map((epic) => ({
        ...epic,
        stories: epic.stories.filter((story) => {
          if (story.id === storyId) {
            moved = story;
            return false;
          }
          return true;
        }),
      }));
      if (!moved) return current;
      return stripped.map((epic) =>
        epic.id === targetEpicId ? { ...epic, stories: [...epic.stories, moved!] } : epic
      );
    });
  };

  // Reorder a story so it sits immediately before `targetStoryId` (same or another epic).
  const moveStoryBefore = (storyId: string, targetStoryId: string) => {
    if (storyId === targetStoryId) return;
    setEpics((current) => {
      let moved: Story | undefined;
      const stripped = current.map((epic) => ({
        ...epic,
        stories: epic.stories.filter((story) => {
          if (story.id === storyId) {
            moved = story;
            return false;
          }
          return true;
        }),
      }));
      if (!moved) return current;
      return stripped.map((epic) => {
        const index = epic.stories.findIndex((story) => story.id === targetStoryId);
        if (index === -1) return epic;
        return {
          ...epic,
          stories: [
            ...epic.stories.slice(0, index),
            moved!,
            ...epic.stories.slice(index),
          ],
        };
      });
    });
  };

  // ── Edit helpers ───────────────────────────────────────────────────────
  const updateEpic = (epicId: string, patch: Partial<Omit<Epic, "id" | "stories">>) => {
    setEpics((current) =>
      current.map((epic) => (epic.id === epicId ? { ...epic, ...patch } : epic))
    );
  };

  const deleteEpic = (epicId: string) => {
    setEpics((current) => current.filter((epic) => epic.id !== epicId));
  };

  const updateStory = (storyId: string, patch: Partial<Omit<Story, "id">>) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId ? { ...story, ...patch } : story
        ),
      }))
    );
  };

  const deleteStory = (storyId: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.filter((story) => story.id !== storyId),
      }))
    );
  };

  const updateUseCase = (storyId: string, useCaseId: string, text: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId
            ? {
                ...story,
                useCases: story.useCases.map((uc) =>
                  uc.id === useCaseId ? { ...uc, text } : uc
                ),
              }
            : story
        ),
      }))
    );
  };

  const deleteUseCase = (storyId: string, useCaseId: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId
            ? { ...story, useCases: story.useCases.filter((uc) => uc.id !== useCaseId) }
            : story
        ),
      }))
    );
  };

  const addUseCase = (storyId: string, text: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId
            ? { ...story, useCases: [...story.useCases, uc(text)] }
            : story
        ),
      }))
    );
  };

  const updateBlocker = (storyId: string, blockerId: string, text: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId
            ? {
                ...story,
                blockers: story.blockers.map((b) =>
                  b.id === blockerId ? { ...b, text } : b
                ),
              }
            : story
        ),
      }))
    );
  };

  const deleteBlocker = (storyId: string, blockerId: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId
            ? { ...story, blockers: story.blockers.filter((b) => b.id !== blockerId) }
            : story
        ),
      }))
    );
  };

  const addBlocker = (storyId: string, text: string) => {
    setEpics((current) =>
      current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === storyId
            ? { ...story, blockers: [...story.blockers, blk(text)] }
            : story
        ),
      }))
    );
  };

  // Move a use case (yellow card) onto a target story (possibly in another column).
  const moveUseCaseToStory = (useCaseId: string, fromStoryId: string, targetStoryId: string) => {
    if (fromStoryId === targetStoryId) return;
    setEpics((current) => {
      let moved: UseCase | undefined;
      const stripped = current.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === fromStoryId
            ? {
                ...story,
                useCases: story.useCases.filter((item) => {
                  if (item.id === useCaseId) {
                    moved = item;
                    return false;
                  }
                  return true;
                }),
              }
            : story
        ),
      }));
      if (!moved) return current;
      return stripped.map((epic) => ({
        ...epic,
        stories: epic.stories.map((story) =>
          story.id === targetStoryId
            ? { ...story, useCases: [...story.useCases, moved!] }
            : story
        ),
      }));
    });
  };

  const onStoryDrop = (event: DragEvent, targetStoryId: string) => {
    event.preventDefault();
    event.stopPropagation();
    if (dragging?.type === "useCase") {
      moveUseCaseToStory(dragging.useCaseId, dragging.fromStoryId, targetStoryId);
    } else if (dragging?.type === "story") {
      moveStoryBefore(dragging.storyId, targetStoryId);
    }
    clearDrag();
  };

  const onEpicDrop = (event: DragEvent, targetEpicId: string) => {
    event.preventDefault();
    if (dragging?.type === "story") {
      moveStoryToEpic(dragging.storyId, targetEpicId);
    } else if (dragging?.type === "epic" && dragging.epicId !== targetEpicId) {
      reorderEpic(dragging.epicId, targetEpicId);
    }
    clearDrag();
  };

  const onEpicListEndDrop = (event: DragEvent) => {
    event.preventDefault();
    if (dragging?.type === "epic") {
      reorderEpic(dragging.epicId, "end");
    }
    clearDrag();
  };

  return (
    <Card className="gap-0 overflow-hidden p-0 ring-[#E2E2E5]">
      {/* Toolbar / legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-b-[#E2E2E5] bg-[#F9F9FA] px-4 py-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <KanbanSquare className="size-4" />
        </span>
        <div className="mr-2 min-w-0">
          <div className="truncate text-[13px] font-medium">Strategic discovery roadmap</div>
        </div>
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
          {LEGEND.map((entry) => (
            <span key={entry.label} className="flex items-center gap-1.5" title={entry.hint}>
              <span className={cn("size-3 rounded ring-1", entry.tint)} />
              <span className="text-[11px] text-muted-foreground">{entry.label}</span>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <User className="size-3 text-emerald-700 dark:text-emerald-300" />
            <span className="text-[11px] text-emerald-700 dark:text-emerald-300">Total effort</span>
            <span className="text-[12.5px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
              {totalHours}h
            </span>
          </div>
          {totalTokens.count > 0 && (
            <div className="flex items-center gap-1.5">
              <Bot className="size-3 text-foreground/70" />
              <span className="text-[11px] text-foreground/70">Agent usage</span>
              <span className="text-[12.5px] font-semibold tabular-nums text-foreground/80">
                {formatTokens(totalTokens.tokens)} · ~{formatCost(totalTokens.cost)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Board — single row of columns (zoomable canvas) */}
      <div
        id="roadmap-canvas-frame"
        className="relative flex h-[calc(100vh-13rem)] min-h-[520px] flex-col [&:fullscreen]:h-screen [&:fullscreen]:w-screen [&:fullscreen]:bg-[#F0F0EF]"
      >
        {isFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Exit fullscreen"
            title="Exit fullscreen"
            // Sits over the canvas; shifts left by the dock width while the editor
            // is docked so it stays visible beside the drawer.
            style={{ right: editing !== null ? `calc(${ROADMAP_DOCK_WIDTH} + 0.75rem)` : undefined }}
            className="absolute top-3 right-3 z-[70] inline-flex size-9 items-center justify-center rounded-full border bg-background/95 text-muted-foreground shadow-sm backdrop-blur transition-[right,background-color] duration-200 hover:bg-muted hover:text-foreground"
          >
            <Minimize2 className="size-4" />
          </button>
        )}
        <div className="absolute bottom-4 left-4 z-50 flex w-fit flex-col items-center gap-1 rounded-lg border-[0.5px] border-border bg-background/95 p-1 shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => setZoom((value) => clampZoom(Number((value - 0.1).toFixed(2))))}
            disabled={zoom <= 0.65}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            title="Zoom out"
          >
            <Minus className="size-4" />
          </button>
          <label className="sr-only" htmlFor="roadmap-zoom">
            Zoom percentage
          </label>
          <input
            id="roadmap-zoom"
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
            onClick={() => setZoom((value) => clampZoom(Number((value + 0.1).toFixed(2))))}
            disabled={zoom >= 1.45}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            title="Zoom in"
          >
            <Plus className="size-4" />
          </button>
          <span className="my-1 h-px w-5 bg-border" />
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Zoom 100%"
          >
            <Maximize2 className="size-4" />
            <span className="sr-only">Zoom 100%</span>
          </button>
          <button
            type="button"
            onClick={fitIntoView}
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

        <div
          ref={canvasRef}
          className={cn(
            "min-h-0 flex-1 overflow-auto bg-[#F0F0EF] bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] p-10 [background-size:18px_18px]",
            isPanning ? "cursor-grabbing select-none" : "cursor-grab"
          )}
        >
          <div
            ref={contentRef}
            className="flex w-max origin-top-left flex-nowrap items-start gap-5 transition-transform"
            style={{ transform: `scale(${zoom})` }}
          >
          {epics.map((epic) => {
            const isEpicTarget = dropTargetEpic === epic.id && dragging?.type === "story";
            const isReorderTarget =
              epicReorderTarget === epic.id &&
              dragging?.type === "epic" &&
              dragging.epicId !== epic.id;
            const isDraggingThisEpic =
              dragging?.type === "epic" && dragging.epicId === epic.id;
            return (
              <div
                key={epic.id}
                className={cn(
                  "relative flex shrink-0 flex-col",
                  isDraggingThisEpic && "opacity-50"
                )}
                onDragOver={(event) => {
                  if (dragging?.type === "story") {
                    event.preventDefault();
                    setDropTargetEpic(epic.id);
                  } else if (dragging?.type === "epic" && dragging.epicId !== epic.id) {
                    event.preventDefault();
                    setEpicReorderTarget(epic.id);
                  }
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                    setDropTargetEpic((current) => (current === epic.id ? null : current));
                    setEpicReorderTarget((current) =>
                      current === epic.id ? null : current
                    );
                  }
                }}
                onDrop={(event) => onEpicDrop(event, epic.id)}
              >
                {isReorderTarget && (
                  <span className="absolute -left-2.5 top-0 bottom-0 w-1 rounded-full bg-emerald-500" />
                )}
                {/* Epic header */}
                <div
                  draggable={session.canEdit}
                  onDragStart={
                    session.canEdit
                      ? (event) => {
                          event.stopPropagation();
                          setData(event, { type: "epic", epicId: epic.id });
                        }
                      : undefined
                  }
                  onDragEnd={session.canEdit ? clearDrag : undefined}
                  onClick={
                    session.canEdit
                      ? () => setEditing({ kind: "epic", epicId: epic.id })
                      : undefined
                  }
                  className={cn(
                    "rounded-xl px-3 py-2.5 ring-1 transition-shadow",
                    session.canEdit &&
                      "cursor-grab hover:ring-2 hover:ring-emerald-500/40 active:cursor-grabbing",
                    CARD_TINTS.epic,
                    isEpicTarget && "ring-2 ring-emerald-500/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-300">
                      Epic
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide",
                        STORY_TAG_STYLE[epic.tag]
                      )}
                    >
                      {epic.tag}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <h3 className="min-w-0 font-serif text-[16px] font-medium leading-tight">{epic.title}</h3>
                    {(() => {
                      const hours = epicHours(epic);
                      const tokens = epicTokenTotals(epic);
                      return (
                        <span className="flex shrink-0 items-center gap-1">
                          {hours > 0 && (
                            <span className="flex items-center gap-0.5 text-[10.5px] font-medium tabular-nums text-emerald-700 dark:text-emerald-300">
                              <User className="size-2.5" />
                              {hours}h
                            </span>
                          )}
                          {tokens.count > 0 && (
                            <span
                              title="Agent token usage · estimated cost"
                              className="flex items-center gap-0.5 text-[10.5px] font-medium tabular-nums text-foreground/70"
                            >
                              <Bot className="size-2.5" />
                              {formatTokens(tokens.tokens)} · ~{formatCost(tokens.cost)}
                            </span>
                          )}
                        </span>
                      );
                    })()}
                  </div>
                </div>

                <div
                  className={cn(
                    "mt-3 flex flex-1 flex-nowrap items-start gap-4 rounded-xl transition-colors",
                    isEpicTarget && "outline-dashed outline-1 outline-emerald-500/40"
                  )}
                >
                  {epic.stories.length === 0 && (
                    <div
                      className={cn(
                        "flex h-24 w-[280px] shrink-0 items-center justify-center rounded-xl border border-dashed text-[11.5px] text-muted-foreground transition-colors",
                        isEpicTarget
                          ? "border-emerald-500/50 text-emerald-700 dark:text-emerald-300"
                          : "border-foreground/15"
                      )}
                    >
                      Drop a story here
                    </div>
                  )}
                  {epic.stories.map((story) => {
                    const isStoryTarget =
                      dropTargetStory === story.id && dragging?.type === "useCase";
                    const isDraggingThisStory =
                      dragging?.type === "story" && dragging.storyId === story.id;
                    const isStoryReorderTarget =
                      storyReorderTarget === story.id &&
                      dragging?.type === "story" &&
                      dragging.storyId !== story.id;

                    return (
                      <div
                        key={story.id}
                        className={cn(
                          "group/story relative w-[280px] shrink-0 space-y-1.5",
                          isDraggingThisStory && "opacity-50"
                        )}
                        onDragOver={(event) => {
                          if (dragging?.type === "useCase") {
                            event.preventDefault();
                            event.stopPropagation();
                            setDropTargetStory(story.id);
                          } else if (
                            dragging?.type === "story" &&
                            dragging.storyId !== story.id
                          ) {
                            event.preventDefault();
                            event.stopPropagation();
                            setStoryReorderTarget(story.id);
                          }
                        }}
                        onDragLeave={(event) => {
                          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                            setDropTargetStory((current) =>
                              current === story.id ? null : current
                            );
                            setStoryReorderTarget((current) =>
                              current === story.id ? null : current
                            );
                          }
                        }}
                        onDrop={(event) => onStoryDrop(event, story.id)}
                      >
                        {isStoryReorderTarget && (
                          <span className="absolute -left-2 top-0 bottom-0 z-10 w-1 rounded-full bg-blue-500" />
                        )}
                        <EstimateCard
                          story={story}
                          onClick={
                            session.canEdit
                              ? () => setEditing({ kind: "estimate", storyId: story.id })
                              : undefined
                          }
                        />

                        {/* Story (blue) — dragging this moves the whole group */}
                        <div
                          draggable={session.canEdit}
                          onDragStart={
                            session.canEdit
                              ? (event) => {
                                  event.stopPropagation();
                                  setData(event, { type: "story", storyId: story.id });
                                }
                              : undefined
                          }
                          onDragEnd={session.canEdit ? clearDrag : undefined}
                          onClick={
                            session.canEdit
                              ? () => setEditing({ kind: "story", storyId: story.id })
                              : undefined
                          }
                          className={cn(
                            "group rounded-xl p-3 ring-1",
                            session.canEdit &&
                              "cursor-grab hover:ring-2 hover:ring-blue-500/40 active:cursor-grabbing",
                            CARD_TINTS.story,
                            isStoryTarget && "ring-2 ring-amber-500/60"
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex items-start gap-2">
                              <h4 className="font-serif text-[14px] font-medium leading-tight">{story.title}</h4>
                            </div>
                            <p className="mt-1 text-[12px] leading-relaxed text-foreground/80">
                              {story.description}
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                              {(() => {
                                const owner = OWNER_META[story.owner];
                                const OwnerIcon = owner.icon;
                                return (
                                  <span
                                    title={owner.description}
                                    className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-foreground/70"
                                  >
                                    <OwnerIcon className="size-3" />
                                    <span className="sr-only">{owner.label}</span>
                                  </span>
                                );
                              })()}
                              <span
                                className={cn(
                                  "ml-auto inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide",
                                  STORY_TAG_STYLE[story.tag]
                                )}
                              >
                                {story.tag}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Use cases (yellow) — individually draggable */}
                        {story.useCases.map((useCase) => (
                          <div
                            key={useCase.id}
                            draggable={session.canEdit}
                            onDragStart={
                              session.canEdit
                                ? (event) => {
                                    event.stopPropagation();
                                    setData(event, {
                                      type: "useCase",
                                      useCaseId: useCase.id,
                                      fromStoryId: story.id,
                                    });
                                  }
                                : undefined
                            }
                            onDragEnd={session.canEdit ? clearDrag : undefined}
                            onClick={
                              session.canEdit
                                ? () =>
                                    setEditing({
                                      kind: "useCase",
                                      storyId: story.id,
                                      useCaseId: useCase.id,
                                    })
                                : undefined
                            }
                            className={cn(
                              "rounded-lg px-2.5 py-1.5 text-[11.5px] leading-snug text-foreground/80 ring-1",
                              session.canEdit && "cursor-pointer hover:ring-amber-500/50",
                              CARD_TINTS.useCase
                            )}
                          >
                            {useCase.text}
                          </div>
                        ))}

                        {/* Blockers (pink) */}
                        {story.blockers.map((blocker) => (
                          <div
                            key={blocker.id}
                            onClick={
                              session.canEdit
                                ? () =>
                                    setEditing({
                                      kind: "blocker",
                                      storyId: story.id,
                                      blockerId: blocker.id,
                                    })
                                : undefined
                            }
                            className={cn(
                              "flex items-start gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] leading-snug ring-1",
                              session.canEdit && "cursor-pointer hover:ring-pink-500/50",
                              CARD_TINTS.blocker
                            )}
                          >
                            <span className="text-foreground/80">{blocker.text}</span>
                          </div>
                        ))}

                        <EditOnly>
                          <div className="flex gap-1.5 opacity-0 transition-opacity duration-150 group-hover/story:opacity-100 group-focus-within/story:opacity-100">
                            <button
                              type="button"
                              onClick={() => addUseCase(story.id, "New use case")}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300"
                            >
                              <Plus className="size-3" /> Use case
                            </button>
                            <button
                              type="button"
                              onClick={() => addBlocker(story.id, "New blocker")}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-medium text-muted-foreground transition-colors hover:bg-pink-500/10 hover:text-pink-700 dark:hover:text-pink-300"
                            >
                              <Plus className="size-3" /> Blocker
                            </button>
                          </div>
                        </EditOnly>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Drop zone to append an epic at the end */}
          {dragging?.type === "epic" && (
            <div
              className={cn(
                "flex w-16 shrink-0 items-stretch self-stretch rounded-xl border border-dashed transition-colors",
                epicReorderTarget === "end"
                  ? "border-emerald-500/60 bg-emerald-500/10"
                  : "border-foreground/15"
              )}
              onDragOver={(event) => {
                event.preventDefault();
                setEpicReorderTarget("end");
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                  setEpicReorderTarget((current) => (current === "end" ? null : current));
                }
              }}
              onDrop={onEpicListEndDrop}
            />
          )}
          </div>
        </div>
      </div>

      <RoadmapEditDock open={editing !== null} onClose={() => setEditing(null)}>
        {editing ? (
          <EditCardDrawer
            editing={editing}
            epics={epics}
            onClose={() => setEditing(null)}
            onUpdateEpic={updateEpic}
            onDeleteEpic={(id) => {
              deleteEpic(id);
              setEditing(null);
            }}
            onUpdateStory={updateStory}
            onDeleteStory={(id) => {
              deleteStory(id);
              setEditing(null);
            }}
            onUpdateUseCase={updateUseCase}
            onDeleteUseCase={(storyId, ucId) => {
              deleteUseCase(storyId, ucId);
              setEditing(null);
            }}
            onUpdateBlocker={updateBlocker}
            onDeleteBlocker={(storyId, blkId) => {
              deleteBlocker(storyId, blkId);
              setEditing(null);
            }}
          />
        ) : null}
      </RoadmapEditDock>

      {/* Source attribution */}
      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-2.5 text-[11.5px] text-muted-foreground">
        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
          Generated
        </Badge>
        <span className="flex-1">
          Generated from the approved Context Sheets and the 28 May discovery call. Re-run after
          new data lands to keep the roadmap current.
        </span>
        <EditOnly>
          <Button variant="outline" size="sm">
            Regenerate
          </Button>
        </EditOnly>
      </div>
    </Card>
  );
}

function findStory(epics: Epic[], storyId: string) {
  for (const epic of epics) {
    const story = epic.stories.find((s) => s.id === storyId);
    if (story) return story;
  }
  return undefined;
}

function FieldGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="eyebrow">{label}</Label>
      {children}
    </div>
  );
}

const ROADMAP_DOCK_WIDTH = "420px";
const ROADMAP_FRAME_ID = "roadmap-canvas-frame";

/**
 * Side-drawer for editing roadmap cards. Mirrors the Context Sheets edit dock:
 * in native fullscreen it docks into the canvas frame and reserves space by
 * padding its right edge so the board sits flush beside the drawer. Outside
 * fullscreen it floats as a fixed overlay (with a dimmed/blurred backdrop) over
 * the content without reserving layout space.
 */
function RoadmapEditDock({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const [fullscreenEl, setFullscreenEl] = useState<Element | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const update = () => setFullscreenEl(document.fullscreenElement);
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Only the canvas frame (when fullscreen) reserves layout space; otherwise the
  // drawer floats over the content.
  const dockTarget =
    fullscreenEl instanceof HTMLElement && fullscreenEl.id === ROADMAP_FRAME_ID
      ? fullscreenEl
      : null;

  useEffect(() => {
    if (dockTarget) {
      dockTarget.style.transition = "padding-right 200ms ease";
      dockTarget.style.paddingRight = open ? ROADMAP_DOCK_WIDTH : "";
    }
    return () => {
      if (dockTarget) dockTarget.style.paddingRight = "";
    };
  }, [open, dockTarget]);

  if (!mounted || !open) return null;

  const isFloating = !dockTarget;

  const panel = (
    <>
      {isFloating ? (
        <button
          type="button"
          aria-label="Close editor"
          onClick={onClose}
          className="fixed inset-0 z-50 cursor-default bg-black/10 duration-100 animate-in fade-in-0 supports-backdrop-filter:backdrop-blur-xs"
        />
      ) : null}
      <aside
        style={{ width: ROADMAP_DOCK_WIDTH }}
        className={cn(
          "fixed inset-y-0 right-0 border-l border-[#E2E2E5] bg-popover duration-200 animate-in slide-in-from-right",
          dockTarget ? "z-[60]" : "z-50"
        )}
      >
        <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-none border-0 p-0 ring-0">
          {children}
        </Card>
      </aside>
    </>
  );

  return createPortal(panel, dockTarget ?? document.body);
}

// Header styled to match the Context Sheets edit drawer: a tinted strip with a
// serif title, a one-line description, and a close button.
function RoadmapDrawerHeader({
  title,
  description,
  onClose,
}: {
  title: string;
  description: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-b-[#E2E2E5] bg-[#F9F9FA] p-4">
      <div className="min-w-0 flex-1">
        <h2 className="title-serif text-base text-foreground">{title}</h2>
        <p className="text-[13px] leading-snug text-muted-foreground">
          {description}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={onClose}
        aria-label="Close"
        title="Close"
        className="-mr-1 shrink-0 text-muted-foreground"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}

function EditCardDrawer({
  editing,
  epics,
  onClose,
  onUpdateEpic,
  onDeleteEpic,
  onUpdateStory,
  onDeleteStory,
  onUpdateUseCase,
  onDeleteUseCase,
  onUpdateBlocker,
  onDeleteBlocker,
}: {
  editing: Editing;
  epics: Epic[];
  onClose: () => void;
  onUpdateEpic: (id: string, patch: Partial<Omit<Epic, "id" | "stories">>) => void;
  onDeleteEpic: (id: string) => void;
  onUpdateStory: (id: string, patch: Partial<Omit<Story, "id">>) => void;
  onDeleteStory: (id: string) => void;
  onUpdateUseCase: (storyId: string, useCaseId: string, text: string) => void;
  onDeleteUseCase: (storyId: string, useCaseId: string) => void;
  onUpdateBlocker: (storyId: string, blockerId: string, text: string) => void;
  onDeleteBlocker: (storyId: string, blockerId: string) => void;
}) {
  if (editing.kind === "epic") {
    const epic = epics.find((e) => e.id === editing.epicId);
    if (!epic) return null;
    return (
      <>
        <RoadmapDrawerHeader
          title="Edit epic"
          description="Groups related stories under a shared objective."
          onClose={onClose}
        />
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <FieldGroup label="Title">
            <Input
              value={epic.title}
              onChange={(e) => onUpdateEpic(epic.id, { title: e.target.value })}
            />
          </FieldGroup>
          <FieldGroup label="Objective">
            <Textarea
              rows={2}
              value={epic.objective}
              onChange={(e) => onUpdateEpic(epic.id, { objective: e.target.value })}
              className="resize-none"
            />
          </FieldGroup>
          <FieldGroup label="Tag">
            <Select
              value={epic.tag}
              onValueChange={(value) => onUpdateEpic(epic.id, { tag: value as StoryTag })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STORY_TAGS.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDeleteEpic(epic.id)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" /> Delete epic
          </Button>
        </div>
      </>
    );
  }

  if (editing.kind === "story") {
    const story = findStory(epics, editing.storyId);
    if (!story) return null;
    return (
      <>
        <RoadmapDrawerHeader
          title="Edit story"
          description="A feature or function we deliver (INVEST)."
          onClose={onClose}
        />
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <FieldGroup label="Title">
            <Input
              value={story.title}
              onChange={(e) => onUpdateStory(story.id, { title: e.target.value })}
            />
          </FieldGroup>
          <FieldGroup label="Description">
            <Textarea
              rows={4}
              value={story.description}
              onChange={(e) => onUpdateStory(story.id, { description: e.target.value })}
              className="resize-none"
            />
          </FieldGroup>
          <FieldGroup label="Assignee">
            <Input
              value={story.assignee}
              onChange={(e) => onUpdateStory(story.id, { assignee: e.target.value })}
            />
          </FieldGroup>
          <FieldGroup label="Tag">
            <Select
              value={story.tag}
              onValueChange={(value) => onUpdateStory(story.id, { tag: value as StoryTag })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STORY_TAGS.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>
          <FieldGroup label="Delivered by">
            <div className="inline-flex overflow-hidden rounded-lg border">
              {STORY_OWNERS.map((owner, index) => {
                const meta = OWNER_META[owner];
                const OwnerIcon = meta.icon;
                const active = story.owner === owner;
                return (
                  <button
                    key={owner}
                    type="button"
                    onClick={() => onUpdateStory(story.id, { owner })}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] transition-colors",
                      index > 0 && "border-l",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <OwnerIcon className="size-3.5" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </FieldGroup>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDeleteStory(story.id)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" /> Delete story
          </Button>
        </div>
      </>
    );
  }

  if (editing.kind === "estimate") {
    const story = findStory(epics, editing.storyId);
    if (!story) return null;

    // Agent-delivered stories estimate AI model token usage instead of hours.
    if (story.owner === "agent") {
      const token = story.tokenEstimate;
      const cost = tokenEstimateCost(token);
      const totalTokens = token.inputTokens + token.outputTokens;
      const selectedEnabled = ENABLED_LLM_PROVIDERS.some((provider) =>
        provider.models.some((model) => model.id === token.modelId)
      );
      const selectedLabel = getLlmModelLabel(token.modelId);

      const updateToken = (patch: Partial<TokenEstimate>) =>
        onUpdateStory(story.id, { tokenEstimate: { ...token, ...patch } });

      return (
        <>
          <RoadmapDrawerHeader
            title="Edit token estimate"
            description="This story is delivered by an AI agent. Estimate the model and token usage to complete the task."
            onClose={onClose}
          />
          <div className="flex-1 space-y-5 overflow-y-auto p-4">
            <FieldGroup label="AI model">
              <Select
                value={token.modelId}
                onValueChange={(value) => {
                  if (value) updateToken({ modelId: value });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose AI model" />
                </SelectTrigger>
                <SelectContent>
                  {!selectedEnabled && selectedLabel && (
                    <SelectItem value={token.modelId}>{selectedLabel} (disabled)</SelectItem>
                  )}
                  {ENABLED_LLM_PROVIDERS.flatMap((provider) =>
                    provider.models.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        {provider.name} · {model.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </FieldGroup>

            <div className="grid grid-cols-2 gap-3">
              <FieldGroup label="Input tokens">
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={token.inputTokens}
                  onChange={(e) =>
                    updateToken({ inputTokens: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </FieldGroup>
              <FieldGroup label="Output tokens">
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={token.outputTokens}
                  onChange={(e) =>
                    updateToken({ outputTokens: Math.max(0, Number(e.target.value) || 0) })
                  }
                />
              </FieldGroup>
            </div>

            <div className="rounded-lg border bg-muted/30 px-3 py-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total tokens</span>
                <span className="font-medium tabular-nums">
                  {totalTokens.toLocaleString()} ({formatTokens(totalTokens)})
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-muted-foreground">Estimated cost</span>
                <span className="font-medium tabular-nums">
                  {cost !== null ? `~${formatCost(cost)}` : "—"}
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Indicative only, based on blended per-million-token pricing for the selected
                model.
              </p>
            </div>
          </div>
        </>
      );
    }

    const estimate = story.estimate;
    const total = estimateHours(estimate);

    const updateRow = (rowId: string, patch: Partial<Omit<EstimateRow, "id">>) =>
      onUpdateStory(story.id, {
        estimate: estimate.map((row) =>
          row.id === rowId ? { ...row, ...patch } : row
        ),
      });
    const deleteRow = (rowId: string) =>
      onUpdateStory(story.id, {
        estimate: estimate.filter((row) => row.id !== rowId),
      });
    const addRow = () =>
      onUpdateStory(story.id, {
        estimate: [...estimate, est("New", 0)],
      });

    return (
      <>
        <RoadmapDrawerHeader
          title="Edit estimate"
          description="Level of effort per role, in hours. Add, rename or remove columns."
          onClose={onClose}
        />
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {estimate.length === 0 && (
            <p className="rounded-lg border border-dashed px-3 py-4 text-center text-[12px] text-muted-foreground">
              No columns yet. Add one to start estimating.
            </p>
          )}
          {estimate.map((row) => (
            <div key={row.id} className="flex items-end gap-2">
              <div className="flex-1 space-y-1.5">
                <Label className="eyebrow">Column</Label>
                <Input
                  value={row.label}
                  placeholder="Label"
                  onChange={(e) => updateRow(row.id, { label: e.target.value })}
                />
              </div>
              <div className="w-24 space-y-1.5">
                <Label className="eyebrow">Hours</Label>
                <Input
                  type="number"
                  min={0}
                  value={row.hours}
                  onChange={(e) =>
                    updateRow(row.id, {
                      hours: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => deleteRow(row.id)}
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                title="Delete column"
              >
                <Trash2 className="size-4" />
                <span className="sr-only">Delete column</span>
              </Button>
            </div>
          ))}
          <div className="flex items-center justify-between pt-1">
            <Button type="button" variant="outline" size="sm" onClick={addRow}>
              <Plus className="size-4" /> Add column
            </Button>
            <span className="text-[12px] text-muted-foreground">
              <span className="font-medium tabular-nums text-foreground">{total}h</span> total
            </span>
          </div>
        </div>
      </>
    );
  }

  if (editing.kind === "useCase") {
    const story = findStory(epics, editing.storyId);
    const useCase = story?.useCases.find((u) => u.id === editing.useCaseId);
    if (!story || !useCase) return null;
    return (
      <>
        <RoadmapDrawerHeader
          title="Edit use case"
          description="Proves the story is complete."
          onClose={onClose}
        />
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <FieldGroup label="Use case">
            <Textarea
              rows={3}
              value={useCase.text}
              onChange={(e) => onUpdateUseCase(story.id, useCase.id, e.target.value)}
              className="resize-none"
            />
          </FieldGroup>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDeleteUseCase(story.id, useCase.id)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" /> Delete use case
          </Button>
        </div>
      </>
    );
  }

  // blocker
  const story = findStory(epics, editing.storyId);
  const blocker = story?.blockers.find((b) => b.id === editing.blockerId);
  if (!story || !blocker) return null;
  return (
    <>
      <RoadmapDrawerHeader
        title="Edit blocker"
        description="An unknown or risk to resolve."
        onClose={onClose}
      />
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <FieldGroup label="Blocker">
          <Textarea
            rows={3}
            value={blocker.text}
            onChange={(e) => onUpdateBlocker(story.id, blocker.id, e.target.value)}
            className="resize-none"
          />
        </FieldGroup>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDeleteBlocker(story.id, blocker.id)}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4" /> Delete blocker
        </Button>
      </div>
    </>
  );
}
