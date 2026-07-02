"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Scan,
  Smartphone,
  Sparkles,
  Monitor,
  Wand2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useDemoSession } from "@/lib/demo-session-client";
import { EditOnly } from "@/components/app/edit-gate";

// ── Low-fidelity wireframe primitives ────────────────────────────────────
// Grey boxes / lines that read as "structure, not styling".

function Bar({ className }: { className?: string }) {
  return <div className={cn("rounded bg-foreground/15", className)} />;
}

function TextLines({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-1.5 rounded-full bg-foreground/10"
          style={{ width: `${i === lines - 1 ? 55 : 92 - i * 6}%` }}
        />
      ))}
    </div>
  );
}

function Block({
  label,
  className,
  children,
}: {
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-dashed border-foreground/20 bg-foreground/[0.03] p-2.5",
        className
      )}
    >
      {label ? (
        <div className="mb-2 text-[8px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </div>
      ) : null}
      {children}
    </div>
  );
}

function TopBar({ withSearch = true }: { withSearch?: boolean }) {
  return (
    <div className="flex items-center gap-2 border-b border-foreground/10 px-3 py-2">
      <div className="size-4 rounded bg-foreground/20" />
      <Bar className="h-2 w-14" />
      {withSearch ? <Bar className="ml-2 h-4 flex-1 bg-foreground/[0.06]" /> : <div className="flex-1" />}
      <div className="size-4 rounded-full bg-foreground/15" />
      <div className="size-4 rounded-full bg-foreground/15" />
    </div>
  );
}

// ── Screen definitions ────────────────────────────────────────────────────

type ScreenSize = "desktop" | "mobile";

type WireframeScreen = {
  id: string;
  title: string;
  caption: string;
  size: ScreenSize;
  render: () => ReactNode;
  // Per-page revision history, so a single screen can be regenerated in isolation.
  version: number;
  lastPrompt?: string;
};

const SCREEN_DIMENSIONS: Record<ScreenSize, { w: number; h: number }> = {
  desktop: { w: 360, h: 260 },
  mobile: { w: 168, h: 320 },
};

type BaseScreen = Omit<WireframeScreen, "version" | "lastPrompt">;

