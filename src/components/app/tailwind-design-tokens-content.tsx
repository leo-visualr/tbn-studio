"use client";

import { Card } from "@/components/ui/card";
import { TailwindStandardsExplorer } from "@/components/app/tailwind-standards-explorer";

// Meridian Kitchenware — a warm editorial wholesale system. These tokens mirror
// the palette, typography and shape language used by the high-fidelity Meridian
// storefront surfaces (stone / cream backgrounds, a brass-terracotta accent and
// a deep clay ink). Swatches render the real hex values via inline styles so
// the tokens page reads as the project's own design system.

const BRAND_COLOURS = [
  {
    label: "Brass",
    value: "#B07B3E",
    token: "--color-accent",
    utility: "Primary action · accent",
    bg: "#B07B3E",
    fg: "#FFFFFF",
  },
  {
    label: "Clay",
    value: "#2C261F",
    token: "--color-ink",
    utility: "Headings · ink",
    bg: "#2C261F",
    fg: "#F6F1E9",
  },
  {
    label: "Cream",
    value: "#F6F1E9",
    token: "--color-page",
    utility: "Page background",
    bg: "#F6F1E9",
    fg: "#2C261F",
  },
] as const;

const COLOR_SWATCHES = [
  { label: "Page", value: "#F6F1E9", token: "--color-page", utility: "bg-page", fg: "#2C261F", bordered: true },
  { label: "Surface", value: "#FFFFFF", token: "--color-surface", utility: "bg-surface", fg: "#2C261F", bordered: true },
  { label: "Surface muted", value: "#EFE7DA", token: "--color-surface-muted", utility: "bg-surface-muted", fg: "#2C261F" },
  { label: "Ink", value: "#2C261F", token: "--color-ink", utility: "text-ink", fg: "#F6F1E9" },
  { label: "Ink soft", value: "#6B6155", token: "--color-ink-soft", utility: "text-ink-soft", fg: "#F6F1E9" },
  { label: "Ink faint", value: "#9B9081", token: "--color-ink-faint", utility: "text-ink-faint", fg: "#F6F1E9" },
  { label: "Accent", value: "#B07B3E", token: "--color-accent", utility: "bg-accent", fg: "#FFFFFF" },
  { label: "Accent soft", value: "#EDE1CF", token: "--color-accent-soft", utility: "bg-accent-soft", fg: "#B07B3E" },
  { label: "Line", value: "#E3D9C9", token: "--color-line", utility: "border-line", fg: "#6B6155" },
  { label: "Accent ink", value: "#FFFFFF", token: "--color-accent-ink", utility: "text-accent-ink", fg: "#2C261F", bordered: true },
] as const;

// Stock / status colours — the same in / low / out semantics the storefront
// surfaces use for availability chips and order warnings.
const STATE_SWATCHES = [
  { label: "Positive · In stock", value: "#4E7C4A", token: "--color-positive", utility: "In stock · success", fg: "#FFFFFF" },
  { label: "Warning · Low stock", value: "#A9721C", token: "--color-warning", utility: "Low stock · caution", fg: "#FFFFFF" },
  { label: "Danger · Out of stock", value: "#B4493B", token: "--color-danger", utility: "Out of stock · error", fg: "#FFFFFF" },
] as const;

// The matching dark theme used when the storefront renders in dark mode.
const DARK_SWATCHES = [
  ["Page", "#1A1714", "--color-page"],
  ["Surface", "#221E1A", "--color-surface"],
  ["Ink", "#F4EFE7", "--color-ink"],
  ["Accent", "#C98A4B", "--color-accent"],
  ["Line", "#3A332C", "--color-line"],
] as const;

const FONT_FAMILY_SAMPLES = [
  {
    label: "Serif / Display",
    family: "Newsreader",
    token: "--font-serif",
    utility: "title-serif",
    stack: "Newsreader, Georgia, serif",
    sample: "Beautiful things, built for the trade.",
    className: "title-serif",
  },
  {
    label: "Sans / UI",
    family: "Inter",
    token: "--font-sans",
    utility: "font-sans",
    stack: "Inter, system-ui, sans-serif",
    sample: "Trade pricing, controls and dense product UI.",
    className: "font-sans",
  },
  {
    label: "Mono / Spec",
    family: "Geist Mono",
    token: "--font-mono",
    utility: "font-mono",
    stack: "Geist Mono, monospace",
    sample: "SKU MK-TBL-0142 · $14.20",
    className: "font-mono",
  },
] as const;

