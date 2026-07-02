"use client";

import { useEffect, useRef, useState } from "react";
import type { Breakpoint, ColorMode } from "@/components/app/surface-canvas";
import type { SurfaceGroup } from "@/lib/project-v2";
import {
  NAV_TARGETS,
  TARGETS,
  useMeridianNav,
  type MeridianNavTarget,
} from "@/components/app/meridian-nav";

/**
 * Low-fidelity Meridian Kitchenware wireframes.
 *
 * Unlike the old grey-block placeholders, these are real wireframes: they show
 * the page structure, navigation links, headings, button labels and field
 * labels in monochrome wireframe style (outlined boxes, labelled image
 * placeholders with a diagonal cross, link text underlined). The structure and
 * copy mirror the high-fidelity screens so a viewer can read the intent of each
 * surface, variant and breakpoint before any brand or visuals are applied.
 */

type WireScale = "desktop" | "tablet" | "mobile";

function breakpointToScale(breakpoint: Breakpoint): WireScale {
  if (breakpoint === "Mobile") return "mobile";
  if (breakpoint === "Tablet") return "tablet";
  return "desktop";
}

interface WireTheme {
  page: string;
  ink: string; // strong line / text
  inkSoft: string; // secondary text
  line: string; // box borders
  fill: string; // light fill for blocks
  fillStrong: string; // emphasised fill (filled buttons)
}

function getWireTheme(colorMode: ColorMode): WireTheme {
  if (colorMode === "Dark") {
    return {
      page: "#17181A",
      ink: "#E7E7E9",
      inkSoft: "#9A9CA1",
      line: "#3A3D42",
      fill: "#212327",
      fillStrong: "#4A4D53",
    };
  }
  return {
    page: "#FBFBFA",
    ink: "#2B2C2E",
    inkSoft: "#8A8C90",
    line: "#C9CACE",
    fill: "#EFEFEE",
    fillStrong: "#C9CACE",
  };
}

interface WireTokens {
  pad: number;
  gap: number;
  cols: number;
  h1: number;
  h2: number;
  body: number;
}

function getWireTokens(scale: WireScale): WireTokens {
  if (scale === "mobile") return { pad: 20, gap: 26, cols: 2, h1: 26, h2: 18, body: 13 };
  if (scale === "tablet") return { pad: 30, gap: 32, cols: 3, h1: 34, h2: 20, body: 14 };
  return { pad: 48, gap: 48, cols: 4, h1: 46, h2: 24, body: 15 };
}

// ---------------------------------------------------------------------------
// Catalog (text only — no imagery in low-fi)
// ---------------------------------------------------------------------------

interface WireProduct {
  name: string;
  category: string;
  price: string;
  rrp: string;
  moq: string;
  stock: "in" | "low" | "out";
  sku: string;
}

const PRODUCTS: WireProduct[] = [
  { name: "Hawthorne Stoneware Dinner Plate", category: "Tableware", price: "$14.20", rrp: "$32.00", moq: "Carton of 12", stock: "in", sku: "MK-TBL-0142" },
  { name: "Forge Brass & Walnut Chef's Knife", category: "Cutlery", price: "$58.00", rrp: "$129.00", moq: "Box of 6", stock: "in", sku: "MK-CUT-0581" },
  { name: "Copperline Tri-Ply Saucepan Set", category: "Cookware", price: "$96.50", rrp: "$215.00", moq: "Set of 3", stock: "low", sku: "MK-CWR-0965" },
  { name: "Terra Speckled Stoneware Mug", category: "Drinkware", price: "$9.80", rrp: "$24.00", moq: "Carton of 24", stock: "in", sku: "MK-DRK-0098" },
  { name: "Waffle Weave Linen Tea Towel", category: "Textiles", price: "$6.40", rrp: "$16.00", moq: "Pack of 10", stock: "in", sku: "MK-TXT-0064" },
  { name: "Grove Acacia Serving Board Set", category: "Serveware", price: "$38.00", rrp: "$84.00", moq: "Set of 5", stock: "out", sku: "MK-SRV-0380" },
  { name: "Halo Ribbed Glass Tumbler", category: "Drinkware", price: "$7.20", rrp: "$18.00", moq: "Carton of 24", stock: "in", sku: "MK-DRK-0072" },
  { name: "Hawthorne Stoneware Side Plate", category: "Tableware", price: "$10.40", rrp: "$22.00", moq: "Carton of 12", stock: "low", sku: "MK-TBL-0104" },
];

const CATEGORIES = ["Tableware", "Cookware", "Cutlery", "Drinkware", "Serveware", "Textiles"];
const NAV = ["Shop", "Collections", "Trade", "About", "Contact"];

function stockLabel(stock: WireProduct["stock"]) {
  return stock === "in" ? "In stock" : stock === "low" ? "Low stock" : "Out of stock";
}

// ---------------------------------------------------------------------------
// Wireframe primitives
// ---------------------------------------------------------------------------

