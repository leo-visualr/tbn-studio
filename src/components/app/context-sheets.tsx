"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  GripVertical,
  Plus,
  Eye,
  EyeOff,
  Trash2,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useContextSheetsVersion } from "@/components/app/context-sheets-version-store";
import { ContextSheetsDocument } from "@/components/app/context-sheets-document";
import { useCanEdit } from "@/components/app/edit-gate";
import type { SectionStatus, SourceArtifact } from "@/lib/data";

export type ContextItem = { id: string; text: string; included: boolean };

export type SheetData = {
  id: string;
  num: string;
  label: string;
  status: SectionStatus;
  description: string;
  purpose: string;
  examples: string;
  prompt: string;
  context: ContextItem[];
};

let itemSeq = 0;
const item = (text: string, included = true): ContextItem => ({
  id: `ci-${itemSeq++}`,
  text,
  included,
});

export const INITIAL_SHEETS: SheetData[] = [
  {
    id: "s1",
    num: "01",
    label: "Business Context",
    status: "done",
    description: "Background to the organisation",
    purpose:
      "Provide the background factors, market forces, and organisational priorities that make the project relevant now.",
    examples:
      "Market trends, competitive positioning, internal business drivers, compliance or regulatory requirements.",
    prompt:
      "What's happening in our business and market that makes this work necessary now?",
    context: [
      item("National B2B distributor of building & plumbing supplies, trade-only since 1986."),
      item("~3,400 trade accounts; under 8% of orders placed online today."),
      item("Reordering is manual via phone, fax and a legacy portal."),
      item("Leadership wants self-serve online ordering without losing the trade relationship model."),
    ],
  },
  {
    id: "s2",
    num: "02",
    label: "Purpose & Goals",
    status: "done",
    description: "Why this matters and what success looks like",
    purpose: "Define the \u201cwhy\u201d and \u201cwhat success looks like\u201d.",
    examples: "Vision statement, strategic alignment, measurable objectives.",
    prompt:
      "If we succeed, what will be true for the business and for our users?",
    context: [
      item("Shift 40% of trade orders to self-serve online within 12 months."),
      item("Cut repetitive reorder enquiries handled by account managers by half."),
      item("Maintain or improve average order value after moving online."),
      item("Make the trade portal the default channel for the top 200 accounts."),
    ],
  },
  {
    id: "s3",
    num: "03",
    label: "Platform & Approach",
    status: "done",
    description: "Technology and methodology",
    purpose:
      "Describe the primary technology, platform, or methodology we'll leverage.",
    examples: "Chosen frameworks, toolchains, integration points.",
    prompt: "What foundational tech or methods will shape our solution?",
    context: [
      item("Pronto ERP as the system of record for stock and pricing."),
      item("Next.js web storefront with a headless commerce backend."),
      item("Nightly stock/price sync today; real-time feed needed for online."),
      item("Single sign-on tied to existing trade-account credentials."),
    ],
  },
  {
    id: "s4",
    num: "04",
    label: "Critical Behaviours",
    status: "done",
    description: "Essential behaviours for success",
    purpose:
      "Identify the essential behaviours that must occur for goals to be met.",
    examples: "Key user actions, frequency of engagement, system-triggered events.",
    prompt:
      "What are the vital actions that must happen for us to achieve success?",
    context: [
      item("Buyers reorder from order history in under two minutes."),
      item("Account managers review and approve quotes online."),
      item("Low-stock items trigger a substitute suggestion at checkout."),
      item("Weekly recurring orders are scheduled without a phone call."),
    ],
  },
  {
    id: "s5",
    num: "05",
    label: "Open Issues",
    status: "done",
    description: "Unanswered questions and unresolved points",
    purpose:
      "Capture unanswered questions or unresolved points that may affect the project.",
    examples: "Dependencies awaiting confirmation, unclear ownership, pending decisions.",
    prompt:
      "What questions do we still need to answer before we can move forward confidently?",
    context: [
      item("Who owns real-time stock data exposure from Pronto?"),
      item("Are branch-level pricing overrides in scope for v1?"),
      item("Confirm whether guest checkout is allowed for trade accounts."),
      item("Pending decision on payment terms shown online vs. on invoice."),
    ],
  },
  {
    id: "s6",
    num: "06",
    label: "Risks",
    status: "done",
    description: "Potential obstacles and failure points",
    purpose:
      "Identify potential obstacles or failure points early so they can be addressed.",
    examples: "Resource gaps, delivery dependencies, regulatory hurdles.",
    prompt: "What could go wrong that would stop us from reaching our goals?",
    context: [
      item("Account managers resist losing direct control of orders."),
      item("Stale stock data erodes buyer trust in the portal."),
      item("ERP integration slips and blocks real-time pricing."),
      item("Australian data residency requirements limit hosting options."),
    ],
  },
  {
    id: "s7",
    num: "07",
    label: "Doneness",
    status: "active",
    description: "Criteria for finished and accepted work",
    purpose:
      "Define clear criteria for when the work is considered finished and accepted.",
    examples: "Acceptance tests, deployment milestones, quality thresholds.",
    prompt: "How will we know \u2014 without doubt \u2014 that we are done?",
    context: [
      item("Top 200 accounts can self-serve reorder end to end."),
      item("Stock accuracy on the portal within 5 minutes of ERP."),
      item("Checkout completes in under 90 seconds on mobile."),
      item("Pilot branch live with no critical defects for two weeks."),
    ],
  },
  {
    id: "s8",
    num: "08",
    label: "Courage & Innovation",
    status: "done",
    description: "Bold, high-reward ideas to explore",
    purpose:
      "Encourage stretching beyond safe, obvious solutions to explore high-reward ideas.",
    examples: "New technologies, unconventional approaches, disruptive design choices.",
    prompt:
      "If we were being bold and inventive, what could we try that would change the game?",
    context: [
      item("Reorder from a photo of the job-site shelf using image recognition."),
      item("Predictive restock suggestions based on each account's order cadence."),
      item("Voice reorder for buyers driving between sites."),
      item("Live branch-stock map showing nearest pickup availability."),
    ],
  },
];