const BASE_SCREENS: BaseScreen[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    caption: "Account home · reorder-first",
    size: "desktop",
    render: () => (
      <div className="flex h-full flex-col">
        <TopBar />
        <div className="flex flex-1 gap-2.5 p-3">
          <div className="flex w-1/4 flex-col gap-2">
            <Bar className="h-3 bg-foreground/20" />
            <Bar className="h-2 w-3/4" />
            <Bar className="h-2 w-2/3" />
            <Bar className="h-2 w-3/4" />
            <Bar className="mt-auto h-7 bg-foreground/10" />
          </div>
          <div className="flex flex-1 flex-col gap-2.5">
            <Block label="Quick reorder">
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded bg-foreground/10" />
                ))}
              </div>
            </Block>
            <Block label="Recent orders" className="flex-1">
              <div className="space-y-1.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Bar className="h-2 flex-1" />
                    <Bar className="h-4 w-10 bg-foreground/10" />
                  </div>
                ))}
              </div>
            </Block>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "catalogue",
    title: "Catalogue",
    caption: "Browse + filters · inline account pricing",
    size: "desktop",
    render: () => (
      <div className="flex h-full flex-col">
        <TopBar />
        <div className="flex flex-1 gap-2.5 p-3">
          <Block label="Filters" className="w-1/4">
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className="size-2.5 rounded-sm border border-foreground/25" />
                  <Bar className="h-1.5 flex-1" />
                </div>
              ))}
            </div>
          </Block>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
              <Bar className="h-2 w-20 bg-foreground/20" />
              <Bar className="h-4 w-14 bg-foreground/10" />
            </div>
            <div className="grid flex-1 grid-cols-3 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-1 rounded border border-foreground/10 p-1.5">
                  <div className="flex-1 rounded bg-foreground/10" />
                  <Bar className="h-1.5 w-full" />
                  <Bar className="h-2 w-10 bg-foreground/20" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "product",
    title: "Product detail",
    caption: "Account price · branch stock · substitutes",
    size: "desktop",
    render: () => (
      <div className="flex h-full flex-col">
        <TopBar />
        <div className="flex flex-1 gap-3 p-3">
          <div className="w-2/5 rounded bg-foreground/10" />
          <div className="flex flex-1 flex-col gap-2">
            <Bar className="h-3 w-4/5 bg-foreground/20" />
            <TextLines lines={2} />
            <Block label="Account price" className="py-2">
              <Bar className="h-4 w-16 bg-foreground/25" />
            </Block>
            <Block label="Branch stock">
              <div className="flex gap-1.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Bar key={i} className="h-4 flex-1 bg-foreground/10" />
                ))}
              </div>
            </Block>
            <div className="mt-auto flex gap-2">
              <Bar className="h-7 flex-1 bg-foreground/20" />
              <Bar className="h-7 w-16 bg-foreground/10" />
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "cart",
    title: "Cart & approvals",
    caption: "Line pricing · approval routing",
    size: "desktop",
    render: () => (
      <div className="flex h-full flex-col">
        <TopBar withSearch={false} />
        <div className="flex flex-1 gap-2.5 p-3">
          <div className="flex flex-1 flex-col gap-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 rounded border border-foreground/10 p-1.5">
                <div className="size-7 rounded bg-foreground/10" />
                <div className="flex-1 space-y-1">
                  <Bar className="h-1.5 w-3/4" />
                  <Bar className="h-1.5 w-1/3" />
                </div>
                <Bar className="h-2 w-10 bg-foreground/20" />
              </div>
            ))}
          </div>
          <Block label="Summary" className="w-1/3">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Bar className="h-1.5 w-10" />
                <Bar className="h-1.5 w-8" />
              </div>
              <div className="flex justify-between">
                <Bar className="h-1.5 w-12" />
                <Bar className="h-1.5 w-8" />
              </div>
              <div className="rounded bg-foreground/[0.06] p-1.5">
                <Bar className="h-1.5 w-full bg-foreground/15" />
                <div className="mt-1 h-1 w-3/4 rounded-full bg-amber-500/40" />
              </div>
              <Bar className="mt-1 h-6 bg-foreground/20" />
            </div>
          </Block>
        </div>
      </div>
    ),
  },
  {
    id: "checkout",
    title: "Checkout",
    caption: "Pickup or deliver · confirmation",
    size: "desktop",
    render: () => (
      <div className="flex h-full flex-col">
        <TopBar withSearch={false} />
        <div className="flex flex-1 gap-2.5 p-3">
          <div className="flex flex-1 flex-col gap-2.5">
            <Block label="Fulfilment">
              <div className="flex gap-2">
                <div className="flex flex-1 items-center gap-1.5 rounded border border-foreground/20 p-1.5">
                  <div className="size-2.5 rounded-full border-2 border-foreground/30" />
                  <Bar className="h-1.5 flex-1" />
                </div>
                <div className="flex flex-1 items-center gap-1.5 rounded border border-dashed border-foreground/15 p-1.5">
                  <div className="size-2.5 rounded-full border border-foreground/20" />
                  <Bar className="h-1.5 flex-1" />
                </div>
              </div>
            </Block>
            <Block label="Delivery address" className="flex-1">
              <TextLines lines={3} />
            </Block>
          </div>
          <Block label="Order summary" className="w-1/3">
            <TextLines lines={4} />
            <Bar className="mt-2 h-6 bg-foreground/20" />
          </Block>
        </div>
      </div>
    ),
  },
  {
    id: "orders",
    title: "Orders & reorder",
    caption: "History · one-click reorder · approval queue",
    size: "desktop",
    render: () => (
      <div className="flex h-full flex-col">
        <TopBar />
        <div className="flex flex-1 flex-col gap-2 p-3">
          <div className="flex items-center justify-between">
            <Bar className="h-2 w-20 bg-foreground/20" />
            <div className="flex gap-1.5">
              <Bar className="h-4 w-12 bg-foreground/10" />
              <Bar className="h-4 w-12 bg-foreground/10" />
            </div>
          </div>
          <div className="flex-1 space-y-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 rounded border border-foreground/10 p-2">
                <Bar className="h-1.5 w-16" />
                <Bar className="h-1.5 w-12" />
                <div className={cn("h-3 w-12 rounded-full", i === 1 ? "bg-amber-500/30" : "bg-foreground/10")} />
                <Bar className="ml-auto h-4 w-14 bg-foreground/15" />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "m-product",
    title: "Mobile · Product",
    caption: "Branch stock surfaced higher",
    size: "mobile",
    render: () => (
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-foreground/10 px-2.5 py-2">
          <div className="size-3 rounded bg-foreground/20" />
          <Bar className="h-1.5 flex-1" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-2.5">
          <div className="h-20 rounded bg-foreground/10" />
          <Bar className="h-2 w-4/5 bg-foreground/20" />
          <Block label="Branch stock" className="py-1.5">
            <div className="flex gap-1">
              {Array.from({ length: 3 }).map((_, i) => (
                <Bar key={i} className="h-3 flex-1 bg-foreground/10" />
              ))}
            </div>
          </Block>
          <Block label="Account price" className="py-1.5">
            <Bar className="h-3 w-12 bg-foreground/25" />
          </Block>
          <TextLines lines={2} />
          <Bar className="mt-auto h-7 bg-foreground/20" />
        </div>
      </div>
    ),
  },
  {
    id: "m-cart",
    title: "Mobile · Cart",
    caption: "Approval status inline",
    size: "mobile",
    render: () => (
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-foreground/10 px-2.5 py-2">
          <div className="size-3 rounded bg-foreground/20" />
          <Bar className="h-1.5 w-16" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-2.5">
          <div className="rounded bg-amber-500/10 p-1.5 ring-1 ring-amber-500/25">
            <Bar className="h-1.5 w-3/4 bg-amber-500/40" />
          </div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 rounded border border-foreground/10 p-1.5">
              <div className="size-6 rounded bg-foreground/10" />
              <div className="flex-1 space-y-1">
                <Bar className="h-1.5 w-3/4" />
                <Bar className="h-1.5 w-1/2" />
              </div>
            </div>
          ))}
          <Block label="Total" className="mt-auto py-1.5">
            <div className="flex items-center justify-between">
              <Bar className="h-1.5 w-10" />
              <Bar className="h-2 w-10 bg-foreground/20" />
            </div>
          </Block>
          <Bar className="h-7 bg-foreground/20" />
        </div>
      </div>
    ),
  },
];