const TYPOGRAPHY_SAMPLES = [
  {
    label: "Hero",
    utility: "title-serif text-6xl",
    sample: "The Autumn Table",
    className: "title-serif text-4xl tracking-tight",
    color: "#2C261F",
  },
  {
    label: "Section",
    utility: "title-serif text-2xl",
    sample: "Shop by category",
    className: "title-serif text-2xl",
    color: "#2C261F",
  },
  {
    label: "Eyebrow",
    utility: "uppercase tracking-[0.16em] text-accent",
    sample: "New season",
    className: "text-[12px] font-semibold uppercase tracking-[0.16em]",
    color: "#B07B3E",
  },
  {
    label: "Body",
    utility: "text-sm leading-relaxed text-ink-soft",
    sample:
      "Wholesale kitchenware & homewares with retail-ready presentation, transparent trade pricing and pallet logistics.",
    className: "max-w-2xl text-sm leading-relaxed",
    color: "#6B6155",
  },
  {
    label: "Label",
    utility: "text-xs uppercase tracking-[0.1em] text-ink-faint",
    sample: "Tableware · Carton of 12",
    className: "text-xs uppercase tracking-[0.1em]",
    color: "#9B9081",
  },
  {
    label: "Price",
    utility: "font-mono tabular-nums",
    sample: "$14.20 · RRP $32.00",
    className: "font-mono text-[15px] tabular-nums",
    color: "#2C261F",
  },
] as const;

// Meridian uses a generous, soft radius scale — from chip corners up to the
// pill buttons and rounded hero frames seen across the storefront.
const RADIUS_SAMPLES = [
  ["Chip", "--radius-sm", "8px", "rounded-lg"],
  ["Card", "--radius-md", "16px", "rounded-2xl"],
  ["Panel", "--radius-lg", "22px", "rounded-3xl"],
  ["Hero", "--radius-xl", "30px", "rounded-[30px]"],
  ["Pill", "--radius-full", "999px", "rounded-full"],
] as const;

