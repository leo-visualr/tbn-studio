"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronDown, ChevronRight, Copy, Expand, FileText, Link2, Maximize2, Minus, Pencil, Plus, Save, Scan, Search, Trash2, Workflow, X } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { type ChangeEntry } from "@/components/app/change-log-timeline";
import { HistoryCard, type HistoryVersionEntry } from "@/components/app/history-card";
import {
  TBNOS_ACTIVITY_MODELS,
  TBNOS_WORKFLOWS,
  UXUI_PHASES,
  getUxUiActivity,
  getWorkflowConnections,
  type TbnosWorkflow,
} from "@/lib/data";
import { cn } from "@/lib/utils";

function getStepLabel(phaseSlug: string, activitySlug: string) {
  return getUxUiActivity(phaseSlug, activitySlug)?.activity.label ?? activitySlug;
}

function stepKey(phaseSlug: string, activitySlug: string) {
  return `${phaseSlug}:${activitySlug}`;
}

function getAutomationLabel(phaseSlug: string, activitySlug: string) {
  const approvalStatus = getUxUiActivity(phaseSlug, activitySlug)?.activity.approvalStatus;

  if (phaseSlug === "discovery-and-research" && activitySlug === "briefing") {
    return {
      label: "Human interaction",
      className: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    };
  }

  if (approvalStatus === "approved" || approvalStatus === undefined) {
    return {
      label: "Fully automated",
      className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    };
  }

  return {
    label: "Human approval",
    className: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  };
}

function UndoDeleteToast({
  workflowName,
  onUndo,
}: {
  workflowName: string;
  onUndo: () => void;
}) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setProgress(Math.max(0, 100 - (elapsed / 10000) * 100));
    }, 100);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="w-[320px] overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg">
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <div className="text-[13px] font-medium">Workflow deleted</div>
          <div className="mt-0.5 truncate text-[12px] text-muted-foreground">{workflowName}</div>
        </div>
        <Button variant="outline" size="sm" onClick={onUndo}>
          Undo
        </Button>
      </div>
      <div className="h-1 bg-muted">
        <div
          className="h-full bg-primary transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

type HumanApprovalMode = "none" | "review" | "approval" | "collaboration";

interface WorkflowNode {
  id: string;
  kind: "start" | "model" | "end";
  humanApprovalMode?: HumanApprovalMode;
  humanInteractionNote?: string;
  phaseSlug: string;
  activitySlug: string;
  label: string;
  x: number;
  y: number;
}

interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  instruction: string;
}