const INITIAL_SCREENS: WireframeScreen[] = BASE_SCREENS.map((screen) => ({
  ...screen,
  version: 1,
}));

// ── Canvas frame ───────────────────────────────────────────────────────────

function ScreenFrame({
  screen,
  isRegenerating,
  onOpen,
}: {
  screen: WireframeScreen;
  isRegenerating: boolean;
  onOpen: (screen: WireframeScreen) => void;
}) {
  const { w, h } = SCREEN_DIMENSIONS[screen.size];
  const SizeIcon = screen.size === "mobile" ? Smartphone : Monitor;
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => onOpen(screen)}
        title={`${screen.title} — click to enlarge`}
        className="group relative block overflow-hidden rounded-lg bg-card text-left shadow-sm ring-1 ring-foreground/15 transition-shadow hover:ring-2 hover:ring-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ width: w, height: h }}
      >
        {screen.render()}
        {screen.version > 1 && (
          <span className="absolute top-1.5 left-1.5 rounded-full bg-foreground/80 px-1.5 py-0.5 text-[8px] font-medium tabular-nums text-background">
            v{screen.version}
          </span>
        )}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-foreground/0 opacity-0 transition-all group-hover:bg-foreground/[0.04] group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-full bg-background/95 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm ring-1 ring-foreground/10">
            <Maximize2 className="size-3" />
            Enlarge
          </span>
        </span>
        {isRegenerating && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-background/70 backdrop-blur-sm">
            <Loader2 className="size-5 animate-spin text-foreground/70" />
            <span className="text-[10px] font-medium text-muted-foreground">Regenerating…</span>
          </span>
        )}
      </button>
      <div className="flex items-center gap-1.5 px-0.5" style={{ width: w }}>
        <SizeIcon className="size-3 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <div className="truncate text-[11px] font-medium leading-tight">{screen.title}</div>
          <div className="truncate text-[10px] leading-tight text-muted-foreground">
            {screen.caption}
          </div>
        </div>
      </div>
    </div>
  );
}