const VERSION_CONTEXT: Record<string, Record<string, string[]>> = {
  v2: {
    s1: [
      "National B2B distributor of building & plumbing supplies, trade-only since 1986.",
      "~3,400 trade accounts; under 8% of orders placed online today.",
      "Reordering is manual via phone, fax and a legacy portal.",
    ],
    s2: [
      "Shift 40% of trade orders to self-serve online within 12 months.",
      "Cut repetitive reorder enquiries handled by account managers by half.",
    ],
    s3: [
      "Pronto ERP as the system of record for stock and pricing.",
      "Nightly stock/price sync today; real-time feed needed for online.",
    ],
    s4: [
      "Buyers reorder from order history in under two minutes.",
      "Account managers review and approve quotes online.",
    ],
    s5: [
      "Who owns real-time stock data exposure from Pronto?",
      "Are branch-level pricing overrides in scope for v1?",
    ],
    s6: [
      "Account managers resist losing direct control of orders.",
      "Stale stock data erodes buyer trust in the portal.",
    ],
    s7: ["Top 200 accounts can self-serve reorder end to end."],
    s8: ["Predictive restock suggestions based on each account's order cadence."],
  },
  v1: {
    s1: [
      "National B2B distributor of building & plumbing supplies, trade-only since 1986.",
      "Reordering is manual via phone, fax and a legacy portal.",
    ],
    s2: ["Shift 40% of trade orders to self-serve online within 12 months."],
    s3: ["Pronto ERP as the system of record for stock and pricing."],
    s4: ["Buyers reorder from order history in under two minutes."],
    s5: ["Who owns real-time stock data exposure from Pronto?"],
    s6: ["Account managers resist losing direct control of orders."],
    s7: [],
    s8: [],
  },
};

function buildSheets(version: string): SheetData[] {
  const overrides = VERSION_CONTEXT[version];
  if (!overrides) {
    return INITIAL_SHEETS.map((s) => ({ ...s, context: [...s.context] }));
  }
  return INITIAL_SHEETS.map((s) => ({
    ...s,
    context: (overrides[s.id] ?? []).map((text) => item(text)),
  }));
}