interface WorkflowGraph {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

const HUMAN_APPROVAL_OPTIONS: { value: HumanApprovalMode; label: string; description: string }[] = [
  {
    value: "none",
    label: "No human step",
    description: "Runs fully automated and hands off without waiting on a person.",
  },
  {
    value: "review",
    label: "Human review",
    description: "A person reviews the output before the workflow continues.",
  },
  {
    value: "approval",
    label: "Human approval",
    description: "A person must explicitly approve before the next model runs.",
  },
  {
    value: "collaboration",
    label: "Human collaboration",
    description: "A person works alongside the model to produce the artifact.",
  },
];

function createWorkflowGraph(workflow: TbnosWorkflow): WorkflowGraph {
  const phaseCounts = new Map<string, number>();
  const modelNodes = workflow.steps.map((step) => {
    const phaseIndex = Math.max(
      0,
      UXUI_PHASES.findIndex((phase) => phase.slug === step.phaseSlug)
    );
    const phaseCount = phaseCounts.get(step.phaseSlug) ?? 0;
    phaseCounts.set(step.phaseSlug, phaseCount + 1);

    return {
      id: stepKey(step.phaseSlug, step.activitySlug),
      kind: "model" as const,
      phaseSlug: step.phaseSlug,
      activitySlug: step.activitySlug,
      label: getStepLabel(step.phaseSlug, step.activitySlug),
      x: 130 + phaseIndex * 360,
      y: 170 + phaseCount * 148,
    };
  });
  const startNode: WorkflowNode = {
    id: "workflow-start",
    kind: "start",
    phaseSlug: "workflow",
    activitySlug: "start",
    label: "Start",
    x: 130,
    y: 42,
  };
  const endNode: WorkflowNode = {
    id: "workflow-end",
    kind: "end",
    phaseSlug: "workflow",
    activitySlug: "end",
    label: "End",
    x: 130 + (UXUI_PHASES.length + 1) * 360,
    y: 42,
  };
  const nodes = [startNode, ...modelNodes, endNode];
  const nodeIds = new Set(nodes.map((node) => node.id));
  const workflowEdges = getWorkflowConnections(workflow).flatMap((connection, index) => {
    const from = stepKey(connection.from.phaseSlug, connection.from.activitySlug);
    const to = stepKey(connection.to.phaseSlug, connection.to.activitySlug);

    if (!nodeIds.has(from) || !nodeIds.has(to)) {
      return [];
    }

    return {
      id: `${from}->${to}-${index}`,
      from,
      to,
      instruction: connection.instruction,
    };
  });
  const connectedFromIds = new Set(workflowEdges.map((edge) => edge.from));
  const connectedToIds = new Set(workflowEdges.map((edge) => edge.to));
  const firstStep = workflow.steps[0];
  const startEdge = firstStep
    ? [
        {
          id: `workflow-start->${stepKey(firstStep.phaseSlug, firstStep.activitySlug)}`,
          from: "workflow-start",
          to: stepKey(firstStep.phaseSlug, firstStep.activitySlug),
          instruction: "Start the workflow with this model.",
        },
      ]
    : [];
  const endEdges = modelNodes
    .filter((node) => !connectedFromIds.has(node.id))
    .map((node) => ({
      id: `${node.id}->workflow-end`,
      from: node.id,
      to: "workflow-end",
      instruction: "Complete the workflow after this model.",
    }));
  const edges = [...startEdge, ...workflowEdges, ...endEdges].filter(
    (edge, index, allEdges) =>
      nodeIds.has(edge.from) &&
      nodeIds.has(edge.to) &&
      allEdges.findIndex((item) => item.from === edge.from && item.to === edge.to) === index &&
      (edge.from !== "workflow-start" || !connectedToIds.has(edge.to))
  );

  return { nodes, edges };
}

function graphKeyFor(workflowId: string, version: string) {
  return `${workflowId}::${version}`;
}

const NODE_WIDTH = 220;
const NODE_HEIGHT = 108;

type EdgeSide = "top" | "bottom" | "left" | "right";

type EdgeAnchors = {
  startX: number;
  startY: number;
  startSide: EdgeSide;
  endX: number;
  endY: number;
  endSide: EdgeSide;
};

function sidePoint(node: { x: number; y: number }, side: EdgeSide) {
  switch (side) {
    case "top":
      return { x: node.x + NODE_WIDTH / 2, y: node.y };
    case "bottom":
      return { x: node.x + NODE_WIDTH / 2, y: node.y + NODE_HEIGHT };
    case "left":
      return { x: node.x, y: node.y + NODE_HEIGHT / 2 };
    case "right":
    default:
      return { x: node.x + NODE_WIDTH, y: node.y + NODE_HEIGHT / 2 };
  }
}

// Picks the most natural pair of sides to connect two nodes based on their
// relative position, so edges leave/enter from top, bottom, left or right.
function getEdgeAnchors(
  from: { x: number; y: number },
  to: { x: number; y: number }
): EdgeAnchors {
  const fromCenter = { x: from.x + NODE_WIDTH / 2, y: from.y + NODE_HEIGHT / 2 };
  const toCenter = { x: to.x + NODE_WIDTH / 2, y: to.y + NODE_HEIGHT / 2 };
  const dx = toCenter.x - fromCenter.x;
  const dy = toCenter.y - fromCenter.y;

  let startSide: EdgeSide;
  let endSide: EdgeSide;

  if (Math.abs(dx) >= Math.abs(dy)) {
    startSide = dx >= 0 ? "right" : "left";
    endSide = dx >= 0 ? "left" : "right";
  } else {
    startSide = dy >= 0 ? "bottom" : "top";
    endSide = dy >= 0 ? "top" : "bottom";
  }

  const start = sidePoint(from, startSide);
  const end = sidePoint(to, endSide);

  return {
    startX: start.x,
    startY: start.y,
    startSide,
    endX: end.x,
    endY: end.y,
    endSide,
  };
}

// Builds a cubic bezier whose control points extend perpendicular to each
// anchor side, so the curve flows smoothly out of and into the chosen sides.
function edgePath(anchors: EdgeAnchors) {
  const { startX, startY, startSide, endX, endY, endSide } = anchors;
  const horizontal = Math.abs(endX - startX);
  const vertical = Math.abs(endY - startY);
  const curve = Math.max(60, (startSide === "left" || startSide === "right" ? horizontal : vertical) / 2);

  const offset = (side: EdgeSide) => {
    switch (side) {
      case "left":
        return { x: -curve, y: 0 };
      case "right":
        return { x: curve, y: 0 };
      case "top":
        return { x: 0, y: -curve };
      case "bottom":
      default:
        return { x: 0, y: curve };
    }
  };

  const c1 = offset(startSide);
  const c2 = offset(endSide);

  return `M ${startX} ${startY} C ${startX + c1.x} ${startY + c1.y}, ${endX + c2.x} ${endY + c2.y}, ${endX} ${endY}`;
}

// Derives a per-version preview from the latest graph. Older versions show a
// progressively trimmed set of model nodes so the canvas changes with the
// selected version, while the latest version shows the full graph.
function buildVersionGraph(
  baseGraph: WorkflowGraph,
  version: string,
  allVersions: string[]
): WorkflowGraph {
  const modelNodes = baseGraph.nodes.filter((node) => node.kind === "model");
  const ordered = [...allVersions].sort((a, b) => {
    const na = Number(a.replace(/^v/i, ""));
    const nb = Number(b.replace(/^v/i, ""));
    return (Number.isNaN(na) ? 0 : na) - (Number.isNaN(nb) ? 0 : nb);
  });
  const position = Math.max(0, ordered.indexOf(version));
  const isLatest = position === ordered.length - 1;

  if (isLatest || modelNodes.length === 0) {
    return {
      nodes: baseGraph.nodes.map((node) => ({ ...node })),
      edges: baseGraph.edges.map((edge) => ({ ...edge })),
    };
  }

  const total = modelNodes.length;
  const ratio = (position + 1) / ordered.length;
  const visibleCount = Math.max(1, Math.round(total * ratio));
  const keptModelIds = new Set(modelNodes.slice(0, visibleCount).map((node) => node.id));
  const keptIds = new Set<string>(["workflow-start", "workflow-end", ...keptModelIds]);

  const nodes = baseGraph.nodes
    .filter((node) => keptIds.has(node.id))
    .map((node) => ({ ...node }));
  const edges = baseGraph.edges
    .filter((edge) => keptIds.has(edge.from) && keptIds.has(edge.to))
    .map((edge) => ({ ...edge }));

  return { nodes, edges };
}

function WorkflowBuilderCanvas({
  graphKey,
  graph,
  onGraphChange,
}: {
  graphKey: string;
  graph: WorkflowGraph;
  onGraphChange: (graph: WorkflowGraph) => void;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const didDragRef = useRef(false);
  const [dragging, setDragging] = useState<{
    nodeId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [panning, setPanning] = useState<{
    x: number;
    y: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  const [connectionDrag, setConnectionDrag] = useState<{
    from: string;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [openPalettePhases, setOpenPalettePhases] = useState<Record<string, boolean>>({});
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  function fitGraphIntoView() {
    const canvas = canvasRef.current;

    if (!canvas || graph.nodes.length === 0) {
      return;
    }

    const nodeWidth = 220;
    const nodeHeight = 108;
    const margin = 72;
    const minX = Math.min(...graph.nodes.map((node) => node.x));
    const minY = Math.min(...graph.nodes.map((node) => node.y));
    const maxX = Math.max(...graph.nodes.map((node) => node.x + nodeWidth));
    const maxY = Math.max(...graph.nodes.map((node) => node.y + nodeHeight));
    const graphWidth = maxX - minX + margin * 2;
    const graphHeight = maxY - minY + margin * 2;
    const nextZoom = Math.min(
      1,
      Math.max(0.2, Math.min(canvas.clientWidth / graphWidth, canvas.clientHeight / graphHeight))
    );

    setZoom(nextZoom);

    window.requestAnimationFrame(() => {
      canvas.scrollLeft = Math.max(0, (minX + (maxX - minX) / 2) * nextZoom - canvas.clientWidth / 2);
      canvas.scrollTop = Math.max(0, (minY + (maxY - minY) / 2) * nextZoom - canvas.clientHeight / 2);
    });
  }

  useEffect(() => {
    fitGraphIntoView();
    // Fit only when switching workflows; manual edits should not keep snapping the canvas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphKey]);

  useEffect(() => {
    function handleFullscreenChange() {
      const frame = document.getElementById("workflow-canvas-frame");
      setIsFullscreen(document.fullscreenElement === frame);
      // Refit once the browser has applied the new viewport size.
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => fitGraphIntoView())
      );
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph]);

  function addModelToCanvas(phaseSlug: string, activitySlug: string, x: number, y: number) {
    const id = stepKey(phaseSlug, activitySlug);
    const existing = graph.nodes.find((node) => node.id === id);

    if (existing) {
      onGraphChange({
        ...graph,
        nodes: graph.nodes.map((node) =>
          node.id === id ? { ...node, x: Math.max(30, x), y: Math.max(42, y) } : node
        ),
      });
      return;
    }

    onGraphChange({
      ...graph,
      nodes: [
        ...graph.nodes,
        {
          id,
          kind: "model",
          phaseSlug,
          activitySlug,
          label: getStepLabel(phaseSlug, activitySlug),
          x: Math.max(30, x),
          y: Math.max(42, y),
        },
      ],
    });
  }

  function connectNodes(from: string, to: string) {
    if (from === to || graph.edges.some((edge) => edge.from === from && edge.to === to)) {
      setConnectingFrom(null);
      return;
    }

    onGraphChange({
      ...graph,
      edges: [
        ...graph.edges,
        {
          id: `${from}->${to}`,
          from,
          to,
          instruction: `Pass ${graph.nodes.find((node) => node.id === from)?.label ?? "source"} outputs forward.`,
        },
      ],
    });
    setConnectingFrom(null);
  }

  function moveNode(nodeId: string, x: number, y: number) {
    onGraphChange({
      ...graph,
      nodes: graph.nodes.map((node) =>
        node.id === nodeId ? { ...node, x: Math.max(30, x), y: Math.max(36, y) } : node
      ),
    });
  }

  function removeConnection(edgeId: string) {
    onGraphChange({
      ...graph,
      edges: graph.edges.filter((edge) => edge.id !== edgeId),
    });
  }

  function updateEdgeInstruction(edgeId: string, instruction: string) {
    onGraphChange({
      ...graph,
      edges: graph.edges.map((edge) =>
        edge.id === edgeId ? { ...edge, instruction } : edge
      ),
    });
  }

  function updateNodeLabel(nodeId: string, label: string) {
    onGraphChange({
      ...graph,
      nodes: graph.nodes.map((node) =>
        node.id === nodeId ? { ...node, label } : node
      ),
    });
  }

  function updateNodeHumanApproval(nodeId: string, humanApprovalMode: HumanApprovalMode) {
    onGraphChange({
      ...graph,
      nodes: graph.nodes.map((node) =>
        node.id === nodeId ? { ...node, humanApprovalMode } : node
      ),
    });
  }

  function updateNodeHumanNote(nodeId: string, humanInteractionNote: string) {
    onGraphChange({
      ...graph,
      nodes: graph.nodes.map((node) =>
        node.id === nodeId ? { ...node, humanInteractionNote } : node
      ),
    });
  }

  function removeNode(nodeId: string) {
    onGraphChange({
      nodes: graph.nodes.filter((node) => node.id !== nodeId),
      edges: graph.edges.filter((edge) => edge.from !== nodeId && edge.to !== nodeId),
    });
    setSelectedNodeId(null);
  }

  const selectedNode = graph.nodes.find((node) => node.id === selectedNodeId) ?? null;

  function getNodeAtPoint(x: number, y: number, sourceNodeId: string) {
    return graph.nodes.find(
      (node) =>
        node.id !== sourceNodeId &&
        x >= node.x &&
        x <= node.x + 220 &&
        y >= node.y &&
        y <= node.y + 108
    );
  }

  return (
    <>
    <div className="overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-muted/25 p-4">
        <div>
          <div className="eyebrow mb-1">Visual workflow builder</div>
          <h3 className="font-serif text-[20px] leading-tight">Drag models and connect the handoff path</h3>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
            Drag model cards from the palette onto the canvas. Use the connector button on a card,
            then click another card to draw a connection.
          </p>
        </div>
      </div>

      <div
        id="workflow-canvas-frame"
        className="grid h-[660px] grid-cols-[260px_minmax(0,1fr)] bg-background text-foreground"
      >
        <div className="border-r bg-background/95 p-3">
          <div className="eyebrow mb-2">Model palette</div>
          <div className="h-[calc(100%-1.25rem)] space-y-3 overflow-y-auto pr-1">
            {UXUI_PHASES.map((phase) => {
              const models = TBNOS_ACTIVITY_MODELS.filter((model) => model.phaseSlug === phase.slug);
              const phaseOpen = openPalettePhases[phase.slug] ?? false;

              return (
                <div key={phase.slug} className="overflow-hidden rounded-lg border">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenPalettePhases((current) => ({
                        ...current,
                        [phase.slug]: !phaseOpen,
                      }))
                    }
                    className="flex w-full items-start gap-2 bg-muted/25 px-2.5 py-2 text-left transition-colors hover:bg-muted/35"
                    aria-expanded={phaseOpen}
                  >
                    <span
                      className={cn(
                        "mt-0.5 text-muted-foreground transition-transform",
                        phaseOpen ? "rotate-90" : ""
                      )}
                    >
                      <ChevronRight className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {phase.phase}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate font-serif text-[13px]">{phase.title}</span>
                        <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10px]">
                          {models.length}
                        </Badge>
                      </span>
                    </span>
                  </button>
                  {phaseOpen ? (
                    <div className="grid gap-1 p-1.5">
                      {models.map((model) => (
                        <div
                          key={stepKey(model.phaseSlug, model.activitySlug)}
                          draggable
                          onDragStart={(event) => {
                            event.dataTransfer.setData(
                              "application/x-tbn-model",
                              JSON.stringify({
                                phaseSlug: model.phaseSlug,
                                activitySlug: model.activitySlug,
                              })
                            );
                          }}
                          className="flex cursor-grab items-center justify-between gap-2 rounded-md border bg-background px-2 py-1.5 text-[12px] shadow-sm active:cursor-grabbing"
                        >
                          <span className="truncate">{model.label}</span>
                          <Plus className="size-3 shrink-0 text-muted-foreground" />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative min-w-0">
          {isFullscreen ? (
            <button
              type="button"
              onClick={() => document.exitFullscreen()}
              className="absolute right-3 top-3 z-50 inline-flex size-9 items-center justify-center rounded-lg border bg-background/95 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted hover:text-foreground"
              title="Exit fullscreen"
              aria-label="Exit fullscreen"
            >
              <X className="size-4" />
            </button>
          ) : null}
          <div className="absolute bottom-3 right-3 z-50 flex w-fit items-center gap-1 rounded-lg border bg-background/95 p-1 shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.65, Number((value - 0.1).toFixed(2))))}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Zoom out"
          >
            <Minus className="size-4" />
          </button>
          <label className="sr-only" htmlFor="workflow-zoom">
            Zoom percentage
          </label>
          <input
            id="workflow-zoom"
            value={Math.round(zoom * 100)}
            onChange={(event) => {
              const nextValue = Number(event.target.value);

              if (Number.isNaN(nextValue)) {
                return;
              }

              setZoom(Math.min(145, Math.max(65, nextValue)) / 100);
            }}
            className="h-8 w-12 rounded-md border bg-background px-1.5 text-center text-[11px] text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            inputMode="numeric"
            aria-label="Zoom percentage"
          />
          <span className="-ml-1 text-[11px] text-muted-foreground">%</span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(1.45, Number((value + 0.1).toFixed(2))))}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Zoom in"
          >
            <Plus className="size-4" />
          </button>
          <span className="mx-1 h-5 w-px bg-border" />
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Zoom 100%"
          >
            <Scan className="size-4" />
            <span className="sr-only">Zoom 100%</span>
          </button>
          <button
            type="button"
            onClick={fitGraphIntoView}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="View all"
          >
            <Maximize2 className="size-4" />
            <span className="sr-only">View all</span>
          </button>
          <button
            type="button"
            onClick={() => document.getElementById("workflow-canvas-frame")?.requestFullscreen()}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Fullscreen"
          >
            <Expand className="size-4" />
          </button>
          </div>

          <div
            ref={canvasRef}
            id="workflow-canvas"
            className={cn(
              "relative h-full overflow-auto bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:18px_18px]",
              panning ? "cursor-grabbing" : "cursor-grab"
            )}
            onPointerDown={(event) => {
              const target = event.target as HTMLElement;

              if (target.closest("button") || target.closest("[data-workflow-node]")) {
                return;
              }

              event.currentTarget.setPointerCapture(event.pointerId);
              setPanning({
                x: event.clientX,
                y: event.clientY,
                scrollLeft: event.currentTarget.scrollLeft,
                scrollTop: event.currentTarget.scrollTop,
              });
            }}
            onPointerMove={(event) => {
              if (panning) {
                event.currentTarget.scrollLeft = panning.scrollLeft - (event.clientX - panning.x);
                event.currentTarget.scrollTop = panning.scrollTop - (event.clientY - panning.y);
                return;
              }

              if (connectionDrag) {
                const rect = event.currentTarget.getBoundingClientRect();
                setConnectionDrag({
                  ...connectionDrag,
                  endX: (event.clientX - rect.left + event.currentTarget.scrollLeft) / zoom,
                  endY: (event.clientY - rect.top + event.currentTarget.scrollTop) / zoom,
                });
                return;
              }

              if (!dragging) {
                return;
              }

              didDragRef.current = true;
              const rect = event.currentTarget.getBoundingClientRect();
              moveNode(
                dragging.nodeId,
                (event.clientX - rect.left + event.currentTarget.scrollLeft) / zoom - dragging.offsetX,
                (event.clientY - rect.top + event.currentTarget.scrollTop) / zoom - dragging.offsetY
              );
            }}
            onPointerUp={(event) => {
              if (canvasRef.current?.hasPointerCapture(event.pointerId)) {
                canvasRef.current.releasePointerCapture(event.pointerId);
              }
              if (connectionDrag) {
                const rect = event.currentTarget.getBoundingClientRect();
                const endX = (event.clientX - rect.left + event.currentTarget.scrollLeft) / zoom;
                const endY = (event.clientY - rect.top + event.currentTarget.scrollTop) / zoom;
                const targetNode = getNodeAtPoint(endX, endY, connectionDrag.from);

                if (targetNode) {
                  connectNodes(connectionDrag.from, targetNode.id);
                }
              }
              setDragging(null);
              setPanning(null);
              setConnectionDrag(null);
            }}
            onPointerLeave={() => {
              setDragging(null);
              setPanning(null);
              setConnectionDrag(null);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const payload = event.dataTransfer.getData("application/x-tbn-model");

              if (!payload) {
                return;
              }

              const { phaseSlug, activitySlug } = JSON.parse(payload) as {
                phaseSlug: string;
                activitySlug: string;
              };
              const rect = event.currentTarget.getBoundingClientRect();
              addModelToCanvas(
                phaseSlug,
                activitySlug,
                (event.clientX - rect.left + event.currentTarget.scrollLeft) / zoom - 90,
                (event.clientY - rect.top + event.currentTarget.scrollTop) / zoom - 36
              );
            }}
          >
          <div
            className="absolute left-0 top-0 h-[1200px] w-[1900px] origin-top-left"
            style={{ transform: `scale(${zoom})` }}
          >
          <svg className="absolute inset-0 h-[1200px] w-[1900px]" aria-hidden>
          <defs>
            <marker id="workflow-arrow" markerHeight="8" markerWidth="8" orient="auto" refX="7" refY="4">
              <path d="M0,0 L8,4 L0,8 Z" className="fill-muted-foreground" />
            </marker>
          </defs>
          {graph.edges.map((edge) => {
            const from = graph.nodes.find((node) => node.id === edge.from);
            const to = graph.nodes.find((node) => node.id === edge.to);

            if (!from || !to) {
              return null;
            }

            const anchors = getEdgeAnchors(from, to);
            const d = edgePath(anchors);

            return (
              <g key={edge.id}>
                <path
                  d={d}
                  className="fill-none stroke-transparent"
                  strokeWidth="14"
                  pointerEvents="stroke"
                  onMouseEnter={() => setHoveredEdgeId(edge.id)}
                  onMouseLeave={() => setHoveredEdgeId(null)}
                />
                <path
                  d={d}
                  className="pointer-events-none fill-none stroke-muted-foreground/55"
                  markerEnd="url(#workflow-arrow)"
                  strokeWidth="2"
                />
              </g>
            );
          })}
          {connectionDrag ? (
            <path
              d={`M ${connectionDrag.startX} ${connectionDrag.startY} C ${
                connectionDrag.startX
              } ${
                connectionDrag.startY + Math.max(60, Math.abs(connectionDrag.endY - connectionDrag.startY) / 2)
              }, ${connectionDrag.endX} ${
                connectionDrag.endY - Math.max(60, Math.abs(connectionDrag.endY - connectionDrag.startY) / 2)
              }, ${connectionDrag.endX} ${connectionDrag.endY}`}
              className="pointer-events-none fill-none stroke-muted-foreground/65"
              markerEnd="url(#workflow-arrow)"
              strokeDasharray="6 6"
              strokeWidth="2"
            />
          ) : null}
        </svg>

        {graph.edges.map((edge) => {
          const from = graph.nodes.find((node) => node.id === edge.from);
          const to = graph.nodes.find((node) => node.id === edge.to);

          if (!from || !to) {
            return null;
          }

          const anchors = getEdgeAnchors(from, to);
          const midpointX = (anchors.startX + anchors.endX) / 2;
          const midpointY = (anchors.startY + anchors.endY) / 2;

          return (
            <button
              key={`${edge.id}-delete`}
              type="button"
              onMouseEnter={() => setHoveredEdgeId(edge.id)}
              onMouseLeave={() => setHoveredEdgeId(null)}
              onClick={(event) => {
                event.stopPropagation();
                removeConnection(edge.id);
              }}
              className={cn(
                "absolute z-20 inline-flex size-7 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-all hover:bg-destructive/10 hover:text-destructive",
                hoveredEdgeId === edge.id ? "opacity-100" : "pointer-events-none opacity-0"
              )}
              style={{ left: midpointX - 14, top: midpointY - 14 }}
              title="Remove connection"
            >
              <Trash2 className="size-3.5" />
            </button>
          );
        })}

        {graph.nodes.map((node) => {
          const phase = UXUI_PHASES.find((item) => item.slug === node.phaseSlug);
          const activeConnector = connectingFrom === node.id || connectionDrag?.from === node.id;
          const isStart = node.kind === "start";
          const isEnd = node.kind === "end";
          const eyebrow = isStart ? "Entry point" : isEnd ? "Exit point" : phase?.phase;
          const subtitle = isStart ? "Begin workflow" : isEnd ? "Complete workflow" : phase?.title;
          const automation = node.kind === "model" ? getAutomationLabel(node.phaseSlug, node.activitySlug) : null;

          return (
            <div
              key={node.id}
              data-workflow-node
              role="button"
              tabIndex={0}
              onClick={() => {
                if (connectingFrom) {
                  connectNodes(connectingFrom, node.id);
                  return;
                }

                if (didDragRef.current) {
                  return;
                }

                if (node.kind === "model") {
                  setSelectedNodeId(node.id);
                }
              }}
              onKeyDown={(event) => {
                if ((event.key === "Enter" || event.key === " ") && node.kind === "model" && !connectingFrom) {
                  event.preventDefault();
                  setSelectedNodeId(node.id);
                }
              }}
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId((current) => (current === node.id ? null : current))}
              onPointerDown={(event) => {
                const target = event.target as HTMLElement;

                if (target.closest("button")) {
                  return;
                }

                didDragRef.current = false;
                setDragging({
                  nodeId: node.id,
                  offsetX: event.nativeEvent.offsetX,
                  offsetY: event.nativeEvent.offsetY,
                });
              }}
              className={cn(
                "absolute z-10 w-[220px] cursor-grab rounded-xl border bg-background p-3 shadow-sm transition-shadow active:cursor-grabbing",
                isStart ? "border-emerald-500/35 bg-emerald-500/5" : "",
                isEnd ? "border-primary/35 bg-primary/5" : "",
                activeConnector ? "ring-2 ring-primary/40" : "hover:shadow-md"
              )}
              style={{ left: node.x, top: node.y }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {eyebrow}
                  </div>
                  <div className="mt-1 truncate text-[13px] font-medium">{node.label}</div>
                  <div className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{subtitle}</div>
                  {automation ? (
                    <div
                      className={cn(
                        "mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                        automation.className
                      )}
                    >
                      {automation.label}
                    </div>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                onPointerDown={(event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  setConnectingFrom(null);
                  setConnectionDrag({
                    from: node.id,
                    startX: node.x + 110,
                    startY: node.y + 108,
                    endX: node.x + 110,
                    endY: node.y + 108,
                  });
                }}
                className={cn(
                  "absolute -bottom-3 left-1/2 inline-flex size-7 -translate-x-1/2 items-center justify-center rounded-full border shadow-sm transition-all",
                  activeConnector
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  hoveredNodeId === node.id || activeConnector ? "opacity-100" : "pointer-events-none opacity-0"
                )}
                title="Add connection from this model"
              >
                <Link2 className="size-3.5" />
              </button>
            </div>
          );
        })}
          </div>
          </div>
        </div>
      </div>
    </div>

    <WorkflowNodeDrawer
      node={selectedNode}
      graph={graph}
      onClose={() => setSelectedNodeId(null)}
      onUpdateNodeLabel={updateNodeLabel}
      onUpdateNodeHumanApproval={updateNodeHumanApproval}
      onUpdateNodeHumanNote={updateNodeHumanNote}
      onUpdateEdgeInstruction={updateEdgeInstruction}
      onRemoveNode={removeNode}
    />
    </>
  );
}

function WorkflowNodeDrawer({
  node,
  graph,
  onClose,
  onUpdateNodeLabel,
  onUpdateNodeHumanApproval,
  onUpdateNodeHumanNote,
  onUpdateEdgeInstruction,
  onRemoveNode,
}: {
  node: WorkflowNode | null;
  graph: WorkflowGraph;
  onClose: () => void;
  onUpdateNodeLabel: (nodeId: string, label: string) => void;
  onUpdateNodeHumanApproval: (nodeId: string, mode: HumanApprovalMode) => void;
  onUpdateNodeHumanNote: (nodeId: string, note: string) => void;
  onUpdateEdgeInstruction: (edgeId: string, instruction: string) => void;
  onRemoveNode: (nodeId: string) => void;
}) {
  const activity = node ? getUxUiActivity(node.phaseSlug, node.activitySlug)?.activity : undefined;
  const phase = node ? UXUI_PHASES.find((item) => item.slug === node.phaseSlug) : undefined;
  const model = node
    ? TBNOS_ACTIVITY_MODELS.find(
        (item) => item.phaseSlug === node.phaseSlug && item.activitySlug === node.activitySlug
      )
    : undefined;
  const automation = node ? getAutomationLabel(node.phaseSlug, node.activitySlug) : null;

  const nodeLabel = (id: string) => graph.nodes.find((item) => item.id === id)?.label ?? "Model";
  const incomingEdges = node ? graph.edges.filter((edge) => edge.to === node.id) : [];
  const outgoingEdges = node ? graph.edges.filter((edge) => edge.from === node.id) : [];
  const defaultApprovalMode: HumanApprovalMode =
    automation && automation.label !== "Fully automated" ? "approval" : "none";
  const humanApprovalMode: HumanApprovalMode =
    node?.humanApprovalMode ?? defaultApprovalMode;
  const humanApprovalLabel =
    HUMAN_APPROVAL_OPTIONS.find((option) => option.value === humanApprovalMode)?.label ??
    "No human step";
  const [humanSectionOpen, setHumanSectionOpen] = useState(false);

  return (
    <Sheet open={node !== null} onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {node ? (
          <>
            <SheetHeader>
              <div className="eyebrow mb-1">
                {phase ? `${phase.phase} - ${phase.title}` : "Workflow model"}
              </div>
              <SheetTitle className="font-serif text-[20px] leading-tight">{node.label}</SheetTitle>
            </SheetHeader>

            <div className="flex flex-col gap-6 px-4 pb-6">
              <div className="space-y-2">
                <Label htmlFor="node-label" className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  Model name on canvas
                </Label>
                <Input
                  id="node-label"
                  value={node.label}
                  onChange={(event) => onUpdateNodeLabel(node.id, event.target.value)}
                />
              </div>

              {activity ? (
                <div className="space-y-2">
                  <Label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    Activity goal
                  </Label>
                  <p className="rounded-lg bg-muted/40 p-3 text-[12.5px] leading-relaxed text-muted-foreground">
                    {activity.goalSummary}
                  </p>
                </div>
              ) : null}

              {model && model.artifacts.length > 0 ? (
                <div className="space-y-2">
                  <Label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    Expected artifacts
                  </Label>
                  <div className="flex flex-wrap gap-1.5">
                    {model.artifacts.map((artifact) => (
                      <Badge key={artifact} variant="secondary" className="px-2 py-0.5 text-[11px]">
                        {artifact}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="rounded-xl border bg-muted/20">
                <button
                  type="button"
                  onClick={() => setHumanSectionOpen((value) => !value)}
                  aria-expanded={humanSectionOpen}
                  className="flex w-full items-center gap-3 p-3 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      Human interaction & approval
                    </span>
                    <span className="mt-0.5 block truncate text-[12.5px] font-medium">
                      {humanApprovalLabel}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-muted-foreground transition-transform",
                      humanSectionOpen && "rotate-180"
                    )}
                  />
                </button>

                {humanSectionOpen ? (
                  <div className="space-y-3 border-t p-3">
                    <p className="text-[12px] leading-snug text-muted-foreground">
                      Define whether a person reviews, approves, or collaborates before this model
                      hands off.
                    </p>

                    <div className="grid gap-1.5">
                      {HUMAN_APPROVAL_OPTIONS.map((option) => {
                        const checked = humanApprovalMode === option.value;
                        return (
                          <label
                            key={option.value}
                            className={cn(
                              "flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors",
                              checked
                                ? "border-foreground/30 bg-background"
                                : "hover:border-foreground/20 hover:bg-background/60"
                            )}
                          >
                            <input
                              type="radio"
                              name={`human-approval-${node.id}`}
                              value={option.value}
                              checked={checked}
                              onChange={() => onUpdateNodeHumanApproval(node.id, option.value)}
                              className="mt-0.5 size-3.5 accent-foreground"
                            />
                            <span className="min-w-0">
                              <span className="block text-[12.5px] font-medium leading-tight">
                                {option.label}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-snug text-muted-foreground">
                                {option.description}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {humanApprovalMode !== "none" ? (
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="human-interaction-note"
                          className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground"
                        >
                          Interaction details
                        </Label>
                        <Textarea
                          id="human-interaction-note"
                          rows={3}
                          value={node.humanInteractionNote ?? ""}
                          onChange={(event) => onUpdateNodeHumanNote(node.id, event.target.value)}
                          placeholder="Who is involved, what they check, and what they need to approve or contribute…"
                          className="text-[12.5px] leading-snug"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <ArrowUpRight className="size-3.5 text-muted-foreground" />
                  <Label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    Interaction with predecessors ({incomingEdges.length})
                  </Label>
                </div>
                {incomingEdges.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-3 text-[12px] text-muted-foreground">
                    No predecessors. This model can start the workflow.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {incomingEdges.map((edge) => (
                      <div key={edge.id} className="rounded-lg border p-3">
                        <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium">
                          <span className="truncate">{nodeLabel(edge.from)}</span>
                          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate text-muted-foreground">{node.label}</span>
                        </div>
                        <Textarea
                          rows={3}
                          value={edge.instruction}
                          onChange={(event) => onUpdateEdgeInstruction(edge.id, event.target.value)}
                          placeholder="Describe what this predecessor hands off…"
                          className="text-[12.5px] leading-snug"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <ArrowDownRight className="size-3.5 text-muted-foreground" />
                  <Label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    Interaction with children ({outgoingEdges.length})
                  </Label>
                </div>
                {outgoingEdges.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-3 text-[12px] text-muted-foreground">
                    No downstream models. This model can complete the workflow.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {outgoingEdges.map((edge) => (
                      <div key={edge.id} className="rounded-lg border p-3">
                        <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium">
                          <span className="truncate text-muted-foreground">{node.label}</span>
                          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate">{nodeLabel(edge.to)}</span>
                        </div>
                        <Textarea
                          rows={3}
                          value={edge.instruction}
                          onChange={(event) => onUpdateEdgeInstruction(edge.id, event.target.value)}
                          placeholder="Describe what this model passes to the next…"
                          className="text-[12.5px] leading-snug"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 border-t pt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => onRemoveNode(node.id)}
                >
                  <Trash2 className="size-3.5" />
                  Remove from workflow
                </Button>
                <Button size="sm" onClick={onClose}>
                  Done
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

export default function WorkflowsPage() {
  const initialGraphs = useMemo(
    () =>
      Object.fromEntries(
        TBNOS_WORKFLOWS.map((workflow) => [workflow.id, createWorkflowGraph(workflow)])
      ) as Record<string, WorkflowGraph>,
    []
  );
  const [workflows, setWorkflows] = useState(TBNOS_WORKFLOWS);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(TBNOS_WORKFLOWS[0]?.id);
  const [query, setQuery] = useState("");
  const [workflowGraphs, setWorkflowGraphs] = useState(initialGraphs);
  const [isEditingWorkflow, setIsEditingWorkflow] = useState(false);
  const [versions, setVersions] = useState<WorkflowVersionEntry[]>(WORKFLOW_VERSIONS);
  const [headingVersion, setHeadingVersion] = useState(
    CURRENT_WORKFLOW_VERSION?.version ?? WORKFLOW_VERSIONS[0]?.version ?? "v1"
  );

  const selectVersion = (next: string) => {
    setHeadingVersion(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeVersionEntry =
    versions.find((v) => v.version === headingVersion) ?? versions[0];
  const workflowStatus = activeVersionEntry?.status ?? WORKFLOW_STATUS_OPTIONS[0];
  const setWorkflowStatus = (status: string) =>
    setVersions((current) =>
      current.map((v) => (v.version === headingVersion ? { ...v, status } : v))
    );

  const selectedWorkflow =
    workflows.find((workflow) => workflow.id === selectedWorkflowId) ?? workflows[0];
  const visibleWorkflows = workflows.filter((workflow) => {
    const searchable = `${workflow.name} ${workflow.description} ${workflow.complexity} ${workflow.owner}`;

    return searchable.toLowerCase().includes(query.toLowerCase());
  });
  const versionLabels = versions.map((v) => v.version);
  const baseGraph = workflowGraphs[selectedWorkflow.id] ?? createWorkflowGraph(selectedWorkflow);
  const selectedGraphKey = graphKeyFor(selectedWorkflow.id, headingVersion);
  const selectedGraph =
    workflowGraphs[selectedGraphKey] ??
    buildVersionGraph(baseGraph, headingVersion, versionLabels);

  function updateSelectedWorkflow(updates: Partial<TbnosWorkflow>) {
    setWorkflows((current) =>
      current.map((workflow) =>
        workflow.id === selectedWorkflow.id
          ? {
              ...workflow,
              ...updates,
            }
          : workflow
      )
    );
  }

  function updateSelectedWorkflowEffort(updates: Partial<TbnosWorkflow["effort"]>) {
    setWorkflows((current) =>
      current.map((workflow) =>
        workflow.id === selectedWorkflow.id
          ? {
              ...workflow,
              effort: {
                ...workflow.effort,
                ...updates,
              },
            }
          : workflow
      )
    );
  }

  function duplicateSelectedWorkflow() {
    const usedIds = new Set(workflows.map((workflow) => workflow.id));
    let copyIndex = 1;
    let duplicatedId = `${selectedWorkflow.id}-copy`;

    while (usedIds.has(duplicatedId)) {
      copyIndex += 1;
      duplicatedId = `${selectedWorkflow.id}-copy-${copyIndex}`;
    }

    const duplicatedWorkflow: TbnosWorkflow = {
      ...selectedWorkflow,
      id: duplicatedId,
      name: `${selectedWorkflow.name} copy`,
      updated: "Just now",
      steps: selectedWorkflow.steps.map((step) => ({ ...step })),
      connections: selectedWorkflow.connections?.map((connection) => ({
        ...connection,
        from: { ...connection.from },
        to: connection.to.map((target) => ({ ...target })),
      })),
    };
    const selectedIndex = workflows.findIndex((workflow) => workflow.id === selectedWorkflow.id);

    setWorkflows((current) => {
      const next = [...current];
      next.splice(selectedIndex + 1, 0, duplicatedWorkflow);
      return next;
    });
    setWorkflowGraphs((current) => ({
      ...current,
      [duplicatedId]: {
        nodes: selectedGraph.nodes.map((node) => ({ ...node })),
        edges: selectedGraph.edges.map((edge) => ({ ...edge })),
      },
    }));
    setSelectedWorkflowId(duplicatedId);
    setIsEditingWorkflow(true);
  }

  function createNewWorkflow() {
    const usedIds = new Set(workflows.map((workflow) => workflow.id));
    let workflowIndex = workflows.length + 1;
    let workflowId = `new-workflow-${workflowIndex}`;

    while (usedIds.has(workflowId)) {
      workflowIndex += 1;
      workflowId = `new-workflow-${workflowIndex}`;
    }

    const workflow: TbnosWorkflow = {
      id: workflowId,
      name: "New workflow",
      description: "Describe when this workflow should be used and what project path it creates.",
      complexity: "Basic",
      effort: {
        points: 0,
        estimatedDays: "TBD",
        pricingTier: "TBD",
        billingNote: "Add billing guidance before using this workflow.",
      },
      owner: "TBN Admin",
      updated: "Just now",
      steps: [],
      connections: [],
    };

    setWorkflows((current) => [workflow, ...current]);
    setWorkflowGraphs((current) => ({
      ...current,
      [workflowId]: createWorkflowGraph(workflow),
    }));
    setSelectedWorkflowId(workflowId);
    setIsEditingWorkflow(true);
  }

  function deleteSelectedWorkflow() {
    if (workflows.length <= 1) {
      return;
    }

    const deletedWorkflow = selectedWorkflow;
    const deletedGraph = selectedGraph;
    const selectedIndex = workflows.findIndex((workflow) => workflow.id === selectedWorkflow.id);
    const nextWorkflows = workflows.filter((workflow) => workflow.id !== selectedWorkflow.id);
    const nextSelectedWorkflow = nextWorkflows[Math.min(selectedIndex, nextWorkflows.length - 1)];

    setWorkflows(nextWorkflows);
    setWorkflowGraphs((current) => {
      const next = { ...current };
      delete next[selectedWorkflow.id];
      for (const key of Object.keys(next)) {
        if (key.startsWith(`${selectedWorkflow.id}::`)) {
          delete next[key];
        }
      }
      return next;
    });
    setSelectedWorkflowId(nextSelectedWorkflow.id);
    setIsEditingWorkflow(false);

    toast.custom(
      (id) => (
        <UndoDeleteToast
          workflowName={deletedWorkflow.name}
          onUndo={() => {
            setWorkflows((current) => {
              if (current.some((workflow) => workflow.id === deletedWorkflow.id)) {
                return current;
              }

              const restored = [...current];
              restored.splice(selectedIndex, 0, deletedWorkflow);
              return restored;
            });
            setWorkflowGraphs((current) => ({
              ...current,
              [deletedWorkflow.id]: {
                nodes: deletedGraph.nodes.map((node) => ({ ...node })),
                edges: deletedGraph.edges.map((edge) => ({ ...edge })),
              },
            }));
            setSelectedWorkflowId(deletedWorkflow.id);
            setIsEditingWorkflow(false);
            toast.dismiss(id);
          }}
        />
      ),
      {
        duration: 10000,
      }
    );
  }

  return (
    <AppShell context="app" crumbs={[{ label: "Workflows" }]}>
      <PageHeader
        eyebrow="TBN Studio repository"
        title="Workflows"
        contentClassName="min-w-0 flex-1"
        descriptionClassName="max-w-none w-1/2"
        description="Reusable admin-defined workflows. Each workflow is a sequence of Models that can be used as a project template, from basic discovery through complex UX/UI programmes."
        actions={
          <Button onClick={createNewWorkflow}>
            <Plus />
            New workflow
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[304px_minmax(0,1fr)]">
        <Card className="overflow-hidden p-0">
          <div className="border-b p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <div className="eyebrow mb-1">Workflow library</div>
                <div className="font-serif text-[20px] leading-tight">
                  {workflows.length} templates
                </div>
              </div>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search workflows"
                className="pl-8"
              />
            </div>
          </div>

          <nav className="max-h-[680px] overflow-y-auto p-2">
            <div className="space-y-1">
              {visibleWorkflows.map((workflow) => {
                const active = selectedWorkflow.id === workflow.id;

                return (
                  <button
                    key={workflow.id}
                    type="button"
                    onClick={() => {
                      setSelectedWorkflowId(workflow.id);
                      setIsEditingWorkflow(false);
                    }}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                      active
                        ? "bg-background text-foreground shadow-[0_0_0_1px_var(--color-border)]"
                        : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                    )}
                  >
                    <Workflow
                      className={cn(
                        "mt-0.5 size-3.5 shrink-0",
                        active ? "text-primary" : "text-muted-foreground/55"
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{workflow.name}</span>
                      <span className="mt-0.5 block text-[11.5px] text-muted-foreground">
                        {workflow.complexity} · {workflow.steps.length} models
                      </span>
                    </span>
                    <Badge variant="outline" className="shrink-0 px-1.5 py-0 text-[10.5px]">
                      {workflow.effort.points}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </nav>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b bg-muted/25 p-5">
            <div className="grid gap-3">
              <div className="flex flex-wrap items-stretch justify-between gap-4">
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="eyebrow mb-1">Workflow template</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-[24px] leading-tight">{selectedWorkflow.name}</h2>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setIsEditingWorkflow((value) => !value)}
                    >
                      <Pencil />
                      Edit
                    </Button>
                  </div>
                  <p className="mt-1.5 w-full text-[13px] leading-relaxed text-muted-foreground">
                    {selectedWorkflow.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        nativeButton={false}
                        render={<Badge variant="outline" className="cursor-pointer" />}
                      >
                        <FileText className="mr-0.5 size-3 opacity-70" />
                        {headingVersion}
                        <ChevronDown className="ml-0.5 size-3 opacity-70" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuRadioGroup
                          value={headingVersion}
                          onValueChange={selectVersion}
                        >
                          {versions.map((v) => (
                            <DropdownMenuRadioItem key={v.version} value={v.version}>
                              {v.version}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                      <DropdownMenuTrigger
                        nativeButton={false}
                        render={<Badge variant="secondary" className="cursor-pointer" />}
                      >
                        {workflowStatus}
                        <ChevronDown className="ml-0.5 size-3 opacity-70" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuRadioGroup
                          value={workflowStatus}
                          onValueChange={setWorkflowStatus}
                        >
                          {WORKFLOW_STATUS_OPTIONS.map((status) => (
                            <DropdownMenuRadioItem key={status} value={status}>
                              {status}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="flex flex-wrap items-end justify-end gap-2 self-stretch">
                  <Button variant="outline" nativeButton={false} render={<Link href="/projects/new" />}>
                    New project from workflow
                  </Button>
                  <span className="mx-1 h-8 w-px bg-border" />
                  <Button variant="outline" onClick={duplicateSelectedWorkflow}>
                    <Copy />
                    Duplicate
                  </Button>
                  <Button variant="destructive" onClick={deleteSelectedWorkflow} disabled={workflows.length <= 1}>
                    <Trash2 />
                    Delete
                  </Button>
                  <Button>
                    <Save />
                    Save changes
                  </Button>
                </div>
              </div>
              {isEditingWorkflow ? (
                <div className="grid gap-4 rounded-xl border bg-background/65 p-4 md:grid-cols-[minmax(0,1fr)_180px_160px]">
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-name"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Workflow name
                    </label>
                    <Input
                      id="workflow-name"
                      value={selectedWorkflow.name}
                      onChange={(event) => updateSelectedWorkflow({ name: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-complexity"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Complexity
                    </label>
                    <select
                      id="workflow-complexity"
                      value={selectedWorkflow.complexity}
                      onChange={(event) =>
                        updateSelectedWorkflow({
                          complexity: event.target.value as TbnosWorkflow["complexity"],
                        })
                      }
                      className="h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <option value="Basic">Basic</option>
                      <option value="Standard">Standard</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-points"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Points
                    </label>
                    <Input
                      id="workflow-points"
                      type="number"
                      value={selectedWorkflow.effort.points}
                      onChange={(event) =>
                        updateSelectedWorkflowEffort({
                          points: Number(event.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2 md:col-span-3">
                    <label
                      htmlFor="workflow-description"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Description
                    </label>
                    <Textarea
                      id="workflow-description"
                      value={selectedWorkflow.description}
                      onChange={(event) => updateSelectedWorkflow({ description: event.target.value })}
                      className="min-h-[92px] w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-estimate"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Estimate
                    </label>
                    <Input
                      id="workflow-estimate"
                      value={selectedWorkflow.effort.estimatedDays}
                      onChange={(event) =>
                        updateSelectedWorkflowEffort({
                          estimatedDays: event.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-pricing"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Pricing
                    </label>
                    <Input
                      id="workflow-pricing"
                      value={selectedWorkflow.effort.pricingTier}
                      onChange={(event) =>
                        updateSelectedWorkflowEffort({
                          pricingTier: event.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-owner"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Owner
                    </label>
                    <Input
                      id="workflow-owner"
                      value={selectedWorkflow.owner}
                      onChange={(event) => updateSelectedWorkflow({ owner: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="workflow-updated"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Updated
                    </label>
                    <Input
                      id="workflow-updated"
                      value={selectedWorkflow.updated}
                      onChange={(event) => updateSelectedWorkflow({ updated: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label
                      htmlFor="workflow-billing"
                      className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Billing note
                    </label>
                    <Input
                      id="workflow-billing"
                      value={selectedWorkflow.effort.billingNote}
                      onChange={(event) =>
                        updateSelectedWorkflowEffort({
                          billingNote: event.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 p-5">
            <div className="grid gap-3 md:grid-cols-5">
              <div className="rounded-lg border p-3">
                <div className="text-[12px] text-muted-foreground">Complexity</div>
                <div className="font-serif text-[20px]">{selectedWorkflow.complexity}</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-[12px] text-muted-foreground">Models</div>
                <div className="font-serif text-[20px]">{selectedWorkflow.steps.length}</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-[12px] text-muted-foreground">Effort</div>
                <div className="font-serif text-[20px]">{selectedWorkflow.effort.points} pts</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-[12px] text-muted-foreground">Estimate</div>
                <div className="font-serif text-[20px]">{selectedWorkflow.effort.estimatedDays}</div>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-[12px] text-muted-foreground">Pricing</div>
                <div className="font-serif text-[20px]">{selectedWorkflow.effort.pricingTier}</div>
              </div>
            </div>

            <WorkflowBuilderCanvas
              graphKey={selectedGraphKey}
              graph={selectedGraph}
              onGraphChange={(graph) =>
                setWorkflowGraphs((current) => ({
                  ...current,
                  [selectedGraphKey]: graph,
                }))
              }
            />

            <HistoryCard
              itemName={selectedWorkflow.name}
              versions={versions}
              setVersions={setVersions}
              selectedVersion={headingVersion}
              onSelectVersion={selectVersion}
              changeLog={WORKFLOW_CHANGE_LOG}
            />
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

type WorkflowVersionEntry = HistoryVersionEntry;

const WORKFLOW_VERSIONS: WorkflowVersionEntry[] = [
  {
    version: "v3",
    title: "Workflow definition",
    summary: "Added approval gate after design system and reordered discovery models.",
    author: "Vanessa P.",
    time: "2h ago",
    status: "Approved",
    current: true,
  },
  {
    version: "v2",
    title: "Workflow definition",
    summary: "Inserted prototyping model and updated effort estimate to 18 points.",
    author: "Tom Sawyer",
    time: "Yesterday",
    status: "Not approved",
  },
  {
    version: "v1",
    title: "Workflow definition",
    summary: "First workflow assembled from the default UX/UI activity models.",
    author: "TBN Studio",
    time: "3d ago",
    status: "Not approved",
  },
];

const CURRENT_WORKFLOW_VERSION =
  WORKFLOW_VERSIONS.find((v) => v.current) ?? WORKFLOW_VERSIONS[0];

const WORKFLOW_STATUS_OPTIONS = ["Approved", "Waiting approval", "Not approved"] as const;

const WORKFLOW_CHANGE_LOG: ChangeEntry[] = [
  {
    id: "wcl1",
    kind: "updated",
    sheet: "Approval gates",
    detail: "Set design system step to require human approval before handoff.",
    author: "Vanessa P.",
    initials: "VP",
    time: "2h ago",
  },
  {
    id: "wcl2",
    kind: "added",
    sheet: "Models",
    detail: "Added “High-fidelity prototype” model after the wireframes step.",
    author: "Vanessa P.",
    initials: "VP",
    time: "2h ago",
  },
  {
    id: "wcl3",
    kind: "updated",
    sheet: "Effort",
    detail: "Updated effort estimate from 14 to 18 points.",
    author: "Tom Sawyer",
    initials: "TS",
    time: "Yesterday",
  },
  {
    id: "wcl4",
    kind: "removed",
    sheet: "Models",
    detail: "Removed “Legacy portal migration” model from the sequence.",
    author: "TBN Studio",
    initials: "TS",
    time: "3d ago",
  },
  {
    id: "wcl5",
    kind: "added",
    sheet: "Workflow",
    detail: "Generated first workflow from the default activity models.",
    author: "TBN Studio",
    initials: "TS",
    time: "3d ago",
  },
];