// Enlarged preview. Scales each fixed-size screen up so blocks read clearly,
// while preserving its desktop / mobile aspect ratio.
function ScreenLightbox({
  screen,
  isRegenerating,
  onRegenerate,
  canRegenerate,
}: {
  screen: WireframeScreen;
  isRegenerating: boolean;
  onRegenerate: (prompt: string) => void;
  canRegenerate: boolean;
}) {
  const { w, h } = SCREEN_DIMENSIONS[screen.size];
  const scale = screen.size === "mobile" ? 1.9 : 2.4;
  const SizeIcon = screen.size === "mobile" ? Smartphone : Monitor;
  const [prompt, setPrompt] = useState("");

  const submit = () => {
    const trimmed = prompt.trim();
    if (!trimmed || isRegenerating) return;
    onRegenerate(trimmed);
    setPrompt("");
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
      {/* Preview */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex w-full items-center gap-2">
          <SizeIcon className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <DialogTitle className="font-serif text-[16px] leading-tight">
              {screen.title}
            </DialogTitle>
            <DialogDescription className="text-[12px]">{screen.caption}</DialogDescription>
          </div>
          <span className="ml-auto flex items-center gap-1.5">
            <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground ring-1 ring-foreground/10">
              {screen.size}
            </span>
            <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground ring-1 ring-foreground/10">
              v{screen.version}
            </span>
          </span>
        </div>
        <div
          className="relative overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-foreground/15"
          style={{ width: w * scale, height: h * scale }}
        >
          <div
            className="origin-top-left"
            style={{ width: w, height: h, transform: `scale(${scale})` }}
          >
            {screen.render()}
          </div>
          {isRegenerating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 backdrop-blur-sm">
              <Loader2 className="size-6 animate-spin text-foreground/70" />
              <span className="text-[12px] font-medium text-muted-foreground">
                Regenerating this page…
              </span>
            </div>
          )}
        </div>
      </div>

      {canRegenerate ? (
        <div className="flex w-full flex-col gap-2.5 rounded-xl border bg-muted/30 p-3.5 sm:w-72">
        <div className="flex items-center gap-1.5">
          <Wand2 className="size-3.5 text-muted-foreground" />
          <span className="text-[12.5px] font-medium">Regenerate this page</span>
        </div>
        <p className="text-[11.5px] leading-relaxed text-muted-foreground">
          Describe the change you want. Only <span className="font-medium text-foreground">{screen.title}</span> is
          updated — the other pages stay as they are.
        </p>
        <Textarea
          rows={5}
          value={prompt}
          disabled={isRegenerating}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault();
              submit();
            }
          }}
          placeholder={`e.g. "Move branch stock above the price" or "Add a saved-lists section"`}
          className="resize-none bg-card text-[12.5px]"
        />
        {screen.lastPrompt ? (
          <p className="rounded-md bg-foreground/[0.04] px-2 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground/70">Last change · </span>
            {screen.lastPrompt}
          </p>
        ) : null}
        <Button
          size="sm"
          onClick={submit}
          disabled={isRegenerating || prompt.trim().length === 0}
          className="mt-auto"
        >
          {isRegenerating ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Regenerating…
            </>
          ) : (
            <>
              <Sparkles className="size-3.5" />
              Regenerate page
            </>
          )}
        </Button>
        <p className="text-center text-[10px] text-muted-foreground">⌘/Ctrl + Enter to submit</p>
      </div>
      ) : null}
    </div>
  );
}