export function ContextSheets(
  _props: {
    sourceArtifacts?: SourceArtifact[];
  } = {}
) {
  const canEdit = useCanEdit();
  const version = useContextSheetsVersion();
  const [sheets, setSheets] = useState<SheetData[]>(() => buildSheets(version));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loadedVersion, setLoadedVersion] = useState(version);

  if (version !== loadedVersion) {
    setLoadedVersion(version);
    setSheets(buildSheets(version));
    setEditingId(null);
  }

  const editing = sheets.find((s) => s.id === editingId) ?? null;

  const updateContext = (sheetId: string, context: ContextItem[]) =>
    setSheets((prev) =>
      prev.map((s) => (s.id === sheetId ? { ...s, context } : s))
    );

  return (
    <>
      <ContextSheetsDocument sheetCount={sheets.length}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sheets.map((s) => {
          const visible = s.context.filter((c) => c.included);
          return (
            <Card
              key={s.id}
              onClick={canEdit ? () => setEditingId(s.id) : undefined}
              role={canEdit ? "button" : undefined}
              tabIndex={canEdit ? 0 : undefined}
              onKeyDown={
                canEdit
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setEditingId(s.id);
                      }
                    }
                  : undefined
              }
              className={cn(
                "gap-3 p-0 transition-shadow",
                canEdit && "cursor-pointer hover:shadow-md"
              )}
            >
              <div className="rounded-t-lg bg-muted/50 px-6 pt-4 pb-3">
                <div className="mb-1 flex items-baseline gap-1.5">
                  <h3 className="truncate font-serif text-[15px] font-semibold leading-tight">
                    {s.label}
                  </h3>
                </div>

                <p className="line-clamp-1 h-[1.375em] text-[12px] leading-snug text-muted-foreground">
                  {s.description}
                </p>
              </div>

              <ul className="mb-4 min-h-[105px] space-y-1 px-6 py-0">
                {visible.map((c) => (
                  <li
                    key={c.id}
                    className="mb-2 flex gap-1.5 text-[12px] leading-snug text-foreground/80"
                  >
                    <span className="flex h-[1.375em] shrink-0 items-center">
                      <span className="size-1 rounded-full bg-muted-foreground/50" />
                    </span>
                    <span>{c.text}</span>
                  </li>
                ))}
                {visible.length === 0 ? (
                  <li className="text-[12px] italic leading-snug text-muted-foreground/60">
                    No inputs yet
                  </li>
                ) : null}
              </ul>
            </Card>
          );
        })}
        </div>
      </ContextSheetsDocument>

      <EditDock open={editing !== null} onClose={() => setEditingId(null)}>
        {editing ? (
          <EditDrawer
            sheet={editing}
            onClose={() => setEditingId(null)}
            onChange={(context) => updateContext(editing.id, context)}
          />
        ) : null}
      </EditDock>
    </>
  );
}

const EDIT_DOCK_WIDTH = "420px";

/**
 * Side-drawer for editing sheets. In native fullscreen it docks: it portals
 * into the active fullscreen element and reserves space by padding that
 * element's right edge so the canvas sits flush against the drawer. Outside
 * fullscreen it floats as a fixed overlay over the content without reserving
 * layout space.
 */
function EditDock({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const [fullscreenEl, setFullscreenEl] = useState<Element | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const updateFullscreenEl = () => setFullscreenEl(document.fullscreenElement);
    updateFullscreenEl();
    document.addEventListener("fullscreenchange", updateFullscreenEl);
    return () =>
      document.removeEventListener("fullscreenchange", updateFullscreenEl);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const bodyEl = document.body;

    // Only reserve layout space (dock) when in native fullscreen. Outside
    // fullscreen the drawer floats over the content, so no padding is applied.
    if (fullscreenEl instanceof HTMLElement) {
      bodyEl.style.paddingRight = "";
      fullscreenEl.style.transition = "padding-right 200ms ease";
      fullscreenEl.style.paddingRight = open ? EDIT_DOCK_WIDTH : "";
    } else {
      bodyEl.style.paddingRight = "";
    }

    return () => {
      bodyEl.style.paddingRight = "";
      if (fullscreenEl instanceof HTMLElement) {
        fullscreenEl.style.paddingRight = "";
      }
    };
  }, [open, fullscreenEl]);

  if (!mounted || !open) return null;

  const isFloating = !fullscreenEl;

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
        style={{ width: EDIT_DOCK_WIDTH }}
        className={cn(
          "fixed inset-y-0 right-0 border-l border-[#E2E2E5] bg-popover duration-200 animate-in slide-in-from-right",
          fullscreenEl ? "z-[60]" : "z-50"
        )}
      >
        <Card className="flex h-full flex-col gap-0 overflow-hidden rounded-none border-0 p-0 ring-0">
          {children}
        </Card>
      </aside>
    </>
  );

  return createPortal(panel, fullscreenEl ?? document.body);
}

