"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MessageSquarePlus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  addComment,
  setCommentMode,
  toggleCommentMode,
  useCommentMode,
} from "@/components/app/comment-mode-store";
import { CommentPins } from "@/components/app/comment-pins";

interface PendingComment {
  /** Viewport coords (for the composer position). */
  x: number;
  y: number;
  /** Document coords (for the persisted pin). */
  pageX: number;
  pageY: number;
  target: string;
}

const COMPOSER_WIDTH = 288;
const COMPOSER_HEIGHT = 168;

/** Best-effort, human-readable description of the clicked element. */
function describeTarget(el: HTMLElement | null): string {
  if (!el) return "the page";
  const labelled = el.closest<HTMLElement>(
    "[data-comment-label],[aria-label],h1,h2,h3,button,a,[role='heading']"
  );
  const node = labelled ?? el;
  const explicit = node.getAttribute("data-comment-label") ?? node.getAttribute("aria-label");
  const text = (explicit ?? node.textContent ?? "").trim().replace(/\s+/g, " ");
  if (!text) return node.tagName.toLowerCase();
  return text.length > 48 ? `${text.slice(0, 48)}…` : text;
}

export function CommentOverlay() {
  const active = useCommentMode();
  const [mounted, setMounted] = useState(false);
  const [cursor, setCursor] = useState({ x: -100, y: -100 });
  const [pending, setPending] = useState<PendingComment | null>(null);
  const [draft, setDraft] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Client-only mount guard for the portal overlay; runs once after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  // Global "Shift+C" shortcut to toggle comment mode. A modifier is required so
  // a stray "c" keypress can't silently swallow every click on the page.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (e.key === "Escape") {
        if (pending) {
          setPending(null);
          setDraft("");
        } else if (active) {
          setCommentMode(false);
        }
        return;
      }

      if (typing) return;

      if (e.shiftKey && (e.key === "c" || e.key === "C") && !pending) {
        e.preventDefault();
        toggleCommentMode();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, pending]);

  // Track the cursor while the floating marker is showing.
  useEffect(() => {
    if (!active || pending) return;
    function onMove(e: MouseEvent) {
      setCursor({ x: e.clientX, y: e.clientY });
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [active, pending]);

  // Capture a click anywhere to anchor the composer.
  useEffect(() => {
    if (!active || pending) return;
    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      // Ignore clicks on the topbar toggle so it can turn the mode off.
      if (target?.closest("[data-comment-toggle]")) return;
      e.preventDefault();
      e.stopPropagation();
      setPending({
        x: e.clientX,
        y: e.clientY,
        pageX: e.clientX + window.scrollX,
        pageY: e.clientY + window.scrollY,
        target: describeTarget(target),
      });
      setDraft("");
    }
    // Capture phase so we intercept before page handlers fire.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [active, pending]);

  useEffect(() => {
    if (pending) {
      // Focus after the composer paints.
      const id = window.requestAnimationFrame(() => textareaRef.current?.focus());
      return () => window.cancelAnimationFrame(id);
    }
  }, [pending]);

  const closeComposer = useCallback(() => {
    setPending(null);
    setDraft("");
  }, []);

  const submit = useCallback(() => {
    if (!pending || !draft.trim()) return;
    addComment({
      x: pending.pageX,
      y: pending.pageY,
      target: pending.target,
      body: draft.trim(),
    });
    toast.success("Comment added", {
      description: `On “${pending.target}”`,
    });
    closeComposer();
    setCommentMode(false);
  }, [pending, draft, closeComposer]);

  if (!mounted) return null;

  // Keep the composer fully on screen.
  const composerLeft = pending
    ? Math.min(Math.max(pending.x, 12), window.innerWidth - COMPOSER_WIDTH - 12)
    : 0;
  const composerTop = pending
    ? Math.min(Math.max(pending.y, 12), window.innerHeight - COMPOSER_HEIGHT - 12)
    : 0;

  return createPortal(
    <>
      <CommentPins interactive={!active && !pending} />

      {/* Persistent indicator so it's always obvious comment mode is on. */}
      {active ? (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-[110] flex justify-center">
          <div className="animate-fade-up pointer-events-auto flex items-center gap-3 rounded-full bg-foreground px-3 py-1.5 text-[12.5px] text-background shadow-lg ring-1 ring-background/10">
            <span className="flex items-center gap-1.5 font-medium">
              <MessageSquarePlus className="size-3.5" />
              Comment mode
            </span>
            <span className="text-background/70">Click anywhere to comment</span>
            <button
              type="button"
              data-comment-toggle
              onClick={() => setCommentMode(false)}
              className="-mr-1 inline-flex items-center gap-1 rounded-full bg-background/15 px-2 py-0.5 font-medium text-background transition-colors hover:bg-background/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/40"
            >
              Exit
              <kbd className="rounded border border-background/30 bg-background/10 px-1 text-[10px] font-medium">
                Esc
              </kbd>
            </button>
          </div>
        </div>
      ) : null}

      {active || pending ? (
    <div
      className={cn(
        "fixed inset-0 z-[100]",
        active && !pending ? "cursor-none" : "pointer-events-none"
      )}
      aria-hidden
    >
      {/* Subtle scrim while picking a spot */}
      {active && !pending ? (
        <div className="absolute inset-0 bg-foreground/[0.04]" />
      ) : null}

      {/* Cursor-following marker */}
      {active && !pending ? (
        <div
          className="absolute -translate-x-1 -translate-y-1"
          style={{ left: cursor.x, top: cursor.y }}
        >
          <div className="flex size-8 items-center justify-center rounded-full rounded-tl-none bg-primary text-primary-foreground shadow-lg ring-2 ring-background">
            <MessageSquarePlus className="size-4" />
          </div>
        </div>
      ) : null}

      {/* In-place composer */}
      {pending ? (
        <div
          className="pointer-events-auto absolute"
          style={{ left: composerLeft, top: composerTop, width: COMPOSER_WIDTH }}
        >
          {/* Anchor dot at the exact click point */}
          <div
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-background"
            style={{ left: pending.x - composerLeft, top: pending.y - composerTop }}
          />
          <div className="animate-fade-up rounded-xl bg-popover p-3 text-sm text-popover-foreground shadow-xl ring-1 ring-foreground/10">
            <div className="mb-2 flex items-start justify-between gap-2">
              <span className="line-clamp-2 text-[11px] text-muted-foreground">
                Commenting on{" "}
                <span className="font-medium text-foreground">{pending.target}</span>
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                className="-mr-1 -mt-1 shrink-0 text-muted-foreground"
                onClick={closeComposer}
              >
                <X />
                <span className="sr-only">Cancel</span>
              </Button>
            </div>
            <Textarea
              ref={textareaRef}
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a comment…"
              className="min-h-14 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  submit();
                }
              }}
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[10px] text-muted-foreground">⌘↵ to send</span>
              <div className="flex items-center gap-1.5">
                <Button variant="ghost" size="sm" onClick={closeComposer}>
                  Cancel
                </Button>
                <Button size="sm" onClick={submit} disabled={!draft.trim()}>
                  Comment
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
      ) : null}
    </>,
    document.body
  );
}