function MeridianWordmark({
  accent,
  ink,
  size = 30,
}: {
  accent: string;
  ink: string;
  size?: number;
}) {
  return (
    <div className="flex items-center gap-2.5" style={{ color: ink }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <circle cx="16" cy="16" r="15" stroke={accent} strokeWidth="1.5" />
        <path
          d="M8 21V11l8 7 8-7v10"
          stroke={accent}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="title-serif"
        style={{ fontSize: size * 0.92, letterSpacing: "-0.01em", lineHeight: 1 }}
      >
        Meridian
      </span>
    </div>
  );
}

export function TailwindDesignTokensContent() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="gap-5 p-5 ring-[#EFEEED]">
          <div>
            <h2 className="font-sans text-lg/7 font-semibold">Logo</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div
              className="flex min-h-40 items-center justify-center rounded-2xl border"
              style={{ backgroundColor: "#F6F1E9", borderColor: "#E3D9C9" }}
            >
              <MeridianWordmark accent="#B07B3E" ink="#2C261F" />
            </div>
            <div
              className="flex min-h-40 items-center justify-center rounded-2xl border"
              style={{ backgroundColor: "#2C261F", borderColor: "#2C261F" }}
            >
              <MeridianWordmark accent="#C98A4B" ink="#F6F1E9" />
            </div>
          </div>
        </Card>

        <Card className="gap-5 p-5 ring-[#EFEEED]">
          <div>
            <h2 className="font-sans text-lg/7 font-semibold">Brand colours</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {BRAND_COLOURS.map((brand) => (
              <div
                key={brand.token}
                className="flex min-h-40 flex-col justify-between rounded-2xl border p-4"
                style={{ backgroundColor: brand.bg, color: brand.fg, borderColor: "#E3D9C9" }}
              >
                <span className="text-[11px] font-medium uppercase tracking-wide opacity-90">
                  {brand.label}
                </span>
                <div>
                  <div className="font-mono text-[15px] leading-none">{brand.value}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] opacity-90">
                    <code>{brand.token}</code>
                    <span>{brand.utility}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="gap-5 p-5 ring-[#EFEEED]">
        <div>
          <h2 className="font-sans text-lg/7 font-semibold">Semantic colour tokens</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {COLOR_SWATCHES.map((swatch) => (
            <div
              key={swatch.token}
              className="overflow-hidden rounded-2xl border"
              style={{ borderColor: "#E3D9C9" }}
            >
              <div
                className="flex h-24 items-end p-3"
                style={{
                  backgroundColor: swatch.value,
                  boxShadow:
                    "bordered" in swatch && swatch.bordered
                      ? "inset 0 0 0 1px #E3D9C9"
                      : undefined,
                }}
              >
                <span className="text-[12px] font-medium" style={{ color: swatch.fg }}>
                  {swatch.label}
                </span>
              </div>
              <div className="space-y-1 p-3 text-[11.5px]" style={{ backgroundColor: "#FFFFFF" }}>
                <code className="block" style={{ color: "#9B9081" }}>{swatch.token}</code>
                <code className="block font-medium" style={{ color: "#2C261F" }}>{swatch.utility}</code>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <Card className="gap-5 p-5 ring-[#EFEEED]">
          <div>
            <h2 className="font-sans text-lg/7 font-semibold">Type scale and text roles</h2>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {FONT_FAMILY_SAMPLES.map((font) => (
              <div
                key={font.token}
                className="rounded-2xl border p-3"
                style={{ backgroundColor: "#FBF7F0", borderColor: "#E3D9C9" }}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-medium" style={{ color: "#6B6155" }}>{font.label}</div>
                    <div className="mt-0.5 text-[15px] font-medium" style={{ color: "#2C261F" }}>{font.family}</div>
                  </div>
                  <code
                    className="rounded-md px-2 py-1 text-[11px]"
                    style={{ backgroundColor: "#FFFFFF", color: "#6B6155" }}
                  >
                    {font.utility}
                  </code>
                </div>
                <p className={`${font.className} text-[20px] leading-snug`} style={{ color: "#2C261F" }}>
                  {font.sample}
                </p>
                <div className="mt-3 space-y-1 text-[11.5px]" style={{ color: "#9B9081" }}>
                  <code className="block">{font.token}</code>
                  <span className="block">{font.stack}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="divide-y rounded-2xl border" style={{ borderColor: "#E3D9C9" }}>
            {TYPOGRAPHY_SAMPLES.map((sample) => (
              <div
                key={sample.label}
                className="grid gap-3 p-4 md:grid-cols-[120px_1fr_220px]"
                style={{ borderColor: "#E3D9C9" }}
              >
                <div className="text-[12px] font-medium" style={{ color: "#9B9081" }}>{sample.label}</div>
                <div className={sample.className} style={{ color: sample.color }}>{sample.sample}</div>
                <code className="text-[11.5px] leading-relaxed" style={{ color: "#9B9081" }}>
                  {sample.utility}
                </code>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-4 p-5 ring-[#EFEEED]">
          <div>
            <h2 className="font-sans text-lg/7 font-semibold">Radius scale</h2>
          </div>
          <div className="space-y-3">
            {RADIUS_SAMPLES.map(([label, token, value, utility]) => (
              <div key={token} className="grid grid-cols-[64px_1fr] items-center gap-3">
                <div
                  className="h-12 border"
                  style={{ backgroundColor: "#EFE7DA", borderColor: "#E3D9C9", borderRadius: value }}
                />
                <div className="min-w-0 text-[12px]">
                  <div className="font-medium" style={{ color: "#2C261F" }}>{label} · {value}</div>
                  <code className="block truncate" style={{ color: "#9B9081" }}>{token}</code>
                  <code className="block truncate" style={{ color: "#9B9081" }}>{utility}</code>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <Card className="gap-5 p-5 ring-[#EFEEED]">
          <div>
            <h2 className="font-sans text-lg/7 font-semibold">Status colours</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {STATE_SWATCHES.map((swatch) => (
              <div
                key={swatch.token}
                className="overflow-hidden rounded-2xl border"
                style={{ borderColor: "#E3D9C9" }}
              >
                <div className="flex h-20 items-end p-3" style={{ backgroundColor: swatch.value }}>
                  <span className="text-[12px] font-medium" style={{ color: swatch.fg }}>
                    {swatch.label}
                  </span>
                </div>
                <div className="space-y-1 p-3 text-[11.5px]" style={{ backgroundColor: "#FFFFFF" }}>
                  <code className="block" style={{ color: "#9B9081" }}>{swatch.token}</code>
                  <span className="block font-medium" style={{ color: "#2C261F" }}>{swatch.utility}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-5 p-5 ring-[#EFEEED]">
          <div>
            <h2 className="font-sans text-lg/7 font-semibold">Dark theme</h2>
          </div>
          <div className="space-y-3">
            {DARK_SWATCHES.map(([label, value, token]) => (
              <div key={token} className="flex items-center gap-3">
                <div
                  className="size-10 rounded-xl border"
                  style={{ backgroundColor: value, borderColor: "#3A332C" }}
                />
                <div className="min-w-0 text-[12px]">
                  <div className="font-medium" style={{ color: "#2C261F" }}>{label} · {value}</div>
                  <code className="block truncate" style={{ color: "#9B9081" }}>{token}</code>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <TailwindStandardsExplorer />
    </div>
  );
}