function EditDrawer({
  sheet,
  onChange,
  onClose,
}: {
  sheet: SheetData;
  onChange: (context: ContextItem[]) => void;
  onClose: () => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState("");

  const items = sheet.context;

  const move = (from: number, to: number) => {
    if (from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  const toggle = (id: string) =>
    onChange(
      items.map((c) => (c.id === id ? { ...c, included: !c.included } : c))
    );

  const remove = (id: string) => onChange(items.filter((c) => c.id !== id));

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    onChange([...items, item(text)]);
    setDraft("");
  };

  return (
    <>
      <div className="flex items-start gap-3 border-b border-b-[#E2E2E5] bg-[#F9F9FA] p-4">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-background text-[12px] font-medium tabular-nums text-muted-foreground ring-[0.5px] ring-[#E4E4E7]">
          {sheet.num}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="title-serif truncate text-base text-foreground">
            {sheet.label}
          </h2>
          <p className="text-[13px] leading-snug text-muted-foreground">
            {sheet.description}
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

      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3.5 rounded-lg bg-muted/50 p-4">
          <div className="space-y-1">
            <p className="eyebrow">Purpose</p>
            <p className="text-[13px] leading-snug text-muted-foreground">
              {sheet.purpose}
            </p>
          </div>

          <div className="space-y-1">
            <p className="eyebrow">Examples</p>
            <p className="text-[13px] leading-snug text-muted-foreground">
              {sheet.examples}
            </p>
          </div>

          <div className="space-y-1">
            <p className="eyebrow">Prompt</p>
            <p className="text-[13px] leading-snug text-muted-foreground">
              {sheet.prompt}
            </p>
          </div>
        </div>

        <div className="mb-2 mt-7 flex items-baseline justify-between gap-2">
          <p className="eyebrow">Your inputs</p>
          <span className="text-[11px] tabular-nums text-muted-foreground/60">
            {items.filter((c) => c.included).length}/{items.length}
          </span>
        </div>
        <ul className="space-y-1.5">
          {items.map((c, i) => (
            <li
              key={c.id}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragEnter={() => setOverIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) move(dragIndex, i);
                setDragIndex(null);
                setOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              className={cn(
                "group flex items-center gap-2 rounded-lg border border-border/60 bg-card px-2.5 py-2 transition-colors",
                dragIndex === i && "opacity-50",
                overIndex === i && dragIndex !== i && "border-foreground/40",
                !c.included && "opacity-50"
              )}
            >
              <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground/50 active:cursor-grabbing" />
              <span
                className={cn(
                  "flex-1 text-[13px] leading-snug",
                  !c.included && "line-through"
                )}
              >
                {c.text}
              </span>
              <button
                type="button"
                onClick={() => toggle(c.id)}
                title={c.included ? "Remove from sheet" : "Include in sheet"}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {c.included ? (
                  <Eye className="size-3.5" />
                ) : (
                  <EyeOff className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => remove(c.id)}
                title="Delete"
                className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
          {items.length === 0 ? (
            <li className="rounded-lg border border-dashed border-border/60 px-2.5 py-3 text-center text-[12px] text-muted-foreground">
              No inputs yet. Add the first one below.
            </li>
          ) : null}
        </ul>

        <div className="mt-3 flex items-start gap-2">
          <Textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                add();
              }
            }}
            placeholder="Add an input…"
            className="min-h-[56px] resize-none text-[13px]"
          />
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            onClick={add}
            disabled={!draft.trim()}
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </div>
    </>
  );
}

