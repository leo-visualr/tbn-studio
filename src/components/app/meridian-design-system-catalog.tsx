"use client";

import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
} from "lucide-react";

import { Card } from "@/components/ui/card";

// Meridian Kitchenware design system — the project's own component library,
// rendered in its warm editorial style (cream / clay / brass). These specimens
// mirror the building blocks used across the high-fidelity storefront surfaces
// so the design-system page reads as Meridian's own, independent of the tbn-os
// app's green theme.

const T = {
  page: "#F6F1E9",
  surface: "#FFFFFF",
  surfaceMuted: "#EFE7DA",
  ink: "#2C261F",
  inkSoft: "#6B6155",
  inkFaint: "#9B9081",
  line: "#E3D9C9",
  accent: "#B07B3E",
  accentSoft: "#EDE1CF",
  accentInk: "#FFFFFF",
  positive: "#4E7C4A",
  warning: "#A9721C",
  danger: "#B4493B",
} as const;

function SpecimenCard({
  title,
  path,
  children,
}: {
  title: string;
  path: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-0 overflow-hidden p-0 ring-[#EFEEED]">
      <div
        className="flex items-center justify-between gap-3 border-b p-4"
        style={{ borderColor: "#EFEEED" }}
      >
        <h3 className="font-sans text-[15px] font-semibold" style={{ color: "#2C261F" }}>
          {title}
        </h3>
        <code className="text-[11.5px]" style={{ color: "#9B9081" }}>
          {path}
        </code>
      </div>
      <div
        className="flex min-h-[180px] flex-wrap items-center justify-center gap-4 p-6"
        style={{ backgroundColor: T.page }}
      >
        {children}
      </div>
    </Card>
  );
}

function PillButton({
  children,
  variant = "primary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  const style =
    variant === "primary"
      ? { backgroundColor: T.accent, color: T.accentInk, border: "none" }
      : { backgroundColor: "transparent", color: T.ink, border: `1px solid ${T.line}` };
  return (
    <span
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-[14px] font-medium"
      style={style}
    >
      {children}
    </span>
  );
}

function StockChip({ stock }: { stock: "in" | "low" | "out" }) {
  const map = {
    in: { label: "In stock", color: T.positive },
    low: { label: "Low stock", color: T.warning },
    out: { label: "Out of stock", color: T.danger },
  } as const;
  const item = map[stock];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none"
      style={{ color: item.color, backgroundColor: `${item.color}1A` }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: item.color }} />
      {item.label}
    </span>
  );
}

function Field({ label, value, placeholder }: { label: string; value?: string; placeholder?: string }) {
  return (
    <div className="w-full max-w-xs">
      <span className="mb-1.5 block text-[12px] font-medium" style={{ color: T.inkSoft }}>
        {label}
      </span>
      <div
        className="flex h-11 items-center rounded-xl border px-4 text-[14px]"
        style={{ borderColor: T.line, backgroundColor: T.surface, color: value ? T.ink : T.inkFaint }}
      >
        {value ?? placeholder}
      </div>
    </div>
  );
}

