"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Heart, Star } from "lucide-react";

import type { FoundationPreview } from "@/lib/project-v2";

// Base time each preview spends in its skeleton state before revealing, plus a
// small per-card stagger so a grid of foundation cards cascades in rather than
// snapping in all at once. Capped so later cards still load promptly.
const PREVIEW_LOAD_BASE_MS = 220;
const PREVIEW_LOAD_STAGGER_MS = 70;
const PREVIEW_LOAD_MAX_MS = 760;

function usePreviewLoading(index: number) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      setLoaded(true);
      return;
    }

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

// Skeleton roughly echoing each preview's shape so the pending state reads as
// forthcoming content rather than an empty box.
function PreviewSkeleton({ kind }: { kind: FoundationPreview["kind"] }) {
  if (kind === "tokens") {
    return (
      <div
        className="grid grid-cols-2 gap-px overflow-hidden rounded-md"
        aria-hidden
      >
        <div className="grid grid-rows-[1fr_34px] gap-px">
          <span className="surface-preview-skeleton h-[70px] rounded-md" />
          <div className="grid grid-cols-4 gap-px">
            <span className="surface-preview-skeleton rounded-md" />
            <span className="surface-preview-skeleton rounded-md" />
            <span className="surface-preview-skeleton rounded-md" />
            <span className="surface-preview-skeleton rounded-md" />
          </div>
        </div>
        <div className="grid grid-rows-2 gap-px">
          <span className="surface-preview-skeleton rounded-md" />
          <span className="surface-preview-skeleton rounded-md" />
        </div>
      </div>
    );
  }

  if (kind === "sheets") {
    return (
      <div
        className="grid h-full grid-cols-2 grid-rows-4 gap-px overflow-hidden rounded-xl border border-[#EFEEED] bg-[#F1F0EC]"
        aria-hidden
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col justify-center gap-1 bg-[#FCFCFD] px-2.5 py-1.5"
          >
            <span className="surface-preview-skeleton block h-2 w-2/5 rounded-full" />
            <span className="surface-preview-skeleton block h-1.5 w-4/5 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (kind === "components") {
    return (
      <div className="space-y-2.5 rounded-xl bg-[#F6F1E9] p-3" aria-hidden>
        <div className="flex flex-wrap items-center gap-2">
          <span className="surface-preview-skeleton h-8 w-28 rounded-full" />
          <span className="surface-preview-skeleton h-8 w-24 rounded-full" />
          <span className="surface-preview-skeleton h-5 w-16 rounded-full" />
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[#E3D9C9] bg-white p-2.5">
          <span className="surface-preview-skeleton size-12 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <span className="surface-preview-skeleton block h-2 w-1/3 rounded-full" />
            <span className="surface-preview-skeleton block h-2.5 w-3/4 rounded-full" />
            <span className="surface-preview-skeleton block h-2 w-1/2 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-xl border border-[#EFEEED] bg-[#FCFCFD]"
      aria-hidden
    >
      <div className="flex-1 space-y-1.5 px-3.5 py-3 pt-3.5">
        <span className="surface-preview-skeleton block h-2.5 w-2/3 rounded-full" />
        <span className="surface-preview-skeleton block h-2 w-full rounded-full" />
        <span className="surface-preview-skeleton block h-2 w-5/6 rounded-full" />
      </div>
    </div>
  );
}

// Extracts a clean, human-readable family name from a resolved CSS font-family
// value (e.g. `"Georgia, serif"` -> `"Georgia"`, `var(--font-outfit)` fallbacks
// resolve to the actual face). Quotes and the generic fallback are stripped.
function cleanFontName(value: string, fallback: string) {
  const first = value.split(",")[0]?.trim().replace(/['"]/g, "");
  if (!first || first.startsWith("var(")) return fallback;
  const generics = new Set([
    "serif",
    "sans-serif",
    "monospace",
    "system-ui",
    "ui-sans-serif",
    "ui-serif",
    "ui-monospace",
  ]);
  if (generics.has(first.toLowerCase())) return fallback;
  return first;
}

// Resolves any CSS colour value (custom property, oklch, named, etc.) to a
// `#rrggbb` string by letting the browser compute it on a throwaway element.
function resolveHex(value: string, probe: HTMLElement): string | null {
  probe.style.color = "";
  probe.style.color = value;
  const computed = getComputedStyle(probe).color;
  const match = computed.match(/\d+(\.\d+)?/g);
  if (!match || match.length < 3) return null;
  const [r, g, b] = match.map((n) => Math.round(Number(n)));
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function useResolvedHex(values: string[]) {
  const key = values.join("|");
  const [hexes, setHexes] = useState<(string | null)[]>(() =>
    values.map(() => null)
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const probe = document.createElement("span");
    probe.style.display = "none";
    document.body.appendChild(probe);
    setHexes(values.map((value) => resolveHex(value, probe)));
    probe.remove();
    // `key` captures the value list; values is stable per render for that key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return hexes;
}

function useFontFamilies() {
  const [fonts, setFonts] = useState({ heading: "Heading", body: "Body" });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const styles = getComputedStyle(document.documentElement);
    const heading = cleanFontName(
      styles.getPropertyValue("--font-serif"),
      "Sans"
    );
    const body = cleanFontName(styles.getPropertyValue("--font-sans"), "Sans");
    setFonts({ heading, body });
  }, []);

  return fonts;
}

// Relative luminance check so on-swatch labels stay legible whether the
// underlying token resolves to a light or dark fill. Used when the preview is
// driven by explicit page hex values rather than paired on-colour tokens.
function readableOn(value: string): string {
  const match = value.startsWith("#") ? value : null;
  if (!match) return "var(--foreground)";
  const hex = match.slice(1);
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return luminance > 0.5 ? "#2C261F" : "#F6F1E9";
}

function TokensBento({
  swatches,
  primaryHex: pageHex,
  headingFont,
  bodyFont,
}: {
  swatches: { name: string; value: string }[];
  primaryHex?: string;
  headingFont?: string;
  bodyFont?: string;
}) {
  const resolvedFonts = useFontFamilies();
  const byName = (name: string) =>
    swatches.find((swatch) => swatch.name === name)?.value;

  const primary = byName("Primary") ?? "var(--primary)";
  const accent = byName("Accent") ?? "var(--accent)";
  const muted = byName("Muted") ?? "var(--muted)";
  const foreground = byName("Foreground") ?? "var(--foreground)";
  const border = byName("Border") ?? "var(--border)";

  // When the preview carries the page's own values, mirror them directly;
  // otherwise resolve the app CSS variables at runtime.
  const usePageValues = Boolean(pageHex || headingFont || bodyFont);
  const [resolvedPrimaryHex] = useResolvedHex([primary]);
  const primaryHex = pageHex ?? resolvedPrimaryHex;
  const fonts = usePageValues
    ? {
        heading: headingFont ?? resolvedFonts.heading,
        body: bodyFont ?? resolvedFonts.body,
      }
    : resolvedFonts;

  const smallTokens = usePageValues
    ? [
        { name: "Accent", value: accent, on: readableOn(accent) },
        { name: "Muted", value: muted, on: readableOn(muted) },
        { name: "Fg", value: foreground, on: readableOn(foreground) },
        { name: "Border", value: border, on: readableOn(border) },
      ]
    : [
        { name: "Accent", value: accent, on: "var(--accent-foreground)" },
        { name: "Muted", value: muted, on: "var(--foreground)" },
        { name: "Fg", value: foreground, on: "var(--background)" },
        { name: "Border", value: border, on: "var(--foreground)" },
      ];
  const primaryOn = usePageValues ? readableOn(primary) : "var(--primary-foreground)";

  // Two-column bento: colours on the left, typography on the right. A single
  // border-coloured background shows through the 1px gaps so every cell reads as
  // one continuous panel rather than scattered chips.
  return (
    <div className="grid h-full grid-cols-2 gap-px overflow-hidden rounded-md bg-border">
      {/* Left column — colour system. */}
      <div className="grid grid-rows-[1fr_34px] gap-px bg-border">
        {/* Primary, drenched, doubling as a contrast check for on-colour text. */}
        <div
          className="flex flex-col justify-between p-2.5"
          style={{ backgroundColor: primary }}
        >
          <span
            className="font-mono text-[14px] leading-none tracking-tight tabular-nums"
            style={{ color: primaryOn }}
          >
            {primaryHex ?? ""}
          </span>
          <span
            className="text-[10px] font-medium uppercase tracking-[0.12em]"
            style={{ color: primaryOn, opacity: 0.85 }}
          >
            Primary
          </span>
        </div>

        {/* Remaining semantic tokens as an even strip. */}
        <div className="grid grid-cols-4 gap-px bg-border">
          {smallTokens.map((token) => (
            <div
              key={token.name}
              className="flex items-end p-1.5"
              style={{ backgroundColor: token.value }}
            >
              <span
                className="text-[9px] font-medium leading-none"
                style={{ color: token.on, opacity: 0.85 }}
              >
                {token.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right column — typography. Primary (heading) and secondary (body) fonts. */}
      <div className="grid grid-rows-2 gap-px bg-border">
        <div className="flex flex-col justify-center gap-1 bg-background px-2.5 py-2">
          <span className="font-serif text-[22px] font-medium leading-none tracking-tight text-foreground">
            Ag
          </span>
          <span className="truncate text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {fonts.heading} · Heading
          </span>
        </div>
        <div className="flex flex-col justify-center gap-1 bg-background px-2.5 py-2">
          <span className="font-sans text-[15px] leading-none text-foreground">
            Aa Bb Cc
          </span>
          <span className="truncate text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {fonts.body} · Body
          </span>
        </div>
      </div>
    </div>
  );
}

// Warm "Meridian Kitchenware" palette, mirrored from the Design System page
// (meridian-design-system-catalog.tsx) so this preview reads as the project's
// own system rather than the green tbn-os app chrome.
const MERIDIAN = {
  page: "#F6F1E9",
  surface: "#FFFFFF",
  surfaceMuted: "#EFE7DA",
  ink: "#2C261F",
  inkSoft: "#6B6155",
  inkFaint: "#9B9081",
  line: "#E3D9C9",
  accent: "#B07B3E",
  accentInk: "#FFFFFF",
  positive: "#4E7C4A",
  warning: "#A9721C",
} as const;

function MeridianStockChip({
  stock,
}: {
  stock: "in" | "low";
}) {
  const map = {
    in: { label: "In stock", color: MERIDIAN.positive },
    low: { label: "Low stock", color: MERIDIAN.warning },
  } as const;
  const item = map[stock];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none"
      style={{ color: item.color, backgroundColor: `${item.color}1A` }}
    >
      <span className="size-1 rounded-full" style={{ backgroundColor: item.color }} />
      {item.label}
    </span>
  );
}

// Decorative Meridian specimens echoing the live page: a brass pill button, a
// hairline ghost button, stock-state chips, and a compact product card. The
// whole foundation card is a link, so this is inert (pointer-events-none, out
// of the a11y tree and tab order).
function ComponentsShowcase() {
  return (
    <div
      className="pointer-events-none flex h-full select-none flex-col rounded-xl p-3"
      style={{ backgroundColor: MERIDIAN.page }}
      aria-hidden
      tabIndex={-1}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium"
          style={{ backgroundColor: MERIDIAN.accent, color: MERIDIAN.accentInk }}
        >
          Add to order
          <ArrowRight className="size-3.5" />
        </span>
        <span
          className="inline-flex h-8 items-center rounded-full px-3.5 text-[12px] font-medium"
          style={{
            backgroundColor: "transparent",
            color: MERIDIAN.ink,
            border: `1px solid ${MERIDIAN.line}`,
          }}
        >
          Save for later
        </span>
        <MeridianStockChip stock="in" />
        <MeridianStockChip stock="low" />
      </div>

      <div
        className="mt-2.5 flex flex-1 items-center gap-3 rounded-xl p-2.5"
        style={{ backgroundColor: MERIDIAN.surface, border: `1px solid ${MERIDIAN.line}` }}
      >
        <div className="relative shrink-0">
          <span
            className="flex size-12 items-center justify-center rounded-lg"
            style={{ backgroundColor: MERIDIAN.surfaceMuted }}
          >
            <Star className="size-5" style={{ color: MERIDIAN.accent }} fill={MERIDIAN.accent} />
          </span>
          <span
            className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full"
            style={{ backgroundColor: MERIDIAN.surface, color: MERIDIAN.inkSoft, border: `1px solid ${MERIDIAN.line}` }}
          >
            <Heart className="size-2.5" />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <span
            className="text-[9px] font-medium uppercase tracking-[0.1em]"
            style={{ color: MERIDIAN.inkFaint }}
          >
            Tableware
          </span>
          <p
            className="truncate text-[12px] font-medium leading-tight"
            style={{ color: MERIDIAN.ink }}
          >
            Hawthorne Stoneware Plate
          </p>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="text-[12px] font-semibold" style={{ color: MERIDIAN.ink }}>
              $14.20
            </span>
            <span className="text-[10px] line-through" style={{ color: MERIDIAN.inkFaint }}>
              RRP $32.00
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Preview of the context sheets: a single panel listing every sheet as a
// one-line entry, arranged in a 2-column grid so the full document set reads at
// a glance. Hairline separators between cells keep it as one consolidated block
// rather than a scatter of cards.
function SheetsPreview({
  sheets,
}: {
  total: number;
  sheets: { title: string; meta: string }[];
}) {
  return (
    <div className="grid h-full grid-cols-2 grid-rows-4 gap-px overflow-hidden rounded-xl border border-[#EFEEED] bg-[#F1F0EC]">
      {sheets.map((sheet) => (
        <div
          key={sheet.title}
          className="flex min-w-0 flex-col justify-center gap-0.5 bg-[#FCFCFD] px-2.5 py-1.5"
        >
          <p className="truncate text-[11px] font-medium leading-tight text-foreground">
            {sheet.title}
          </p>
          <p className="truncate text-[9.5px] leading-tight text-muted-foreground">
            {sheet.meta}
          </p>
        </div>
      ))}
    </div>
  );
}

function PreviewContent({ preview }: { preview: FoundationPreview }) {
  if (preview.kind === "tokens") {
    return (
      <TokensBento
        swatches={preview.swatches}
        primaryHex={preview.primaryHex}
        headingFont={preview.headingFont}
        bodyFont={preview.bodyFont}
      />
    );
  }

  if (preview.kind === "components") {
    return <ComponentsShowcase />;
  }

  if (preview.kind === "sheets") {
    return <SheetsPreview total={preview.total} sheets={preview.sheets} />;
  }

  if (preview.kind === "personas") {
    return <PersonasSummary personas={preview.personas} />;
  }

  return (
    <SummaryDocument
      text={preview.text}
      goal={preview.goal}
      opportunities={preview.opportunities}
    />
  );
}

// Persona summary specimen: three compact blocks, each with an avatar, name and
// role, plus the persona's defining quote — a richer stand-in for the personas
// foundation artifact than a flat text excerpt.
function PersonasSummary({
  personas,
}: {
  personas: {
    name: string;
    role: string;
    image: string;
    accent: string;
    quote: string;
  }[];
}) {
  return (
    <div className="grid h-full grid-cols-3 gap-px overflow-hidden rounded-xl border border-[#EFEEED] bg-[#F1F0EC]">
      {personas.map((persona) => (
        <div
          key={persona.name}
          className="flex min-w-0 flex-col items-center gap-2.5 bg-[#FCFCFD] px-3 pb-3 pt-4 text-center"
        >
          <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-[#F1F0EC]">
            <Image
              src={persona.image}
              alt={persona.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </span>
          <p className="w-full truncate text-[12px] font-medium leading-tight text-foreground">
            {persona.name}
          </p>
          <blockquote className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <p className="text-[11px] leading-snug text-foreground/70">
              <span
                className="mr-0.5 align-[-0.15em] font-serif text-base leading-none"
                style={{ color: persona.accent }}
                aria-hidden
              >
                &ldquo;
              </span>
              {persona.quote}
            </p>
          </blockquote>
        </div>
      ))}
    </div>
  );
}

// Labelled column for the structured summary layout (Goal / Opportunities).
function SummaryColumn({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="text-[9px] font-medium uppercase tracking-[0.12em] text-muted-foreground/70">
        {label}
      </span>
      <p className="text-[12px] leading-relaxed text-foreground/80">{text}</p>
    </div>
  );
}

// Editorial "document excerpt" specimen for summary-kind previews. Fills the
// available card height so summary cards line up with richer previews in the
// same row. When `goal`/`opportunities` are supplied it renders a two-column
// structured layout; otherwise it falls back to a lead + body excerpt.
function SummaryDocument({
  text,
  goal,
  opportunities,
}: {
  text: string;
  goal?: string;
  opportunities?: string;
}) {
  const structured = Boolean(goal && opportunities);

  // Lift the opening clause (up to the first colon) as a lead line so the
  // fallback excerpt has a clear focal point instead of a flat block.
  const colon = text.indexOf(":");
  const lead = colon > -1 ? text.slice(0, colon + 1) : null;
  const body = colon > -1 ? text.slice(colon + 1).trim() : text;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#EFEEED] bg-[#FCFCFD]">
      {structured ? (
        <div className="flex flex-1 gap-3 px-3.5 py-3 pt-3.5">
          <SummaryColumn label="Goal" text={goal!} />
          <span className="w-px shrink-0 self-stretch bg-[#F1F0EC]" />
          <SummaryColumn label="Opportunities" text={opportunities!} />
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-1.5 px-3.5 py-3 pt-3.5">
          {lead ? (
            <p className="text-[12.5px] font-medium leading-snug text-foreground">
              {lead}
            </p>
          ) : null}
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            {body}
          </p>
        </div>
      )}
    </div>
  );
}

export function FoundationArtifactPreview({
  preview,
  index = 0,
}: {
  preview: FoundationPreview;
  index?: number;
}) {
  const loaded = usePreviewLoading(index);

  if (!loaded) {
    return (
      <div className="flex flex-1 flex-col">
        <PreviewSkeleton kind={preview.kind} />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col animate-surface-preview-reveal">
      <PreviewContent preview={preview} />
    </div>
  );
}