function Box({
  theme,
  children,
  className = "",
  style,
  filled,
  dashed,
}: {
  theme: WireTheme;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  filled?: boolean;
  dashed?: boolean;
}) {
  return (
    <div
      className={`rounded-md ${className}`}
      style={{
        border: `1px ${dashed ? "dashed" : "solid"} ${theme.line}`,
        backgroundColor: filled ? theme.fill : "transparent",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// A clickable bordered box (used for header chips like Account / Cart).
function NavBox({
  theme,
  to,
  children,
  className = "flex h-9 items-center px-3",
}: {
  theme: WireTheme;
  to: MeridianNavTarget;
  children: React.ReactNode;
  className?: string;
}) {
  const nav = useMeridianNav();
  const style: React.CSSProperties = { border: `1px solid ${theme.line}`, backgroundColor: "transparent" };
  if (nav) {
    return (
      <button type="button" onClick={() => nav.navigate(to)} className={`rounded-md ${className}`} style={{ ...style, cursor: "pointer" }}>
        {children}
      </button>
    );
  }
  return (
    <div className={`rounded-md ${className}`} style={style}>
      {children}
    </div>
  );
}

// Labelled image placeholder: bordered box with a diagonal cross + caption, the
// universal wireframe convention for "image goes here".
function ImageBox({
  theme,
  label,
  ratio = "1 / 1",
  radius = 8,
  className = "",
}: {
  theme: WireTheme;
  label?: string;
  ratio?: string;
  radius?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{ aspectRatio: ratio, border: `1px solid ${theme.line}`, borderRadius: radius, backgroundColor: theme.fill }}
    >
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="0" x2="100%" y2="100%" stroke={theme.line} strokeWidth="1" />
        <line x1="100%" y1="0" x2="0" y2="100%" stroke={theme.line} strokeWidth="1" />
      </svg>
      {label ? (
        <span
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide"
          style={{ backgroundColor: theme.page, color: theme.inkSoft, letterSpacing: "0.08em" }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

function Text({
  children,
  theme,
  size = 13,
  weight = 400,
  soft,
  className = "",
  style,
}: {
  children: React.ReactNode;
  theme: WireTheme;
  size?: number;
  weight?: number;
  soft?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={className}
      style={{ fontSize: size, fontWeight: weight, color: soft ? theme.inkSoft : theme.ink, lineHeight: 1.3, ...style }}
    >
      {children}
    </span>
  );
}

// A navigation / inline link rendered as underlined text (so links read as
// links). When a navigator is present and a `to` target is given, it becomes a
// real clickable button.
function WireLink({
  children,
  theme,
  size = 14,
  to,
}: {
  children: React.ReactNode;
  theme: WireTheme;
  size?: number;
  to?: MeridianNavTarget;
}) {
  const nav = useMeridianNav();
  const style: React.CSSProperties = {
    fontSize: size,
    color: theme.ink,
    textDecoration: "underline",
    textDecorationColor: theme.inkSoft,
    textUnderlineOffset: 3,
  };
  if (nav && to) {
    return (
      <button type="button" onClick={() => nav.navigate(to)} style={{ ...style, cursor: "pointer", background: "none", border: "none", padding: 0 }}>
        {children}
      </button>
    );
  }
  return <span style={style}>{children}</span>;
}

function Btn({
  children,
  theme,
  variant = "outline",
  size = "md",
  full,
  to,
}: {
  children: React.ReactNode;
  theme: WireTheme;
  variant?: "outline" | "filled";
  size?: "sm" | "md" | "lg";
  full?: boolean;
  to?: MeridianNavTarget;
}) {
  const nav = useMeridianNav();
  const h = size === "lg" ? 44 : size === "sm" ? 30 : 38;
  const px = size === "lg" ? 24 : size === "sm" ? 12 : 18;
  const style: React.CSSProperties = {
    height: h,
    paddingLeft: px,
    paddingRight: px,
    fontSize: size === "lg" ? 14 : 13,
    color: theme.ink,
    border: `1px solid ${theme.line}`,
    backgroundColor: variant === "filled" ? theme.fillStrong : "transparent",
  };
  const className = `inline-flex items-center justify-center gap-1.5 rounded-full font-medium ${full ? "w-full" : ""}`;
  if (nav && to) {
    return (
      <button type="button" onClick={() => nav.navigate(to)} className={className} style={{ ...style, cursor: "pointer" }}>
        {children}
      </button>
    );
  }
  return (
    <span className={className} style={style}>
      {children}
    </span>
  );
}

function Pill({ children, theme }: { children: React.ReactNode; theme: WireTheme }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
      style={{ border: `1px solid ${theme.line}`, color: theme.inkSoft }}
    >
      {children}
    </span>
  );
}

function SectionTitle({
  eyebrow,
  title,
  action,
  actionTo,
  theme,
  tokens,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  actionTo?: MeridianNavTarget;
  theme: WireTheme;
  tokens: WireTokens;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <div className="mb-1.5 text-[11px] font-semibold uppercase" style={{ color: theme.inkSoft, letterSpacing: "0.14em" }}>
            {eyebrow}
          </div>
        ) : null}
        <Text theme={theme} size={tokens.h2} weight={600}>{title}</Text>
      </div>
      {action ? <WireLink theme={theme} size={13} to={actionTo}>{action} →</WireLink> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Chrome
// ---------------------------------------------------------------------------

function WireLogo({ theme, size = 22 }: { theme: WireTheme; size?: number }) {
  const nav = useMeridianNav();
  const inner = (
    <div className="flex items-center gap-2" style={{ color: theme.ink }}>
      <span
        className="flex items-center justify-center rounded-full"
        style={{ width: size, height: size, border: `1.5px solid ${theme.ink}` }}
      >
        <span className="text-[10px] font-bold">M</span>
      </span>
      <Text theme={theme} size={size * 0.85} weight={600}>Meridian</Text>
    </div>
  );
  if (nav) {
    return (
      <button type="button" onClick={() => nav.navigate(TARGETS.home)} style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}>
        {inner}
      </button>
    );
  }
  return inner;
}

function TopBar({ theme, scale }: { theme: WireTheme; scale: WireScale }) {
  const isMobile = scale === "mobile";
  return (
    <div className="sticky top-0 z-10" style={{ backgroundColor: theme.page }}>
      <div
        className="flex items-center justify-center py-2 text-center text-[11px] font-medium"
        style={{ borderBottom: `1px dashed ${theme.line}`, color: theme.inkSoft }}
      >
        [ Promo bar ] Trade pricing unlocked · Free pallet delivery over $1,500
      </div>
      <div
        className="flex items-center justify-between gap-4 px-[var(--wf-pad)] py-4"
        style={{ borderBottom: `1px solid ${theme.line}` }}
      >
        <WireLogo theme={theme} size={isMobile ? 20 : 24} />
        {!isMobile ? (
          <nav className="flex items-center gap-6">
            {NAV.map((item) => (
              <WireLink key={item} theme={theme} size={14} to={NAV_TARGETS[item]}>{item}</WireLink>
            ))}
          </nav>
        ) : null}
        <div className="flex items-center gap-2">
          {!isMobile ? (
            <Box theme={theme} className="flex h-9 items-center px-3" style={{ width: 180 }}>
              <Text theme={theme} size={12} soft>Search 4,200+ lines…</Text>
            </Box>
          ) : null}
          <NavBox theme={theme} to={TARGETS.about}><Text theme={theme} size={12}>Account</Text></NavBox>
          <NavBox theme={theme} to={TARGETS.cart}><Text theme={theme} size={12}>Cart (3)</Text></NavBox>
          {isMobile ? <Box theme={theme} className="flex size-9 items-center justify-center"><Text theme={theme} size={14}>≡</Text></Box> : null}
        </div>
      </div>
    </div>
  );
}

function Footer({ theme }: { theme: WireTheme }) {
  return (
    <footer
      className="mt-auto px-[var(--wf-pad)] pb-8 pt-8"
      style={{ borderTop: `1px solid ${theme.line}` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-8">
        <div style={{ maxWidth: 260 }}>
          <WireLogo theme={theme} size={22} />
          <div className="mt-2">
            <Text theme={theme} size={12} soft>
              Meridian Homewares Ltd — premium kitchenware & homewares, wholesale to the trade since 1994.
            </Text>
          </div>
        </div>
        <div className="flex flex-wrap gap-10">
          {[
            { h: "Shop", items: [["Tableware", TARGETS.productsListing], ["Cookware", TARGETS.productsListing], ["Cutlery", TARGETS.productsListing], ["Textiles", TARGETS.productsListing]] as const },
            { h: "Trade", items: [["Open an account", TARGETS.tradeAccount], ["Pricing tiers", TARGETS.productDetail], ["Bulk orders", TARGETS.cart], ["Logistics", TARGETS.contact]] as const },
            { h: "Company", items: [["Our story", TARGETS.about], ["Makers", TARGETS.about], ["Stockists", TARGETS.contact], ["Careers", TARGETS.about]] as const },
          ].map((col) => (
            <div key={col.h} className="grid gap-1.5">
              <Text theme={theme} size={12} weight={600}>{col.h}</Text>
              {col.items.map(([it, to]) => (
                <WireLink key={it} theme={theme} size={12} to={to}>{it}</WireLink>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between" style={{ borderTop: `1px solid ${theme.line}`, paddingTop: 14 }}>
        <Text theme={theme} size={11} soft>© 2026 Meridian Homewares Ltd</Text>
        <Text theme={theme} size={11} soft>ABN 41 002 118 770</Text>
      </div>
    </footer>
  );
}

function CategoryTile({ cat, theme }: { cat: string; theme: WireTheme }) {
  const nav = useMeridianNav();
  const open = nav ? () => nav.navigate(TARGETS.productsListing) : undefined;
  return (
    <button
      type="button"
      onClick={open}
      className="flex flex-col gap-2 text-left"
      style={open ? { cursor: "pointer", background: "none", border: "none", padding: 0 } : { background: "none", border: "none", padding: 0 }}
    >
      <ImageBox theme={theme} label="Category" ratio="1 / 1" radius={10} />
      <Text theme={theme} size={13} weight={500} className="w-full text-center">{cat}</Text>
    </button>
  );
}

function ProductCard({ product, theme, tokens }: { product: WireProduct; theme: WireTheme; tokens: WireTokens }) {
  const nav = useMeridianNav();
  const openDetail = nav ? () => nav.navigate(TARGETS.productDetail) : undefined;
  return (
    <div className="flex flex-col">
      <div className="relative" onClick={openDetail} style={openDetail ? { cursor: "pointer" } : undefined}>
        <ImageBox theme={theme} label="Product photo" radius={8} />
        <span
          className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full text-[12px]"
          style={{ border: `1px solid ${theme.line}`, backgroundColor: theme.page, color: theme.inkSoft }}
        >
          ♡
        </span>
      </div>
      <div className="mt-2.5 flex flex-1 flex-col gap-1">
        <Text theme={theme} size={10} soft className="uppercase" style={{ letterSpacing: "0.08em" }}>{product.category}</Text>
        {openDetail ? (
          <button type="button" onClick={openDetail} className="text-left" style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}>
            <Text theme={theme} size={tokens.body} weight={500} className="line-clamp-2">{product.name}</Text>
          </button>
        ) : (
          <Text theme={theme} size={tokens.body} weight={500} className="line-clamp-2">{product.name}</Text>
        )}
        <div className="mt-0.5 flex items-baseline gap-2">
          <Text theme={theme} size={tokens.body} weight={600}>{product.price}</Text>
          <Text theme={theme} size={11} soft style={{ textDecoration: "line-through" }}>RRP {product.rrp}</Text>
        </div>
        <div className="mt-0.5 flex items-center justify-between">
          <Text theme={theme} size={11} soft>{product.moq}</Text>
          <Pill theme={theme}>{stockLabel(product.stock)}</Pill>
        </div>
        <div className="mt-2"><Btn theme={theme} size="sm" full to={TARGETS.cart}>Add to order</Btn></div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Screens
// ---------------------------------------------------------------------------

function Shell({
  theme,
  tokens,
  scale,
  children,
}: {
  theme: WireTheme;
  tokens: WireTokens;
  scale: WireScale;
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex min-h-full flex-col"
      style={{ ["--wf-pad" as string]: `${tokens.pad}px`, backgroundColor: theme.page, color: theme.ink }}
    >
      <TopBar theme={theme} scale={scale} />
      <main className="flex flex-col px-[var(--wf-pad)]" style={{ gap: tokens.gap, paddingTop: tokens.gap, paddingBottom: tokens.gap }}>
        {children}
      </main>
      <Footer theme={theme} />
    </div>
  );
}

function HomeScreen({ theme, tokens, scale, variant }: ScreenProps) {
  const isMature = variant.toLowerCase().includes("month") || variant.toLowerCase().includes("mvp");
  const heroCols = scale === "mobile" ? 1 : 2;
  return (
    <Shell theme={theme} tokens={tokens} scale={scale}>
      {/* Hero */}
      <section className="grid items-center" style={{ gap: tokens.gap, gridTemplateColumns: `repeat(${heroCols}, minmax(0, 1fr))` }}>
        <div className="flex flex-col gap-4">
          <Pill theme={theme}>New season · Autumn 2026</Pill>
          <Text theme={theme} size={tokens.h1} weight={600} style={{ lineHeight: 1.05 }}>
            Kitchenware built to be used, not displayed.
          </Text>
          <Text theme={theme} size={tokens.body} soft style={{ maxWidth: 460 }}>
            Wholesale tableware, cookware and cutlery for independent retailers and hospitality. Trade pricing, low minimums, fast pallet delivery.
          </Text>
          <div className="flex flex-wrap gap-3">
            <Btn theme={theme} variant="filled" size="lg" to={TARGETS.productsListing}>Shop the catalogue</Btn>
            <Btn theme={theme} size="lg" to={TARGETS.tradeAccount}>Open a trade account</Btn>
          </div>
          <div className="mt-1 flex flex-wrap gap-4">
            {["4,200+ SKUs", "Free delivery $1,500+", "Net-30 terms"].map((s) => (
              <Text key={s} theme={theme} size={12} soft>• {s}</Text>
            ))}
          </div>
        </div>
        <ImageBox theme={theme} label="Hero lifestyle image" ratio={scale === "mobile" ? "4 / 3" : "5 / 4"} radius={12} />
      </section>

      {/* Categories */}
      <section className="flex flex-col gap-4">
        <SectionTitle eyebrow="Browse" title="Shop by category" action="All categories" actionTo={TARGETS.productsListing} theme={theme} tokens={tokens} />
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${scale === "mobile" ? 2 : scale === "tablet" ? 3 : 6}, minmax(0,1fr))` }}>
          {CATEGORIES.map((cat) => (
            <CategoryTile key={cat} cat={cat} theme={theme} />
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="flex flex-col gap-4">
        <SectionTitle eyebrow="Bestsellers" title="Featured this month" action="View all products" actionTo={TARGETS.productsListing} theme={theme} tokens={tokens} />
        <div className="grid" style={{ gap: tokens.gap * 0.5, gridTemplateColumns: `repeat(${tokens.cols}, minmax(0,1fr))` }}>
          {PRODUCTS.slice(0, tokens.cols === 2 ? 4 : tokens.cols).map((p) => (
            <ProductCard key={p.sku} product={p} theme={theme} tokens={tokens} />
          ))}
        </div>
      </section>

      {/* Trade band / value props */}
      <Box theme={theme} filled className="flex flex-col gap-5 p-6">
        <div className="grid gap-5" style={{ gridTemplateColumns: `repeat(${scale === "mobile" ? 1 : 3}, minmax(0,1fr))` }}>
          {[
            { h: "Trade pricing", b: "Tiered wholesale rates that improve as you scale." },
            { h: "Low minimums", b: "Order by the carton, not the container." },
            { h: "Fast logistics", b: "Pallet & parcel dispatch within 48 hours." },
          ].map((c) => (
            <div key={c.h} className="flex flex-col gap-1.5">
              <Box theme={theme} className="flex size-9 items-center justify-center"><Text theme={theme} size={14}>◇</Text></Box>
              <Text theme={theme} size={15} weight={600}>{c.h}</Text>
              <Text theme={theme} size={12} soft>{c.b}</Text>
            </div>
          ))}
        </div>
        {isMature ? (
          <div className="flex flex-wrap items-center justify-between gap-3" style={{ borderTop: `1px solid ${theme.line}`, paddingTop: 16 }}>
            <Text theme={theme} size={14} weight={500}>Join 1,800+ stockists ordering on Meridian</Text>
            <Btn theme={theme} variant="filled" to={TARGETS.tradeAccount}>Create account</Btn>
          </div>
        ) : null}
      </Box>

      {/* Newsletter */}
      <section className="flex flex-col items-center gap-3 text-center">
        <Text theme={theme} size={tokens.h2} weight={600}>Get the trade catalogue</Text>
        <Text theme={theme} size={13} soft>New lines, restocks and seasonal pricing — once a month.</Text>
        <div className="flex w-full max-w-md gap-2">
          <Box theme={theme} className="flex h-10 flex-1 items-center px-3"><Text theme={theme} size={12} soft>you@store.com</Text></Box>
          <Btn theme={theme} variant="filled">Subscribe</Btn>
        </div>
      </section>
    </Shell>
  );
}

function ProductListingScreen({ theme, tokens, scale }: ScreenProps) {
  const isMobile = scale === "mobile";
  return (
    <Shell theme={theme} tokens={tokens} scale={scale}>
      {/* Breadcrumb + title */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5">
          <WireLink theme={theme} size={12} to={TARGETS.home}>Home</WireLink>
          <Text theme={theme} size={12} soft>/</Text>
          <WireLink theme={theme} size={12} to={TARGETS.productsListing}>Shop</WireLink>
          <Text theme={theme} size={12} soft>/</Text>
          <Text theme={theme} size={12} soft>Tableware</Text>
        </div>
        <Text theme={theme} size={tokens.h1 * 0.7} weight={600}>Tableware</Text>
        <Text theme={theme} size={13} soft>248 products · trade pricing shown</Text>
      </div>

      <div className="grid" style={{ gap: tokens.gap * 0.6, gridTemplateColumns: isMobile ? "1fr" : "220px 1fr" }}>
        {/* Filter sidebar */}
        {!isMobile ? (
          <aside className="flex flex-col gap-5">
            {[
              { h: "Category", items: CATEGORIES },
              { h: "Material", items: ["Stoneware", "Porcelain", "Stainless", "Cast iron", "Linen"] },
              { h: "Availability", items: ["In stock", "Low stock", "Pre-order"] },
            ].map((group) => (
              <div key={group.h} className="flex flex-col gap-2">
                <Text theme={theme} size={13} weight={600}>{group.h}</Text>
                {group.items.map((it) => (
                  <label key={it} className="flex items-center gap-2">
                    <Box theme={theme} className="size-3.5" />
                    <Text theme={theme} size={12} soft>{it}</Text>
                  </label>
                ))}
              </div>
            ))}
          </aside>
        ) : null}

        <div className="flex flex-col gap-4">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-2">
              {isMobile ? <Btn theme={theme} size="sm">Filters</Btn> : null}
              <Pill theme={theme}>In stock ✕</Pill>
              <Pill theme={theme}>Stoneware ✕</Pill>
            </div>
            <Box theme={theme} className="flex h-9 items-center gap-2 px-3"><Text theme={theme} size={12}>Sort: Featured ▾</Text></Box>
          </div>
          {/* Grid */}
          <div className="grid" style={{ gap: tokens.gap * 0.5, gridTemplateColumns: `repeat(${tokens.cols >= 4 ? 3 : tokens.cols}, minmax(0,1fr))` }}>
            {PRODUCTS.concat(PRODUCTS).slice(0, 9).map((p, i) => (
              <ProductCard key={`${p.sku}-${i}`} product={p} theme={theme} tokens={tokens} />
            ))}
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-center gap-2">
            {["‹", "1", "2", "3", "…", "9", "›"].map((n, i) => (
              <Box key={i} theme={theme} filled={n === "1"} className="flex size-8 items-center justify-center"><Text theme={theme} size={12}>{n}</Text></Box>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}

function ProductDetailScreen({ theme, tokens, scale, variant }: ScreenProps) {
  const v = variant.toLowerCase();
  const isOut = v.includes("out of stock");
  const isContract = v.includes("contract");
  const product = PRODUCTS[0];
  const isMobile = scale === "mobile";
  return (
    <Shell theme={theme} tokens={tokens} scale={scale}>
      <div className="flex items-center gap-1.5">
        <WireLink theme={theme} size={12} to={TARGETS.home}>Home</WireLink>
        <Text theme={theme} size={12} soft>/</Text>
        <WireLink theme={theme} size={12} to={TARGETS.productsListing}>Tableware</WireLink>
        <Text theme={theme} size={12} soft>/</Text>
        <Text theme={theme} size={12} soft>{product.name}</Text>
      </div>

      <div className="grid" style={{ gap: tokens.gap * 0.7, gridTemplateColumns: isMobile ? "1fr" : "1.1fr 1fr" }}>
        {/* Gallery */}
        <div className="flex flex-col gap-3">
          <ImageBox theme={theme} label="Main product photo" ratio="1 / 1" radius={12} />
          <div className="grid grid-cols-4 gap-3">
            {["View 2", "View 3", "Detail", "Scale"].map((l) => (
              <ImageBox key={l} theme={theme} label={l} ratio="1 / 1" radius={8} />
            ))}
          </div>
        </div>

        {/* Buy box */}
        <div className="flex flex-col gap-4">
          <Text theme={theme} size={12} soft className="uppercase" style={{ letterSpacing: "0.1em" }}>{product.category} · {product.sku}</Text>
          <Text theme={theme} size={tokens.h1 * 0.6} weight={600}>{product.name}</Text>
          <div className="flex items-center gap-3">
            <Text theme={theme} size={22} weight={600}>{product.price}</Text>
            <Text theme={theme} size={13} soft style={{ textDecoration: "line-through" }}>RRP {product.rrp}</Text>
            <Pill theme={theme}>{isOut ? "Out of stock" : "In stock"}</Pill>
          </div>
          <Text theme={theme} size={tokens.body} soft>
            Reactive glaze stoneware, dishwasher and microwave safe. Sold by the carton; mix across the Hawthorne range to hit volume tiers.
          </Text>

          {/* Trade pricing tiers */}
          <Box theme={theme} className="flex flex-col">
            {[["1–4 cartons", "$14.20"], ["5–19 cartons", "$12.90"], ["20+ cartons", isContract ? "Contract price" : "$11.40"]].map((row, i) => (
              <div key={row[0]} className="flex items-center justify-between px-4 py-2.5" style={{ borderTop: i ? `1px solid ${theme.line}` : "none" }}>
                <Text theme={theme} size={13} soft>{row[0]}</Text>
                <Text theme={theme} size={13} weight={600}>{row[1]}</Text>
              </div>
            ))}
          </Box>

          {/* Qty + actions */}
          <div className="flex items-center gap-3">
            <Box theme={theme} className="flex h-11 items-center gap-3 px-3">
              <Text theme={theme} size={16}>−</Text>
              <Text theme={theme} size={14} weight={600}>1 carton</Text>
              <Text theme={theme} size={16}>+</Text>
            </Box>
            {isOut ? (
              <Btn theme={theme} size="lg">Notify when back in stock</Btn>
            ) : (
              <Btn theme={theme} variant="filled" size="lg" to={TARGETS.cart}>Add to order</Btn>
            )}
          </div>
          <div className="flex flex-wrap gap-4">
            <WireLink theme={theme} size={12}>Download spec sheet</WireLink>
            <WireLink theme={theme} size={12}>Request a sample</WireLink>
            <WireLink theme={theme} size={12}>Add to wishlist</WireLink>
          </div>

          {/* Accordions */}
          <div className="flex flex-col">
            {["Specifications", "Delivery & lead time", "Returns & warranty"].map((h, i) => (
              <div key={h} className="flex items-center justify-between py-3" style={{ borderTop: `1px solid ${theme.line}`, borderBottom: i === 2 ? `1px solid ${theme.line}` : "none" }}>
                <Text theme={theme} size={13} weight={500}>{h}</Text>
                <Text theme={theme} size={14} soft>{i === 0 ? "−" : "+"}</Text>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      <section className="flex flex-col gap-4">
        <SectionTitle title="Pairs well with" action="View range" actionTo={TARGETS.productsListing} theme={theme} tokens={tokens} />
        <div className="grid" style={{ gap: tokens.gap * 0.5, gridTemplateColumns: `repeat(${tokens.cols}, minmax(0,1fr))` }}>
          {PRODUCTS.slice(1, tokens.cols + 1).map((p) => (
            <ProductCard key={p.sku} product={p} theme={theme} tokens={tokens} />
          ))}
        </div>
      </section>
    </Shell>
  );
}

function CartScreen({ theme, tokens, scale, variant }: ScreenProps) {
  const v = variant.toLowerCase();
  const isLow = v.includes("low");
  const isEmpty = v.includes("empty");
  const isMobile = scale === "mobile";
  const lines = [
    { p: PRODUCTS[0], qty: 8 },
    { p: PRODUCTS[3], qty: 4, warn: isLow ? "Only 6 cartons available — reduce to proceed" : undefined },
    { p: PRODUCTS[6], qty: 6 },
    { p: PRODUCTS[4], qty: 12 },
  ];

  return (
    <Shell theme={theme} tokens={tokens} scale={scale}>
      <Text theme={theme} size={tokens.h1 * 0.7} weight={600}>Your order</Text>

      {isEmpty ? (
        <Box theme={theme} dashed className="flex flex-col items-center gap-3 py-16">
          <Box theme={theme} className="flex size-12 items-center justify-center"><Text theme={theme} size={20}>🛒</Text></Box>
          <Text theme={theme} size={16} weight={600}>Your order is empty</Text>
          <Text theme={theme} size={13} soft>Browse the catalogue to add products to your order.</Text>
          <Btn theme={theme} variant="filled" to={TARGETS.productsListing}>Shop the catalogue</Btn>
        </Box>
      ) : (
        <div className="grid" style={{ gap: tokens.gap * 0.6, gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr" }}>
          {/* Line items */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Text theme={theme} size={13} soft>{lines.length} lines · 30 cartons</Text>
              <WireLink theme={theme} size={12}>Clear order</WireLink>
            </div>
            {lines.map((line) => (
              <Box key={line.p.sku} className="flex gap-3 p-3" theme={theme}>
                <div className="w-20 shrink-0"><ImageBox theme={theme} label="img" ratio="1 / 1" radius={6} /></div>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <Text theme={theme} size={14} weight={500}>{line.p.name}</Text>
                    <Text theme={theme} size={14} weight={600}>{line.p.price}</Text>
                  </div>
                  <Text theme={theme} size={11} soft>{line.p.sku} · {line.p.moq}</Text>
                  {line.warn ? (
                    <Box theme={theme} dashed className="px-2 py-1"><Text theme={theme} size={11}>⚠ {line.warn}</Text></Box>
                  ) : null}
                  <div className="mt-1 flex items-center justify-between">
                    <Box theme={theme} className="flex h-8 items-center gap-3 px-2.5">
                      <Text theme={theme} size={13}>−</Text>
                      <Text theme={theme} size={12} weight={600}>{line.qty}</Text>
                      <Text theme={theme} size={13}>+</Text>
                    </Box>
                    <WireLink theme={theme} size={12}>Remove</WireLink>
                  </div>
                </div>
              </Box>
            ))}
            <WireLink theme={theme} size={13} to={TARGETS.productsListing}>← Continue shopping</WireLink>
          </div>

          {/* Summary */}
          <div className="flex flex-col gap-3">
            <Box theme={theme} filled className="flex flex-col gap-2.5 p-5">
              <Text theme={theme} size={15} weight={600}>Order summary</Text>
              {[["Subtotal", "$1,284.00"], ["Trade discount", "−$192.60"], ["Delivery", "Free"], ["GST (10%)", "$109.14"]].map((r) => (
                <div key={r[0]} className="flex items-center justify-between">
                  <Text theme={theme} size={13} soft>{r[0]}</Text>
                  <Text theme={theme} size={13}>{r[1]}</Text>
                </div>
              ))}
              <div className="flex items-center justify-between" style={{ borderTop: `1px solid ${theme.line}`, paddingTop: 10 }}>
                <Text theme={theme} size={15} weight={600}>Total</Text>
                <Text theme={theme} size={15} weight={600}>$1,200.54</Text>
              </div>
              <Btn theme={theme} variant="filled" size="lg" full to={isLow ? undefined : TARGETS.checkout}>{isLow ? "Resolve stock to continue" : "Proceed to checkout"}</Btn>
              <Text theme={theme} size={11} soft className="text-center">Net-30 terms available at checkout</Text>
            </Box>
            <Box theme={theme} className="flex items-center gap-2 p-3">
              <Box theme={theme} className="flex h-9 flex-1 items-center px-3"><Text theme={theme} size={12} soft>Promo code</Text></Box>
              <Btn theme={theme} size="sm">Apply</Btn>
            </Box>
          </div>
        </div>
      )}
    </Shell>
  );
}

function CheckoutScreen({ theme, tokens, scale, variant }: ScreenProps) {
  const v = variant.toLowerCase();
  const step = v.includes("payment") ? 2 : v.includes("approval") || v.includes("review") ? 3 : 1;
  const isMobile = scale === "mobile";
  const steps = ["Delivery", "Payment", "Review"];
  return (
    <div
      className="flex min-h-full flex-col"
      style={{ ["--wf-pad" as string]: `${tokens.pad}px`, backgroundColor: theme.page, color: theme.ink }}
    >
      {/* Slim header */}
      <div className="flex items-center justify-between px-[var(--wf-pad)] py-4" style={{ borderBottom: `1px solid ${theme.line}` }}>
        <WireLogo theme={theme} size={22} />
        <Text theme={theme} size={12} soft>Secure checkout 🔒</Text>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-3 px-[var(--wf-pad)] py-4" style={{ borderBottom: `1px solid ${theme.line}` }}>
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <Box theme={theme} filled={i + 1 <= step} className="flex size-6 items-center justify-center"><Text theme={theme} size={11}>{i + 1}</Text></Box>
            <Text theme={theme} size={12} weight={i + 1 === step ? 600 : 400} soft={i + 1 !== step}>{s}</Text>
            {i < steps.length - 1 ? <Text theme={theme} size={12} soft>—</Text> : null}
          </div>
        ))}
      </div>

      <main className="grid px-[var(--wf-pad)] py-6" style={{ gap: tokens.gap * 0.6, gridTemplateColumns: isMobile ? "1fr" : "1.5fr 1fr" }}>
        <div className="flex flex-col gap-5">
          {step === 1 ? (
            <>
              <Text theme={theme} size={tokens.h2} weight={600}>Delivery details</Text>
              <div className="grid grid-cols-2 gap-3">
                {["Business name", "Contact name", "Email", "Phone", "Address line 1", "Address line 2", "City", "Postcode"].map((f, i) => (
                  <div key={f} className={`flex flex-col gap-1 ${i >= 4 && i <= 5 ? "col-span-2" : ""}`}>
                    <Text theme={theme} size={11} soft>{f}</Text>
                    <Box theme={theme} className="h-10" />
                  </div>
                ))}
              </div>
              <Text theme={theme} size={tokens.h2 * 0.8} weight={600}>Delivery method</Text>
              {[["Standard pallet", "3–5 business days", "Free"], ["Express", "1–2 business days", "$48.00"]].map((m, i) => (
                <Box key={m[0]} theme={theme} filled={i === 0} className="flex items-center justify-between p-3">
                  <div className="flex items-center gap-2">
                    <Box theme={theme} className="size-4 rounded-full" />
                    <div><Text theme={theme} size={13} weight={500}>{m[0]}</Text> <Text theme={theme} size={11} soft>· {m[1]}</Text></div>
                  </div>
                  <Text theme={theme} size={13}>{m[2]}</Text>
                </Box>
              ))}
            </>
          ) : step === 2 ? (
            <>
              <Text theme={theme} size={tokens.h2} weight={600}>Payment</Text>
              {["Net-30 account terms", "Credit / debit card", "Bank transfer"].map((m, i) => (
                <Box key={m} theme={theme} filled={i === 0} className="flex items-center gap-2 p-3">
                  <Box theme={theme} className="size-4 rounded-full" />
                  <Text theme={theme} size={13} weight={500}>{m}</Text>
                </Box>
              ))}
              <div className="grid grid-cols-2 gap-3">
                {["Card number", "Name on card", "Expiry", "CVC"].map((f, i) => (
                  <div key={f} className={`flex flex-col gap-1 ${i === 0 ? "col-span-2" : ""}`}>
                    <Text theme={theme} size={11} soft>{f}</Text>
                    <Box theme={theme} className="h-10" />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <Text theme={theme} size={tokens.h2} weight={600}>Review & confirm</Text>
              {([["Delivery to", "Harvest & Co · 14 Mill Lane, Bristol", TARGETS.checkout], ["Method", "Standard pallet · Free", TARGETS.checkout], ["Payment", "Net-30 account terms", TARGETS.checkoutPayment]] as const).map((r) => (
                <Box key={r[0]} theme={theme} className="flex items-center justify-between p-3">
                  <div className="flex flex-col"><Text theme={theme} size={11} soft>{r[0]}</Text><Text theme={theme} size={13}>{r[1]}</Text></div>
                  <WireLink theme={theme} size={12} to={r[2]}>Edit</WireLink>
                </Box>
              ))}
              <Box theme={theme} className="flex flex-col gap-2 p-3">
                <Text theme={theme} size={12} soft>3 lines in this order</Text>
                {PRODUCTS.slice(0, 3).map((p) => (
                  <div key={p.sku} className="flex items-center justify-between"><Text theme={theme} size={12}>{p.name}</Text><Text theme={theme} size={12}>{p.price}</Text></div>
                ))}
              </Box>
            </>
          )}
        </div>

        {/* Order summary rail */}
        <Box theme={theme} filled className="flex h-fit flex-col gap-2.5 p-5">
          <Text theme={theme} size={15} weight={600}>Order summary</Text>
          {PRODUCTS.slice(0, 3).map((p) => (
            <div key={p.sku} className="flex items-center justify-between">
              <Text theme={theme} size={12} soft className="line-clamp-1">{p.name}</Text>
              <Text theme={theme} size={12}>{p.price}</Text>
            </div>
          ))}
          {[["Subtotal", "$1,284.00"], ["Discount", "−$192.60"], ["GST", "$109.14"]].map((r) => (
            <div key={r[0]} className="flex items-center justify-between" style={{ borderTop: `1px solid ${theme.line}`, paddingTop: 8 }}>
              <Text theme={theme} size={12} soft>{r[0]}</Text>
              <Text theme={theme} size={12}>{r[1]}</Text>
            </div>
          ))}
          <div className="flex items-center justify-between"><Text theme={theme} size={15} weight={600}>Total</Text><Text theme={theme} size={15} weight={600}>$1,200.54</Text></div>
          <Btn
            theme={theme}
            variant="filled"
            size="lg"
            full
            to={step === 1 ? TARGETS.checkoutPayment : step === 2 ? TARGETS.checkoutReview : TARGETS.home}
          >
            {step === 3 ? "Place order" : "Continue"}
          </Btn>
          <WireLink theme={theme} size={12} to={step === 1 ? TARGETS.cart : step === 2 ? TARGETS.checkout : TARGETS.checkoutPayment}>← Back to {step === 1 ? "cart" : steps[step - 2]}</WireLink>
        </Box>
      </main>
    </div>
  );
}

function AboutScreen({ theme, tokens, scale }: ScreenProps) {
  const isMobile = scale === "mobile";
  return (
    <Shell theme={theme} tokens={tokens} scale={scale}>
      <section className="flex flex-col items-center gap-3 text-center">
        <Pill theme={theme}>Since 1994</Pill>
        <Text theme={theme} size={tokens.h1} weight={600} style={{ maxWidth: 640, lineHeight: 1.1 }}>
          We supply the tools serious kitchens are built on.
        </Text>
        <Text theme={theme} size={tokens.body} soft style={{ maxWidth: 520 }}>
          Three decades sourcing durable, beautiful kitchenware from makers who care — wholesale to independents and hospitality.
        </Text>
      </section>
      <ImageBox theme={theme} label="Workshop / brand image" ratio={isMobile ? "4 / 3" : "21 / 9"} radius={12} />

      <section className="grid gap-6" style={{ gridTemplateColumns: `repeat(${isMobile ? 2 : 4}, minmax(0,1fr))` }}>
        {[["30+", "Years trading"], ["1,800+", "Stockists"], ["4,200+", "Active SKUs"], ["48hr", "Dispatch"]].map((s) => (
          <div key={s[1]} className="flex flex-col items-center gap-1">
            <Text theme={theme} size={tokens.h1 * 0.6} weight={600}>{s[0]}</Text>
            <Text theme={theme} size={12} soft>{s[1]}</Text>
          </div>
        ))}
      </section>

      <section className="grid items-center gap-6" style={{ gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr" }}>
        <div className="flex flex-col gap-3">
          <SectionTitle eyebrow="Our story" title="Built for the trade, not the shelf" theme={theme} tokens={tokens} />
          <Text theme={theme} size={tokens.body} soft>
            Meridian began as a single market stall and now ships to over 1,800 retailers. We test every line in working kitchens before it reaches the catalogue.
          </Text>
          <WireLink theme={theme} size={13} to={TARGETS.about}>Read the full story →</WireLink>
        </div>
        <ImageBox theme={theme} label="Founders / team" ratio="4 / 3" radius={12} />
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle eyebrow="Makers" title="The people behind the range" theme={theme} tokens={tokens} />
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${isMobile ? 2 : 4}, minmax(0,1fr))` }}>
          {["Stoneware studio", "Forge & cutlery", "Cookware foundry", "Linen mill"].map((m) => (
            <div key={m} className="flex flex-col gap-2">
              <ImageBox theme={theme} label="Maker" ratio="1 / 1" radius={10} />
              <Text theme={theme} size={13} weight={500}>{m}</Text>
            </div>
          ))}
        </div>
      </section>

      <Box theme={theme} filled className="flex flex-col items-center gap-3 p-8 text-center">
        <Text theme={theme} size={tokens.h2} weight={600}>Ready to stock Meridian?</Text>
        <div className="flex gap-3"><Btn theme={theme} variant="filled" to={TARGETS.tradeAccount}>Open a trade account</Btn><Btn theme={theme} to={TARGETS.contact}>Contact sales</Btn></div>
      </Box>
    </Shell>
  );
}

function ContactScreen({ theme, tokens, scale, variant }: ScreenProps) {
  const isCredentials = variant.toLowerCase().includes("credential") || variant.toLowerCase().includes("account");
  const isMobile = scale === "mobile";
  return (
    <Shell theme={theme} tokens={tokens} scale={scale}>
      <section className="flex flex-col gap-2">
        <Text theme={theme} size={tokens.h1 * 0.8} weight={600}>{isCredentials ? "Open a trade account" : "Contact us"}</Text>
        <Text theme={theme} size={tokens.body} soft style={{ maxWidth: 520 }}>
          {isCredentials
            ? "Apply for wholesale pricing and net terms. We verify trade credentials within one business day."
            : "Questions about products, pricing or logistics? Our trade team replies within one business day."}
        </Text>
      </section>

      <div className="grid" style={{ gap: tokens.gap * 0.6, gridTemplateColumns: isMobile ? "1fr" : "1.4fr 1fr" }}>
        {/* Form */}
        <Box theme={theme} className="flex flex-col gap-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            {(isCredentials
              ? ["Business name", "ABN / Tax ID", "Contact name", "Role", "Email", "Phone", "Trade reference", "Est. monthly spend"]
              : ["Full name", "Company", "Email", "Phone"]
            ).map((f, i) => (
              <div key={f} className={`flex flex-col gap-1 ${!isCredentials && i >= 2 ? "" : ""}`}>
                <Text theme={theme} size={11} soft>{f}</Text>
                <Box theme={theme} className="h-10" />
              </div>
            ))}
            <div className="col-span-2 flex flex-col gap-1">
              <Text theme={theme} size={11} soft>{isCredentials ? "Anything we should know?" : "Message"}</Text>
              <Box theme={theme} className="h-24" />
            </div>
          </div>
          <label className="flex items-center gap-2"><Box theme={theme} className="size-4" /><Text theme={theme} size={12} soft>I agree to the trade terms & privacy policy</Text></label>
          <Btn theme={theme} variant="filled" size="lg">{isCredentials ? "Submit application" : "Send message"}</Btn>
        </Box>

        {/* Contact details / map */}
        <div className="flex flex-col gap-4">
          <Box theme={theme} className="flex flex-col gap-2 p-5">
            <Text theme={theme} size={14} weight={600}>Trade team</Text>
            {[["Email", "trade@meridian.co"], ["Phone", "+44 117 555 0142"], ["Hours", "Mon–Fri · 8am–6pm"]].map((r) => (
              <div key={r[0]} className="flex flex-col"><Text theme={theme} size={11} soft>{r[0]}</Text><Text theme={theme} size={13}>{r[1]}</Text></div>
            ))}
          </Box>
          <ImageBox theme={theme} label="Map — Bristol warehouse" ratio="4 / 3" radius={10} />
        </div>
      </div>
    </Shell>
  );
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------

interface ScreenProps {
  theme: WireTheme;
  tokens: WireTokens;
  scale: WireScale;
  variant: string;
}

export function MeridianWireframe({
  surface,
  label,
  breakpoint,
  colorMode,
}: {
  surface: SurfaceGroup;
  label: string;
  breakpoint: Breakpoint;
  colorMode: ColorMode;
  index: number;
}) {
  const scale = breakpointToScale(breakpoint);
  const theme = getWireTheme(colorMode);
  const tokens = getWireTokens(scale);
  const name = surface.name.toLowerCase();
  const v = label.toLowerCase();

  let screen: React.ReactNode;
  if (name.startsWith("product")) {
    screen =
      v.includes("detail") || v.includes("contract") || v.includes("out of stock") ? (
        <ProductDetailScreen theme={theme} tokens={tokens} scale={scale} variant={label} />
      ) : (
        <ProductListingScreen theme={theme} tokens={tokens} scale={scale} variant={label} />
      );
  } else if (name.startsWith("cart")) {
    screen = <CartScreen theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("checkout")) {
    screen = <CheckoutScreen theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("about")) {
    screen = <AboutScreen theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("contact")) {
    screen = <ContactScreen theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else {
    screen = <HomeScreen theme={theme} tokens={tokens} scale={scale} variant={label} />;
  }

  return <div className="font-sans">{screen}</div>;
}

// ---------------------------------------------------------------------------
// Thumbnail — a faithful, scaled-down miniature of the wireframe, used for the
// low-fidelity previews on the surfaces listing page so the strip matches what
// the canvas shows.
// ---------------------------------------------------------------------------

const WIRE_FRAME_WIDTH: Record<WireScale, number> = {
  desktop: 1180,
  tablet: 720,
  mobile: 390,
};

export function MeridianWireframeThumbnail({
  surface,
  label,
  breakpoint,
  colorMode,
  index,
}: {
  surface: SurfaceGroup;
  label: string;
  breakpoint: Breakpoint;
  colorMode: ColorMode;
  index: number;
}) {
  const scale = breakpointToScale(breakpoint);
  const frameWidth = WIRE_FRAME_WIDTH[scale];
  const containerRef = useRef<HTMLDivElement>(null);
  const [thumbScale, setThumbScale] = useState(0);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const update = () => {
      const width = node.clientWidth;
      if (width > 0) setThumbScale(width / frameWidth);
    };
    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [frameWidth]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {thumbScale > 0 ? (
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            width: frameWidth,
            height: frameWidth * 1.4,
            transform: `scale(${thumbScale})`,
          }}
        >
          <MeridianWireframe
            surface={surface}
            label={label}
            breakpoint={breakpoint}
            colorMode={colorMode}
            index={index}
          />
        </div>
      ) : null}
    </div>
  );
}