export function MeridianDesignSystemCatalog() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 lg:grid-cols-2">
        <SpecimenCard title="Buttons" path="Pill · primary / ghost">
          <PillButton variant="primary">
            Add to order
            <ShoppingBag className="size-4" />
          </PillButton>
          <PillButton variant="ghost">Save for later</PillButton>
          <span
            className="inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-medium"
            style={{ backgroundColor: T.accent, color: T.accentInk }}
          >
            Shop the collection
            <ArrowRight className="size-4" />
          </span>
        </SpecimenCard>

        <SpecimenCard title="Availability chips" path="Stock state · in / low / out">
          <StockChip stock="in" />
          <StockChip stock="low" />
          <StockChip stock="out" />
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{ backgroundColor: T.ink, color: T.page }}
          >
            Restocking soon
          </span>
        </SpecimenCard>
      </div>

      <div className="grid gap-3 lg:grid-cols-[360px_1fr]">
        <SpecimenCard title="Product card" path="Catalogue · grid item">
          <div className="w-full max-w-[260px]">
            <div className="relative">
              <div
                className="flex aspect-square w-full items-center justify-center rounded-2xl"
                style={{ backgroundColor: T.surfaceMuted }}
              >
                <Star className="size-8" style={{ color: T.accent }} fill={T.accent} />
              </div>
              <span
                className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full"
                style={{ backgroundColor: T.surface, color: T.inkSoft }}
              >
                <Heart className="size-[15px]" />
              </span>
            </div>
            <div className="mt-3.5">
              <span
                className="text-[11px] font-medium uppercase"
                style={{ color: T.inkFaint, letterSpacing: "0.1em" }}
              >
                Tableware
              </span>
              <div className="mt-1 font-medium leading-snug" style={{ color: T.ink }}>
                Hawthorne Stoneware Dinner Plate
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-semibold" style={{ color: T.ink }}>$14.20</span>
                <span className="text-[12px] line-through" style={{ color: T.inkFaint }}>RRP $32.00</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[12px]" style={{ color: T.inkSoft }}>Carton of 12</span>
                <StockChip stock="in" />
              </div>
            </div>
          </div>
        </SpecimenCard>

        <div className="space-y-3">
          <SpecimenCard title="Form fields" path="Input · label">
            <Field label="Business name" value="Northcote Provisions" />
            <Field label="Email" placeholder="you@store.com" />
          </SpecimenCard>

          <SpecimenCard title="Quantity stepper" path="Cart · order line">
            <div
              className="flex h-12 items-center gap-4 rounded-full border px-4"
              style={{ borderColor: T.line }}
            >
              <Minus className="size-4" style={{ color: T.inkSoft }} />
              <span className="text-[15px] font-semibold tabular-nums" style={{ color: T.ink }}>6</span>
              <Plus className="size-4" style={{ color: T.ink }} />
            </div>
            <div
              className="flex h-10 items-center gap-2 rounded-full border px-4 text-[13px]"
              style={{ borderColor: T.line, color: T.inkFaint }}
            >
              <Search className="size-4" />
              Search 4,200+ lines…
            </div>
          </SpecimenCard>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <SpecimenCard title="Breadcrumbs" path="Navigation · trail">
          <div className="flex flex-wrap items-center gap-1.5 text-[13px]" style={{ color: T.inkFaint }}>
            <span>Home</span>
            <ChevronRight className="size-3.5" />
            <span>Shop</span>
            <ChevronRight className="size-3.5" />
            <span style={{ color: T.ink }}>Tableware</span>
          </div>
        </SpecimenCard>

        <SpecimenCard title="Checkout stepper" path="Checkout · progress">
          <div className="flex items-center gap-3">
            {["Delivery", "Payment", "Review"].map((s, i) => {
              const done = i === 0;
              const active = i === 1;
              return (
                <div key={s} className="flex items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex size-7 items-center justify-center rounded-full text-[12px] font-semibold"
                      style={{
                        backgroundColor: done || active ? T.accent : T.surfaceMuted,
                        color: done || active ? T.accentInk : T.inkFaint,
                      }}
                    >
                      {done ? <Check className="size-3.5" /> : i + 1}
                    </span>
                    <span
                      className="text-[14px] font-medium"
                      style={{ color: active ? T.ink : T.inkFaint }}
                    >
                      {s}
                    </span>
                  </div>
                  {i < 2 && <span className="h-px w-8" style={{ backgroundColor: T.line }} />}
                </div>
              );
            })}
          </div>
        </SpecimenCard>
      </div>

      <SpecimenCard title="Selection controls" path="Radio · toggle · option card">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <span
            className="flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[13px]"
            style={{ borderColor: T.accent, backgroundColor: T.accentSoft, color: T.ink }}
          >
            <span
              className="flex size-4 items-center justify-center rounded-full border"
              style={{ borderColor: T.accent }}
            >
              <span className="size-2 rounded-full" style={{ backgroundColor: T.accent }} />
            </span>
            Standard · 2–4 days · Free
          </span>
          <span
            className="flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[13px]"
            style={{ borderColor: T.line, backgroundColor: T.surface, color: T.ink }}
          >
            <span
              className="size-4 rounded-full border"
              style={{ borderColor: T.line }}
            />
            Express · next day · $48
          </span>
          <span
            className="flex h-5 w-9 items-center rounded-full px-0.5"
            style={{ backgroundColor: T.accent }}
          >
            <span className="ml-auto size-4 rounded-full" style={{ backgroundColor: T.accentInk }} />
          </span>
        </div>
      </SpecimenCard>

      <Card className="gap-4 p-5 ring-[#EFEEED]">
        <div>
          <h2 className="font-sans text-lg/7 font-semibold">Component rules</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            "Actions use the brass pill button; secondary actions use the hairline ghost variant.",
            "Surfaces sit on cream with a single warm hairline; lean on generous 16–22px radii.",
            "Every storefront component covers in / low / out stock and empty, loading, and error states.",
          ].map((rule) => (
            <div
              key={rule}
              className="rounded-xl border p-3 text-[12.5px] leading-relaxed"
              style={{ borderColor: T.line, backgroundColor: "#FBF7F0", color: T.inkSoft }}
            >
              {rule}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