export function WireframesDocument() {
  const session = useDemoSession();
  const canvasRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [screens, setScreens] = useState<WireframeScreen[]>(INITIAL_SCREENS);
  // Id of the screen currently being regenerated, or null when idle.
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  // Index of the screen shown in the lightbox, or null when closed.
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeScreen = activeIndex !== null ? screens[activeIndex] : null;

  const showPrev = useCallback(
    () => setActiveIndex((i) => (i === null ? i : (i - 1 + screens.length) % screens.length)),
    [screens.length]
  );
  const showNext = useCallback(
    () => setActiveIndex((i) => (i === null ? i : (i + 1) % screens.length)),
    [screens.length]
  );

  // Regenerate a single page in isolation. In the prototype this simulates an
  // async model call and bumps only the targeted screen's version + last prompt.
  const regenerateScreen = (screenId: string, prompt: string) => {
    setRegeneratingId(screenId);
    window.setTimeout(() => {
      setScreens((current) =>
        current.map((screen) =>
          screen.id === screenId
            ? { ...screen, version: screen.version + 1, lastPrompt: prompt }
            : screen
        )
      );
      setRegeneratingId(null);
    }, 1400);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, showPrev, showNext]);

  const fitIntoView = () => {
    const canvas = canvasRef.current;
    const content = contentRef.current;
    if (!canvas || !content) {
      setZoom(1);
      return;
    }
    const styles = window.getComputedStyle(canvas);
    const paddingX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
    const paddingY = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    const availableWidth = canvas.clientWidth - paddingX;
    const availableHeight = canvas.clientHeight - paddingY;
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

  const toggleFullscreen = () => {
    const frame = document.getElementById("wireframe-canvas-frame");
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

  // Fit the full set into view on first paint.
  useEffect(() => {
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => fitIntoView())
    );
  }, []);

  return (
    <Card className="gap-0 overflow-hidden p-0">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-muted/30 px-4 py-3">
        <div className="mr-2">
          <div className="text-[13px] font-medium">Northwind Traders — Wireframes</div>
          <div className="text-[11.5px] text-muted-foreground">
            Low-fidelity screens · {screens.length} pages · zoom and pan the canvas to inspect any block
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="flex items-center gap-1.5 rounded-lg bg-foreground/[0.06] px-2.5 py-1 ring-1 ring-foreground/10">
            <Monitor className="size-3 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">
              {screens.filter((s) => s.size === "desktop").length} desktop
            </span>
          </span>
          <span className="flex items-center gap-1.5 rounded-lg bg-foreground/[0.06] px-2.5 py-1 ring-1 ring-foreground/10">
            <Smartphone className="size-3 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">
              {screens.filter((s) => s.size === "mobile").length} mobile
            </span>
          </span>
        </div>
      </div>

      {/* Canvas */}
      <div
        id="wireframe-canvas-frame"
        className="relative flex flex-col bg-background [&:fullscreen]:h-screen [&:fullscreen]:w-screen [&:fullscreen]:bg-background"
      >
        {isFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Exit fullscreen"
            title="Exit fullscreen"
            className="absolute top-3 right-3 z-50 inline-flex size-9 items-center justify-center rounded-full border bg-background/95 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted hover:text-foreground"
          >
            <Minimize2 className="size-4" />
          </button>
        )}
        <div className="absolute bottom-3 right-3 z-50 flex w-fit items-center gap-1 rounded-lg border bg-background/95 p-1 shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.3, Number((value - 0.1).toFixed(2))))}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Zoom out"
          >
            <Minus className="size-4" />
          </button>
          <label className="sr-only" htmlFor="wireframe-zoom">
            Zoom percentage
          </label>
          <input
            id="wireframe-zoom"
            value={Math.round(zoom * 100)}
            onChange={(event) => {
              const nextValue = Number(event.target.value);
              if (Number.isNaN(nextValue)) return;
              setZoom(Math.min(200, Math.max(30, nextValue)) / 100);
            }}
            className="h-8 w-12 rounded-md border bg-background px-1.5 text-center text-[11px] text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            inputMode="numeric"
            aria-label="Zoom percentage"
          />
          <span className="-ml-1 text-[11px] text-muted-foreground">%</span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(2, Number((value + 0.1).toFixed(2))))}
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
            onClick={fitIntoView}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="View all"
          >
            <Maximize2 className="size-4" />
            <span className="sr-only">View all</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Expand className="size-4" />}
          </button>
        </div>

        <div
          ref={canvasRef}
          className={cn(
            "min-h-0 flex-1 overflow-auto bg-muted/40 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] p-10 [background-size:18px_18px]",
            !isFullscreen && "h-[70vh] flex-none"
          )}
        >
          <div
            ref={contentRef}
            className="grid w-max origin-top-left grid-cols-3 items-start gap-x-8 gap-y-9 transition-transform"
            style={{ transform: `scale(${zoom})` }}
          >
            {screens.map((screen, index) => (
              <ScreenFrame
                key={screen.id}
                screen={screen}
                isRegenerating={regeneratingId === screen.id}
                onOpen={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox preview */}
      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent
          showCloseButton
          className="w-auto max-w-[calc(100%-2rem)] p-5 sm:max-w-none"
        >
          {activeScreen ? (
            <ScreenLightbox
              key={activeScreen.id}
              screen={activeScreen}
              isRegenerating={regeneratingId === activeScreen.id}
              onRegenerate={(prompt) => regenerateScreen(activeScreen.id, prompt)}
              canRegenerate={session.canEdit}
            />
          ) : null}
          {/* Prev / next navigation */}
          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous screen"
            className="absolute top-1/2 -left-3 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground sm:flex"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={showNext}
            aria-label="Next screen"
            className="absolute top-1/2 -right-3 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground sm:flex"
          >
            <ChevronRight className="size-4" />
          </button>
          <div className="flex items-center justify-center gap-1.5">
            {screens.map((screen, index) => (
              <button
                key={screen.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View ${screen.title}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === activeIndex
                    ? "w-5 bg-foreground/60"
                    : "w-1.5 bg-foreground/20 hover:bg-foreground/40"
                )}
              />
            ))}
          </div>
          <DialogClose className="sr-only">Close</DialogClose>
        </DialogContent>
      </Dialog>

      {/* Attribution */}
      <div className="flex flex-wrap items-center gap-3 border-t px-4 py-2.5">
        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
          <Sparkles className="mr-0.5 size-3" />
          AI
        </Badge>
        <p className="flex-1 text-[11.5px] text-muted-foreground">
          Generated from the approved information architecture, sitemap and prioritised user
          journeys. Adjustments requested · v2.
        </p>
        <EditOnly>
          <Button variant="outline" size="sm">
            Regenerate
          </Button>
        </EditOnly>
      </div>
    </Card>
  );
}
