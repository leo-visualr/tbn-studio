"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Truck,
  User,
} from "lucide-react";

import type { Breakpoint, ColorMode } from "@/components/app/surface-canvas";
import type { SurfaceGroup } from "@/lib/project-v2";
import {
  NAV_TARGETS,
  TARGETS,
  useMeridianNav,
  type MeridianNavTarget,
} from "@/components/app/meridian-nav";

/**
 * High-fidelity Meridian Kitchenware storefront mockups.
 *
 * These are the *real* designs the agency produced for Meridian Homewares Ltd
 * — a premium B2B kitchenware & homewares wholesaler. The palette is a warm
 * editorial system (stone / cream backgrounds, a brass-terracotta accent and a
 * deep clay ink) scoped entirely to this component so it is independent of the
 * tbn-os app's own green tokens. Each surface group (Home, Products, Cart,
 * Checkout, About, Contact) renders a distinct screen, and the `variant` label
 * (e.g. "Detail", "Out of stock", "Approval required") changes the content and
 * states shown.
 */

export type MeridianScale = "desktop" | "tablet" | "mobile";

export function breakpointToScale(breakpoint: Breakpoint): MeridianScale {
  if (breakpoint === "Mobile") return "mobile";
  if (breakpoint === "Tablet") return "tablet";
  return "desktop";
}

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

interface MeridianTheme {
  page: string; // page background
  surface: string; // raised card background
  surfaceMuted: string; // recessed / tinted panel
  ink: string; // primary text
  inkSoft: string; // secondary text
  inkFaint: string; // tertiary text
  line: string; // hairline borders
  accent: string; // brass / terracotta accent (hex)
  accentSoft: string; // tinted accent wash
  accentInk: string; // text/icon on accent
  positive: string; // in-stock / success
  warning: string; // low stock
  danger: string; // out of stock
}

function getTheme(colorMode: ColorMode): MeridianTheme {
  if (colorMode === "Dark") {
    return {
      page: "#1A1714",
      surface: "#221E1A",
      surfaceMuted: "#2B2621",
      ink: "#F4EFE7",
      inkSoft: "#C2B7A8",
      inkFaint: "#8A8073",
      line: "#3A332C",
      accent: "#C98A4B",
      accentSoft: "#33291E",
      accentInk: "#1A1714",
      positive: "#7FB079",
      warning: "#D9A441",
      danger: "#D97366",
    };
  }
  return {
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
  };
}

// Sizing tokens scaled per breakpoint so a single layout reads well at all
// three frame widths.
interface ScaleTokens {
  pad: number; // outer page padding
  gap: number; // section gap
  cols: number; // product grid columns
  h1: number; // hero heading size
  h2: number; // section heading size
  body: number;
  radius: number;
}

function getScaleTokens(scale: MeridianScale): ScaleTokens {
  if (scale === "mobile") {
    return { pad: 20, gap: 28, cols: 2, h1: 34, h2: 22, body: 14, radius: 16 };
  }
  if (scale === "tablet") {
    return { pad: 32, gap: 36, cols: 3, h1: 46, h2: 26, body: 15, radius: 18 };
  }
  return { pad: 56, gap: 56, cols: 4, h1: 64, h2: 32, body: 16, radius: 22 };
}

// ---------------------------------------------------------------------------
// Catalog data
// ---------------------------------------------------------------------------

interface MeridianProduct {
  name: string;
  category: string;
  image: string;
  price: string; // trade / unit price
  rrp?: string; // recommended retail
  moq: string; // minimum order quantity
  stock: "in" | "low" | "out";
  sku: string;
}

const PRODUCTS: MeridianProduct[] = [
  {
    name: "Hawthorne Stoneware Dinner Plate",
    category: "Tableware",
    image: "/meridian/meridian-product-plates.png",
    price: "$14.20",
    rrp: "$32.00",
    moq: "Carton of 12",
    stock: "in",
    sku: "MK-TBL-0142",
  },
  {
    name: "Forge Brass & Walnut Chef's Knife",
    category: "Cutlery",
    image: "/meridian/meridian-product-knife.png",
    price: "$58.00",
    rrp: "$129.00",
    moq: "Box of 6",
    stock: "in",
    sku: "MK-CUT-0581",
  },
  {
    name: "Copperline Tri-Ply Saucepan Set",
    category: "Cookware",
    image: "/meridian/meridian-product-pans.png",
    price: "$96.50",
    rrp: "$215.00",
    moq: "Set of 3",
    stock: "low",
    sku: "MK-CWR-0965",
  },
  {
    name: "Terra Speckled Stoneware Mug",
    category: "Drinkware",
    image: "/meridian/meridian-product-mugs.png",
    price: "$9.80",
    rrp: "$24.00",
    moq: "Carton of 24",
    stock: "in",
    sku: "MK-DRK-0098",
  },
  {
    name: "Waffle Weave Linen Tea Towel",
    category: "Textiles",
    image: "/meridian/meridian-product-linens.png",
    price: "$6.40",
    rrp: "$16.00",
    moq: "Pack of 10",
    stock: "in",
    sku: "MK-TXT-0064",
  },
  {
    name: "Grove Acacia Serving Board Set",
    category: "Serveware",
    image: "/meridian/meridian-product-boards.png",
    price: "$38.00",
    rrp: "$84.00",
    moq: "Set of 5",
    stock: "out",
    sku: "MK-SRV-0380",
  },
  {
    name: "Halo Ribbed Glass Tumbler",
    category: "Drinkware",
    image: "/meridian/meridian-product-glassware.png",
    price: "$7.20",
    rrp: "$18.00",
    moq: "Carton of 24",
    stock: "in",
    sku: "MK-DRK-0072",
  },
  {
    name: "Hawthorne Stoneware Side Plate",
    category: "Tableware",
    image: "/meridian/meridian-product-plates.png",
    price: "$10.40",
    rrp: "$22.00",
    moq: "Carton of 12",
    stock: "low",
    sku: "MK-TBL-0104",
  },
];

const CATEGORIES = [
  "Tableware",
  "Cookware",
  "Cutlery",
  "Drinkware",
  "Serveware",
  "Textiles",
];

const NAV = ["Shop", "Collections", "Trade", "About", "Contact"];

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

function Logo({ theme, size = 22 }: { theme: MeridianTheme; size?: number }) {
  return (
    <div className="flex items-center gap-2.5" style={{ color: theme.ink }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <circle cx="16" cy="16" r="15" stroke={theme.accent} strokeWidth="1.5" />
        <path
          d="M8 21V11l8 7 8-7v10"
          stroke={theme.accent}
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

function StockChip({ stock, theme }: { stock: MeridianProduct["stock"]; theme: MeridianTheme }) {
  const map = {
    in: { label: "In stock", color: theme.positive },
    low: { label: "Low stock", color: theme.warning },
    out: { label: "Out of stock", color: theme.danger },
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

function PrimaryButton({
  children,
  theme,
  full,
  size = "md",
  to,
}: {
  children: React.ReactNode;
  theme: MeridianTheme;
  full?: boolean;
  size?: "sm" | "md" | "lg";
  to?: MeridianNavTarget;
}) {
  const nav = useMeridianNav();
  const sizing =
    size === "lg"
      ? "h-13 px-7 text-[15px]"
      : size === "sm"
        ? "h-9 px-4 text-[13px]"
        : "h-11 px-6 text-[14px]";
  const className = `inline-flex items-center justify-center gap-2 rounded-full font-medium ${sizing} ${full ? "w-full" : ""}`;
  const style = { backgroundColor: theme.accent, color: theme.accentInk };
  if (nav && to) {
    return (
      <button type="button" onClick={() => nav.navigate(to)} className={className} style={{ ...style, cursor: "pointer", border: "none" }}>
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

function GhostButton({
  children,
  theme,
  full,
  to,
}: {
  children: React.ReactNode;
  theme: MeridianTheme;
  full?: boolean;
  to?: MeridianNavTarget;
}) {
  const nav = useMeridianNav();
  const className = `inline-flex h-11 items-center justify-center gap-2 rounded-full border px-6 text-[14px] font-medium ${full ? "w-full" : ""}`;
  const style = { borderColor: theme.line, color: theme.ink };
  if (nav && to) {
    return (
      <button type="button" onClick={() => nav.navigate(to)} className={className} style={{ ...style, cursor: "pointer", background: "none" }}>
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

function ProductImage({
  src,
  alt,
  theme,
  ratio = "1 / 1",
  radius,
  dim,
}: {
  src: string;
  alt: string;
  theme: MeridianTheme;
  ratio?: string;
  radius: number;
  dim?: boolean;
}) {
  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: ratio, borderRadius: radius, backgroundColor: theme.surfaceMuted }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 480px) 50vw, 25vw"
        className="object-cover"
        style={dim ? { opacity: 0.45, filter: "grayscale(0.35)" } : undefined}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Chrome (top bars)
// ---------------------------------------------------------------------------

// Wraps content in a clickable button when an interactive navigator is present
// (preview page); otherwise renders it inert (canvas / thumbnails). Keeps the
// high-fidelity visuals identical in both modes.
function Clickable({
  to,
  children,
  className = "",
  style,
}: {
  to?: MeridianNavTarget;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const nav = useMeridianNav();
  if (nav && to) {
    return (
      <button
        type="button"
        onClick={() => nav.navigate(to)}
        className={className}
        style={{ cursor: "pointer", background: "none", border: "none", padding: 0, textAlign: "inherit", font: "inherit", color: "inherit", ...style }}
      >
        {children}
      </button>
    );
  }
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}

function TopBar({
  theme,
  scale,
  cartCount = 3,
}: {
  theme: MeridianTheme;
  scale: MeridianScale;
  cartCount?: number;
}) {
  const isMobile = scale === "mobile";
  return (
    <div className="sticky top-0 z-10" style={{ backgroundColor: theme.page }}>
      <div
        className="flex items-center justify-center py-2 text-center text-[12px] font-medium tracking-wide"
        style={{ backgroundColor: theme.ink, color: theme.page }}
      >
        Trade pricing unlocked · Free pallet delivery on orders over $1,500
      </div>
      <div
        className="flex items-center justify-between gap-4 border-b px-[var(--mk-pad)] py-4"
        style={{ borderColor: theme.line }}
      >
        <Clickable to={TARGETS.home}><Logo theme={theme} size={isMobile ? 20 : 24} /></Clickable>
        {!isMobile && (
          <nav className="flex items-center gap-7">
            {NAV.map((item, i) => (
              <Clickable
                key={item}
                to={NAV_TARGETS[item]}
                className="text-[14px] font-medium"
                style={{ color: i === 0 ? theme.ink : theme.inkSoft }}
              >
                {item}
              </Clickable>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-2" style={{ color: theme.ink }}>
          {!isMobile && (
            <div
              className="mr-1 flex h-10 items-center gap-2 rounded-full border px-4 text-[13px]"
              style={{ borderColor: theme.line, color: theme.inkFaint }}
            >
              <Search className="size-4" />
              <span>Search 4,200+ lines…</span>
            </div>
          )}
          <Clickable to={TARGETS.about}>
            <IconCircle theme={theme}>
              <User className="size-[18px]" />
            </IconCircle>
          </Clickable>
          <Clickable to={TARGETS.cart} className="relative">
            <IconCircle theme={theme}>
              <ShoppingBag className="size-[18px]" />
            </IconCircle>
            <span
              className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full text-[10px] font-semibold"
              style={{ backgroundColor: theme.accent, color: theme.accentInk }}
            >
              {cartCount}
            </span>
          </Clickable>
        </div>
      </div>
    </div>
  );
}

function IconCircle({ theme, children }: { theme: MeridianTheme; children: React.ReactNode }) {
  return (
    <span
      className="flex size-10 items-center justify-center rounded-full border"
      style={{ borderColor: theme.line }}
    >
      {children}
    </span>
  );
}

function Breadcrumbs({ trail, theme }: { trail: string[]; theme: MeridianTheme }) {
  // Map intermediate crumbs to sensible destinations (first → home, rest →
  // product listing) so the breadcrumb is navigable in the interactive preview.
  const crumbTarget = (i: number): MeridianNavTarget => (i === 0 ? TARGETS.home : TARGETS.productsListing);
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[13px]" style={{ color: theme.inkFaint }}>
      {trail.map((item, i) => {
        const isLast = i === trail.length - 1;
        return (
          <span key={item} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5" />}
            {isLast ? (
              <span style={{ color: theme.ink }}>{item}</span>
            ) : (
              <Clickable to={crumbTarget(i)} style={{ color: theme.inkFaint }}>{item}</Clickable>
            )}
          </span>
        );
      })}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  theme,
  tokens,
  action,
  actionTo,
}: {
  eyebrow?: string;
  title: string;
  theme: MeridianTheme;
  tokens: ScaleTokens;
  action?: string;
  actionTo?: MeridianNavTarget;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <div
            className="mb-2 text-[11px] font-semibold uppercase"
            style={{ color: theme.accent, letterSpacing: "0.16em" }}
          >
            {eyebrow}
          </div>
        )}
        <h2
          className="title-serif"
          style={{ fontSize: tokens.h2, color: theme.ink, lineHeight: 1.1 }}
        >
          {title}
        </h2>
      </div>
      {action && (
        <Clickable
          to={actionTo}
          className="hidden items-center gap-1.5 whitespace-nowrap text-[13px] font-medium sm:inline-flex"
          style={{ color: theme.accent }}
        >
          {action}
          <ArrowRight className="size-3.5" />
        </Clickable>
      )}
    </div>
  );
}

function Footer({ theme }: { theme: MeridianTheme }) {
  return (
    <footer
      className="mt-auto px-[var(--mk-pad)] pb-10 pt-12"
      style={{ backgroundColor: theme.ink, color: theme.page }}
    >
      <div className="flex flex-wrap items-start justify-between gap-8">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5">
            <svg width={24} height={24} viewBox="0 0 32 32" fill="none" aria-hidden>
              <circle cx="16" cy="16" r="15" stroke={theme.accent} strokeWidth="1.5" />
              <path d="M8 21V11l8 7 8-7v10" stroke={theme.accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="title-serif" style={{ fontSize: 22 }}>Meridian</span>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed" style={{ color: `${theme.page}AA` }}>
            Meridian Homewares Ltd. Premium kitchenware & homewares, wholesale to
            the trade since 1994.
          </p>
        </div>
        <div className="flex flex-wrap gap-12 text-[13px]">
          {[
            { h: "Shop", items: ["Tableware", "Cookware", "Cutlery", "Textiles"] },
            { h: "Trade", items: ["Open an account", "Pricing tiers", "Bulk orders", "Logistics"] },
            { h: "Company", items: ["Our story", "Makers", "Stockists", "Careers"] },
          ].map((col) => (
            <div key={col.h}>
              <div className="mb-3 font-semibold" style={{ color: theme.page }}>{col.h}</div>
              <div className="grid gap-2" style={{ color: `${theme.page}99` }}>
                {col.items.map((it) => (
                  <span key={it}>{it}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        className="mt-10 flex items-center justify-between border-t pt-5 text-[12px]"
        style={{ borderColor: `${theme.page}22`, color: `${theme.page}88` }}
      >
        <span>© 2026 Meridian Homewares Ltd</span>
        <span>ABN 41 002 118 770</span>
      </div>
    </footer>
  );
}

function ProductCard({
  product,
  theme,
  tokens,
}: {
  product: MeridianProduct;
  theme: MeridianTheme;
  tokens: ScaleTokens;
}) {
  const isOut = product.stock === "out";
  return (
    <Clickable to={TARGETS.productDetail} className="group flex flex-col text-left">
      <div className="relative">
        <ProductImage
          src={product.image}
          alt={product.name}
          theme={theme}
          radius={tokens.radius}
          dim={isOut}
        />
        <span
          className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.surface, color: theme.inkSoft }}
        >
          <Heart className="size-[15px]" />
        </span>
        {isOut && (
          <span
            className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{ backgroundColor: theme.ink, color: theme.page }}
          >
            Restocking soon
          </span>
        )}
      </div>
      <div className="mt-3.5 flex flex-1 flex-col">
        <span className="text-[11px] font-medium uppercase" style={{ color: theme.inkFaint, letterSpacing: "0.1em" }}>
          {product.category}
        </span>
        <span
          className="mt-1 line-clamp-2 font-medium leading-snug"
          style={{ fontSize: tokens.body, color: theme.ink }}
        >
          {product.name}
        </span>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold" style={{ fontSize: tokens.body + 1, color: theme.ink }}>
            {product.price}
          </span>
          {product.rrp && (
            <span className="text-[12px] line-through" style={{ color: theme.inkFaint }}>
              RRP {product.rrp}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[12px]" style={{ color: theme.inkSoft }}>{product.moq}</span>
          <StockChip stock={product.stock} theme={theme} />
        </div>
      </div>
    </Clickable>
  );
}

// ---------------------------------------------------------------------------
// Surface: Home page
// ---------------------------------------------------------------------------

function HomeSurface({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const isMobile = scale === "mobile";
  // The "Month 3" variant shows a more mature homepage (adds a personalised
  // reorder rail); "Concept" is the leanest. We key off the label to vary it.
  const isMature = variant.toLowerCase().includes("month") || variant.toLowerCase().includes("mvp");
  const featured = PRODUCTS.slice(0, tokens.cols);

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      <TopBar theme={theme} scale={scale} />

      {/* Hero */}
      <section className="px-[var(--mk-pad)] pt-[var(--mk-pad)]">
        <div
          className="relative overflow-hidden"
          style={{ borderRadius: tokens.radius + 8 }}
        >
          <div className="relative w-full" style={{ aspectRatio: isMobile ? "4 / 5" : "16 / 8" }}>
            <Image
              src="/meridian/meridian-hero.png"
              alt="Styled Meridian kitchen counter"
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            <div
              className="absolute inset-0"
              style={{
                background: isMobile
                  ? "linear-gradient(to top, rgba(28,22,16,0.78), rgba(28,22,16,0.05))"
                  : "linear-gradient(to right, rgba(28,22,16,0.72), rgba(28,22,16,0.1) 60%, transparent)",
              }}
            />
            <div
              className={`absolute inset-0 flex flex-col justify-end p-[var(--mk-pad)] ${isMobile ? "" : "max-w-[60%] justify-center"}`}
            >
              <span
                className="mb-3 text-[12px] font-semibold uppercase"
                style={{ color: "#E9CFA6", letterSpacing: "0.18em" }}
              >
                The Autumn Table · New season
              </span>
              <h1
                className="title-serif text-white"
                style={{ fontSize: tokens.h1, lineHeight: 1.02, letterSpacing: "-0.02em" }}
              >
                Beautiful things,
                <br />
                built for the trade.
              </h1>
              <p
                className="mt-4 max-w-md text-[15px] leading-relaxed"
                style={{ color: "#F2E9DC" }}
              >
                Wholesale kitchenware & homewares with retail-ready presentation,
                transparent trade pricing and pallet logistics across Australia.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <PrimaryButton theme={theme} size={isMobile ? "md" : "lg"} to={TARGETS.productsListing}>
                  Shop the collection
                  <ArrowRight className="size-4" />
                </PrimaryButton>
                {!isMobile && (
                  <Clickable
                    to={TARGETS.tradeAccount}
                    className="inline-flex h-13 items-center justify-center gap-2 rounded-full border px-7 text-[15px] font-medium text-white"
                    style={{ borderColor: "rgba(255,255,255,0.4)" }}
                  >
                    Open a trade account
                  </Clickable>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <div
          className="grid gap-px overflow-hidden rounded-2xl border"
          style={{
            borderColor: theme.line,
            backgroundColor: theme.line,
            gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
          }}
        >
          {[
            { icon: Truck, label: "Pallet delivery", sub: "2–4 business days" },
            { icon: Check, label: "Trade pricing", sub: "Up to 55% off RRP" },
            { icon: ShoppingBag, label: "Low minimums", sub: "From 1 carton" },
            { icon: Star, label: "Trusted since '94", sub: "1,800+ stockists" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 p-4"
              style={{ backgroundColor: theme.surface }}
            >
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
              >
                <item.icon className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold leading-tight" style={{ color: theme.ink }}>
                  {item.label}
                </div>
                <div className="text-[12px]" style={{ color: theme.inkSoft }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <SectionHeading eyebrow="Browse" title="Shop by category" theme={theme} tokens={tokens} action="All categories" actionTo={TARGETS.productsListing} />
        <div
          className="mt-6 grid gap-4"
          style={{ gridTemplateColumns: `repeat(${isMobile ? 2 : 3}, 1fr)` }}
        >
          {[
            { name: "Tableware", img: "/meridian/meridian-product-plates.png" },
            { name: "Cookware", img: "/meridian/meridian-product-pans.png" },
            { name: "Serveware", img: "/meridian/meridian-product-boards.png" },
            { name: "Drinkware", img: "/meridian/meridian-product-glassware.png" },
            { name: "Cutlery", img: "/meridian/meridian-product-knife.png" },
            { name: "Textiles", img: "/meridian/meridian-product-linens.png" },
          ]
            .slice(0, isMobile ? 4 : 6)
            .map((cat) => (
              <Clickable key={cat.name} to={TARGETS.productsListing} className="relative block overflow-hidden" style={{ borderRadius: tokens.radius }}>
                <div className="relative w-full" style={{ aspectRatio: "5 / 4" }}>
                  <Image src={cat.img} alt={cat.name} fill sizes="33vw" className="object-cover" />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(28,22,16,0.6), transparent 55%)" }} />
                  <div className="absolute bottom-0 left-0 flex w-full items-center justify-between p-4">
                    <span className="title-serif text-white" style={{ fontSize: tokens.body + 4 }}>{cat.name}</span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-white/90">
                      <ArrowRight className="size-3.5" style={{ color: theme.ink }} />
                    </span>
                  </div>
                </div>
              </Clickable>
            ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <SectionHeading eyebrow="New season" title="The Autumn Table" theme={theme} tokens={tokens} action="View all 240" actionTo={TARGETS.productsListing} />
        <div
          className="mt-6 grid gap-x-5 gap-y-8"
          style={{ gridTemplateColumns: `repeat(${tokens.cols}, 1fr)` }}
        >
          {featured.map((p) => (
            <ProductCard key={p.sku} product={p} theme={theme} tokens={tokens} />
          ))}
        </div>
      </section>

      {/* Reorder rail (mature variants only) */}
      {isMature && (
        <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
          <div
            className="rounded-2xl p-[var(--mk-pad)]"
            style={{ backgroundColor: theme.accentSoft }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase" style={{ color: theme.accent, letterSpacing: "0.16em" }}>
                  Welcome back, Northcote Provisions
                </div>
                <h2 className="title-serif mt-1.5" style={{ fontSize: tokens.h2, color: theme.ink }}>
                  Reorder your usual in one click
                </h2>
              </div>
              <PrimaryButton theme={theme} to={TARGETS.cart}>
                Reorder last basket
                <ArrowRight className="size-4" />
              </PrimaryButton>
            </div>
            <div
              className="mt-5 grid gap-4"
              style={{ gridTemplateColumns: `repeat(${isMobile ? 2 : 4}, 1fr)` }}
            >
              {PRODUCTS.slice(2, isMobile ? 4 : 6).map((p) => (
                <div
                  key={p.sku}
                  className="flex items-center gap-3 rounded-xl p-3"
                  style={{ backgroundColor: theme.surface }}
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg" style={{ backgroundColor: theme.surfaceMuted }}>
                    <Image src={p.image} alt={p.name} fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium" style={{ color: theme.ink }}>{p.name}</div>
                    <div className="text-[12px]" style={{ color: theme.inkSoft }}>{p.price} · {p.moq}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="pt-[var(--mk-gap)]" />
      <Footer theme={theme} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Surface: Products  (Listing / Detail / Contract pricing / Out of stock)
// ---------------------------------------------------------------------------

function ProductsSurface({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const v = variant.toLowerCase();
  if (v.includes("detail") || v.includes("contract") || v.includes("out of stock")) {
    return <ProductDetail theme={theme} tokens={tokens} scale={scale} variant={variant} />;
  }
  return <ProductListing theme={theme} tokens={tokens} scale={scale} />;
}

function ProductListing({
  theme,
  tokens,
  scale,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
}) {
  const isMobile = scale === "mobile";
  const showRail = scale === "desktop";
  const grid = [...PRODUCTS, ...PRODUCTS].slice(0, isMobile ? 6 : 8);

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      <TopBar theme={theme} scale={scale} />
      <div className="px-[var(--mk-pad)] pt-6">
        <Breadcrumbs trail={["Home", "Shop", "Tableware"]} theme={theme} />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="title-serif" style={{ fontSize: tokens.h1 * 0.6, color: theme.ink, lineHeight: 1.05 }}>
              Tableware
            </h1>
            <p className="mt-1.5 text-[13px]" style={{ color: theme.inkSoft }}>240 lines · trade pricing applied</p>
          </div>
          <div
            className="flex h-10 items-center gap-2 rounded-full border px-4 text-[13px]"
            style={{ borderColor: theme.line, color: theme.ink }}
          >
            Sort: Best sellers
            <ChevronRight className="size-3.5 rotate-90" style={{ color: theme.inkFaint }} />
          </div>
        </div>
      </div>

      <div
        className="grid gap-8 px-[var(--mk-pad)] pt-7"
        style={{ gridTemplateColumns: showRail ? "240px 1fr" : "1fr" }}
      >
        {showRail && (
          <aside className="flex flex-col gap-6">
            {[
              { h: "Category", items: CATEGORIES, active: "Tableware" },
              { h: "Material", items: ["Stoneware", "Porcelain", "Glass", "Acacia"] },
            ].map((group) => (
              <div key={group.h}>
                <div className="mb-3 text-[13px] font-semibold" style={{ color: theme.ink }}>{group.h}</div>
                <div className="grid gap-2.5">
                  {group.items.map((it) => (
                    <label key={it} className="flex items-center gap-2.5 text-[13px]" style={{ color: theme.inkSoft }}>
                      <span
                        className="flex size-4 items-center justify-center rounded-[5px] border"
                        style={{
                          borderColor: it === group.active ? theme.accent : theme.line,
                          backgroundColor: it === group.active ? theme.accent : "transparent",
                        }}
                      >
                        {it === group.active && <Check className="size-3" style={{ color: theme.accentInk }} />}
                      </span>
                      {it}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <div>
              <div className="mb-3 text-[13px] font-semibold" style={{ color: theme.ink }}>Availability</div>
              <label className="flex items-center justify-between text-[13px]" style={{ color: theme.inkSoft }}>
                In stock only
                <span className="flex h-5 w-9 items-center rounded-full px-0.5" style={{ backgroundColor: theme.accent }}>
                  <span className="ml-auto size-4 rounded-full" style={{ backgroundColor: theme.accentInk }} />
                </span>
              </label>
            </div>
          </aside>
        )}

        <div
          className="grid gap-x-5 gap-y-8"
          style={{ gridTemplateColumns: `repeat(${tokens.cols - (showRail ? 1 : 0) || tokens.cols}, 1fr)` }}
        >
          {grid.map((p, i) => (
            <ProductCard key={`${p.sku}-${i}`} product={p} theme={theme} tokens={tokens} />
          ))}
        </div>
      </div>

      <div className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <div className="flex items-center justify-center gap-1.5">
          {["1", "2", "3", "…", "12"].map((n, i) => (
            <span
              key={i}
              className="flex size-9 items-center justify-center rounded-full text-[13px] font-medium"
              style={{
                backgroundColor: i === 0 ? theme.ink : "transparent",
                color: i === 0 ? theme.page : theme.inkSoft,
                border: i === 0 ? "none" : `1px solid ${theme.line}`,
              }}
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-[var(--mk-gap)]" />
      <Footer theme={theme} />
    </div>
  );
}

function ProductDetail({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const v = variant.toLowerCase();
  const isContract = v.includes("contract");
  const isOut = v.includes("out of stock");
  const isMobile = scale === "mobile";
  const product = isOut ? PRODUCTS[5] : PRODUCTS[1];

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      <TopBar theme={theme} scale={scale} />
      <div className="px-[var(--mk-pad)] pt-6">
        <Breadcrumbs trail={["Home", "Shop", product.category, product.name]} theme={theme} />
      </div>

      <div
        className="grid gap-[var(--mk-pad)] px-[var(--mk-pad)] pt-7"
        style={{ gridTemplateColumns: isMobile ? "1fr" : "1.05fr 1fr" }}
      >
        {/* Gallery */}
        <div className="flex flex-col gap-4">
          <ProductImage src={product.image} alt={product.name} theme={theme} radius={tokens.radius + 6} dim={isOut} />
          <div className="grid grid-cols-4 gap-3">
            {[product.image, "/meridian/meridian-hero.png", "/meridian/meridian-product-mugs.png", "/meridian/meridian-product-glassware.png"].map((src, i) => (
              <div
                key={i}
                className="relative w-full overflow-hidden"
                style={{ aspectRatio: "1 / 1", borderRadius: tokens.radius - 4, border: i === 0 ? `2px solid ${theme.accent}` : `1px solid ${theme.line}` }}
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Buy box */}
        <div className="flex flex-col">
          <span className="text-[11px] font-medium uppercase" style={{ color: theme.accent, letterSpacing: "0.14em" }}>
            {product.category} · {product.sku}
          </span>
          <h1 className="title-serif mt-2" style={{ fontSize: tokens.h1 * 0.55, color: theme.ink, lineHeight: 1.08 }}>
            {product.name}
          </h1>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex items-center gap-0.5" style={{ color: theme.accent }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4" fill={i < 4 ? theme.accent : "none"} />
              ))}
            </span>
            <span className="text-[13px]" style={{ color: theme.inkSoft }}>4.8 · 126 trade reviews</span>
          </div>

          {/* Pricing block */}
          <div
            className="mt-5 rounded-2xl border p-5"
            style={{ borderColor: theme.line, backgroundColor: theme.surface }}
          >
            {isContract ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium uppercase" style={{ color: theme.accent, letterSpacing: "0.12em" }}>
                    Your contract price
                  </span>
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                  >
                    Tier 3 · Northcote Provisions
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="title-serif" style={{ fontSize: tokens.h1 * 0.5, color: theme.ink }}>$44.50</span>
                  <span className="text-[14px] line-through" style={{ color: theme.inkFaint }}>{product.price}</span>
                  <span className="text-[13px] font-medium" style={{ color: theme.positive }}>Save 23%</span>
                </div>
                <div className="mt-4 grid gap-px overflow-hidden rounded-xl border" style={{ borderColor: theme.line, backgroundColor: theme.line }}>
                  {[
                    ["1–5 boxes", "$48.00"],
                    ["6–19 boxes", "$44.50"],
                    ["20+ boxes", "$41.20"],
                  ].map((row, i) => (
                    <div
                      key={row[0]}
                      className="flex items-center justify-between px-4 py-2.5 text-[13px]"
                      style={{ backgroundColor: i === 1 ? theme.accentSoft : theme.surface, color: theme.ink }}
                    >
                      <span style={{ color: theme.inkSoft }}>{row[0]}</span>
                      <span className="font-semibold">{row[1]}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-baseline gap-3">
                <span className="title-serif" style={{ fontSize: tokens.h1 * 0.5, color: theme.ink }}>{product.price}</span>
                <span className="text-[14px]" style={{ color: theme.inkSoft }}>per unit · {product.moq}</span>
              </div>
            )}
            {!isContract && (
              <p className="mt-1.5 text-[13px]" style={{ color: theme.inkSoft }}>RRP {product.rrp} · ex. GST</p>
            )}
          </div>

          {/* Stock + qty */}
          <div className="mt-5 flex items-center justify-between">
            <StockChip stock={product.stock} theme={theme} />
            {!isOut && (
              <span className="text-[13px]" style={{ color: theme.inkSoft }}>
                {product.stock === "low" ? "Only 4 cartons left" : "1,240 units available"}
              </span>
            )}
          </div>

          {isOut ? (
            <div className="mt-5">
              <div
                className="flex items-start gap-3 rounded-xl p-4"
                style={{ backgroundColor: `${theme.danger}14` }}
              >
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: theme.danger, color: "#fff" }}>
                  <Minus className="size-3.5" />
                </span>
                <div>
                  <div className="text-[14px] font-semibold" style={{ color: theme.ink }}>Currently out of stock</div>
                  <div className="text-[13px]" style={{ color: theme.inkSoft }}>Expected back 12 July. Join the restock list for priority allocation.</div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <input
                  className="h-11 flex-1 rounded-full border px-5 text-[14px]"
                  style={{ borderColor: theme.line, backgroundColor: theme.surface, color: theme.inkSoft }}
                  placeholder="you@store.com"
                  readOnly
                />
                <PrimaryButton theme={theme}>Notify me</PrimaryButton>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div
                className="flex h-12 items-center gap-4 rounded-full border px-4"
                style={{ borderColor: theme.line }}
              >
                <Minus className="size-4" style={{ color: theme.inkSoft }} />
                <span className="text-[15px] font-semibold tabular-nums" style={{ color: theme.ink }}>6</span>
                <Plus className="size-4" style={{ color: theme.ink }} />
              </div>
              <div className="flex-1" style={{ minWidth: 160 }}>
                <PrimaryButton theme={theme} full size="lg" to={TARGETS.cart}>
                  <ShoppingBag className="size-4" />
                  Add to order
                </PrimaryButton>
              </div>
            </div>
          )}

          {/* Specs */}
          <div className="mt-6 grid gap-3">
            {[
              ["Lead time", "Ships in 48 hours"],
              ["Material", "Reactive glaze stoneware"],
              ["Carton", "12 units · 6.4 kg"],
              ["Dishwasher", "Safe · commercial rated"],
            ].map((row) => (
              <div
                key={row[0]}
                className="flex items-center justify-between border-b pb-3 text-[13px]"
                style={{ borderColor: theme.line }}
              >
                <span style={{ color: theme.inkSoft }}>{row[0]}</span>
                <span className="font-medium" style={{ color: theme.ink }}>{row[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related */}
      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <SectionHeading title="Pairs well with" theme={theme} tokens={tokens} action="See more" />
        <div className="mt-6 grid gap-x-5 gap-y-8" style={{ gridTemplateColumns: `repeat(${tokens.cols}, 1fr)` }}>
          {PRODUCTS.slice(2, 2 + tokens.cols).map((p) => (
            <ProductCard key={p.sku} product={p} theme={theme} tokens={tokens} />
          ))}
        </div>
      </section>

      <div className="pt-[var(--mk-gap)]" />
      <Footer theme={theme} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Surface: Cart  (Bulk edit / Low stock / Saved order)
// ---------------------------------------------------------------------------

interface CartLine {
  product: MeridianProduct;
  qty: number;
  warn?: string;
}

function CartSurface({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const v = variant.toLowerCase();
  const isLowStock = v.includes("low");
  const isSaved = v.includes("saved");
  const isMobile = scale === "mobile";

  const lines: CartLine[] = [
    { product: PRODUCTS[0], qty: 8 },
    { product: PRODUCTS[3], qty: 4, warn: isLowStock ? "Only 6 cartons available — reduce to proceed" : undefined },
    { product: PRODUCTS[6], qty: 6 },
    { product: PRODUCTS[4], qty: 12 },
  ];

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      <TopBar theme={theme} scale={scale} cartCount={30} />
      <div className="px-[var(--mk-pad)] pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            {isSaved && (
              <div className="mb-2 text-[11px] font-semibold uppercase" style={{ color: theme.accent, letterSpacing: "0.14em" }}>
                Saved order · "Autumn restock"
              </div>
            )}
            <h1 className="title-serif" style={{ fontSize: tokens.h1 * 0.6, color: theme.ink, lineHeight: 1.05 }}>
              Your order
            </h1>
            <p className="mt-1.5 text-[13px]" style={{ color: theme.inkSoft }}>4 lines · 30 cartons · ex. GST</p>
          </div>
          <span
            className="inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] font-medium"
            style={{ borderColor: theme.line, color: theme.ink }}
          >
            Bulk edit quantities
          </span>
        </div>
      </div>

      <div
        className="grid gap-[var(--mk-pad)] px-[var(--mk-pad)] pt-7"
        style={{ gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr" }}
      >
        {/* Lines */}
        <div
          className="overflow-hidden rounded-2xl border"
          style={{ borderColor: theme.line, backgroundColor: theme.surface }}
        >
          {lines.map((line, i) => (
            <div
              key={line.product.sku}
              className="border-b p-4 last:border-b-0"
              style={{ borderColor: theme.line }}
            >
              <div className="flex items-start gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl" style={{ backgroundColor: theme.surfaceMuted }}>
                  <Image src={line.product.image} alt={line.product.name} fill sizes="80px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-semibold" style={{ color: theme.ink }}>{line.product.name}</div>
                      <div className="mt-0.5 text-[12px]" style={{ color: theme.inkSoft }}>{line.product.sku} · {line.product.moq}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[14px] font-semibold tabular-nums" style={{ color: theme.ink }}>{line.product.price}</div>
                      <div className="text-[12px]" style={{ color: theme.inkFaint }}>/ unit</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div
                      className="flex h-9 items-center gap-3 rounded-full border px-3"
                      style={{ borderColor: line.warn ? theme.warning : theme.line }}
                    >
                      <Minus className="size-3.5" style={{ color: theme.inkSoft }} />
                      <span className="text-[13px] font-semibold tabular-nums" style={{ color: theme.ink }}>{line.qty}</span>
                      <Plus className="size-3.5" style={{ color: theme.ink }} />
                    </div>
                    <span className="text-[13px] text-muted-foreground" style={{ color: theme.inkSoft }}>
                      Remove
                    </span>
                  </div>
                  {line.warn && (
                    <div
                      className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium"
                      style={{ backgroundColor: `${theme.warning}1A`, color: theme.warning }}
                    >
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: theme.warning }} />
                      {line.warn}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="flex flex-col gap-4">
          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: theme.line, backgroundColor: theme.surface }}
          >
            <h3 className="title-serif" style={{ fontSize: tokens.h2 * 0.8, color: theme.ink }}>Order summary</h3>
            <div className="mt-4 grid gap-3 text-[13px]">
              {[
                ["Subtotal (30 cartons)", "$1,284.00"],
                ["Trade discount (Tier 3)", "−$296.40"],
                ["Pallet delivery", "Free"],
              ].map((row) => (
                <div key={row[0]} className="flex items-center justify-between">
                  <span style={{ color: theme.inkSoft }}>{row[0]}</span>
                  <span className="font-medium tabular-nums" style={{ color: row[1].startsWith("−") ? theme.positive : theme.ink }}>{row[1]}</span>
                </div>
              ))}
            </div>
            <div
              className="mt-4 flex items-center justify-between border-t pt-4"
              style={{ borderColor: theme.line }}
            >
              <span className="text-[14px] font-semibold" style={{ color: theme.ink }}>Total ex. GST</span>
              <span className="title-serif tabular-nums" style={{ fontSize: tokens.h2, color: theme.ink }}>$987.60</span>
            </div>
            <div className="mt-5 grid gap-3">
              <PrimaryButton theme={theme} full size="lg" to={TARGETS.checkout}>
                Proceed to checkout
                <ArrowRight className="size-4" />
              </PrimaryButton>
              {isSaved ? (
                <GhostButton theme={theme} full>Update saved order</GhostButton>
              ) : (
                <GhostButton theme={theme} full>Save order for later</GhostButton>
              )}
            </div>
          </div>
          <div
            className="flex items-center gap-3 rounded-2xl p-4"
            style={{ backgroundColor: theme.accentSoft }}
          >
            <Truck className="size-5 shrink-0" style={{ color: theme.accent }} />
            <span className="text-[13px]" style={{ color: theme.ink }}>
              You&apos;ve qualified for free pallet delivery, arriving in 2–4 business days.
            </span>
          </div>
        </div>
      </div>

      <div className="pt-[var(--mk-gap)]" />
      <Footer theme={theme} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Surface: Checkout  (Delivery / Payment / Approval required)
// ---------------------------------------------------------------------------

function CheckoutSurface({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const v = variant.toLowerCase();
  const step = v.includes("payment") ? 2 : v.includes("approval") ? 3 : 1;
  const isApproval = v.includes("approval");
  const isMobile = scale === "mobile";
  const steps = ["Delivery", "Payment", "Review"];

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      {/* Slim checkout header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between border-b px-[var(--mk-pad)] py-4"
        style={{ borderColor: theme.line, backgroundColor: theme.page }}
      >
        <Logo theme={theme} size={22} />
        <span className="flex items-center gap-1.5 text-[13px]" style={{ color: theme.inkSoft }}>
          <Check className="size-4" style={{ color: theme.positive }} />
          Secure checkout
        </span>
      </div>

      {/* Stepper */}
      <div className="px-[var(--mk-pad)] pt-7">
        <div className="flex items-center gap-3">
          {steps.map((s, i) => {
            const num = i + 1;
            const done = num < step;
            const active = num === step;
            return (
              <div key={s} className="flex items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex size-7 items-center justify-center rounded-full text-[12px] font-semibold"
                    style={{
                      backgroundColor: done || active ? theme.accent : theme.surfaceMuted,
                      color: done || active ? theme.accentInk : theme.inkFaint,
                    }}
                  >
                    {done ? <Check className="size-3.5" /> : num}
                  </span>
                  <span
                    className="text-[14px] font-medium"
                    style={{ color: active ? theme.ink : theme.inkFaint }}
                  >
                    {s}
                  </span>
                </div>
                {i < steps.length - 1 && <span className="h-px w-8" style={{ backgroundColor: theme.line }} />}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="grid gap-[var(--mk-pad)] px-[var(--mk-pad)] pt-7"
        style={{ gridTemplateColumns: isMobile ? "1fr" : "1.5fr 1fr" }}
      >
        <div className="flex flex-col gap-5">
          {isApproval ? (
            <ApprovalPanel theme={theme} tokens={tokens} />
          ) : step === 2 ? (
            <PaymentPanel theme={theme} tokens={tokens} />
          ) : (
            <DeliveryPanel theme={theme} tokens={tokens} />
          )}
        </div>

        {/* Order rail */}
        <div
          className="h-fit rounded-2xl border p-5"
          style={{ borderColor: theme.line, backgroundColor: theme.surface }}
        >
          <h3 className="title-serif" style={{ fontSize: tokens.h2 * 0.8, color: theme.ink }}>Order summary</h3>
          <div className="mt-4 grid gap-3">
            {PRODUCTS.slice(0, 3).map((p) => (
              <div key={p.sku} className="flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg" style={{ backgroundColor: theme.surfaceMuted }}>
                  <Image src={p.image} alt={p.name} fill sizes="48px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium" style={{ color: theme.ink }}>{p.name}</div>
                  <div className="text-[12px]" style={{ color: theme.inkSoft }}>{p.moq}</div>
                </div>
                <span className="text-[13px] font-semibold tabular-nums" style={{ color: theme.ink }}>{p.price}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2 border-t pt-4 text-[13px]" style={{ borderColor: theme.line }}>
            <div className="flex justify-between"><span style={{ color: theme.inkSoft }}>Subtotal</span><span style={{ color: theme.ink }}>$1,284.00</span></div>
            <div className="flex justify-between"><span style={{ color: theme.inkSoft }}>Trade discount</span><span style={{ color: theme.positive }}>−$296.40</span></div>
            <div className="flex justify-between"><span style={{ color: theme.inkSoft }}>GST</span><span style={{ color: theme.ink }}>$98.76</span></div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t pt-3" style={{ borderColor: theme.line }}>
            <span className="text-[14px] font-semibold" style={{ color: theme.ink }}>Total</span>
            <span className="title-serif tabular-nums" style={{ fontSize: tokens.h2 * 0.9, color: theme.ink }}>$1,086.36</span>
          </div>
        </div>
      </div>

      <div className="pb-[var(--mk-pad)] pt-[var(--mk-gap)]" />
    </div>
  );
}

function FieldLabel({ children, theme }: { children: React.ReactNode; theme: MeridianTheme }) {
  return (
    <span className="mb-1.5 block text-[12px] font-medium" style={{ color: theme.inkSoft }}>
      {children}
    </span>
  );
}

function Field({ value, theme, placeholder }: { value?: string; theme: MeridianTheme; placeholder?: string }) {
  return (
    <div
      className="flex h-11 items-center rounded-xl border px-4 text-[14px]"
      style={{ borderColor: theme.line, backgroundColor: theme.surface, color: value ? theme.ink : theme.inkFaint }}
    >
      {value ?? placeholder}
    </div>
  );
}

function DeliveryPanel({ theme, tokens }: { theme: MeridianTheme; tokens: ScaleTokens }) {
  return (
    <div className="rounded-2xl border p-6" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
      <h2 className="title-serif" style={{ fontSize: tokens.h2 * 0.9, color: theme.ink }}>Delivery details</h2>
      <p className="mt-1 text-[13px]" style={{ color: theme.inkSoft }}>Where should we send this pallet?</p>
      <div className="mt-5 grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div><FieldLabel theme={theme}>Business name</FieldLabel><Field theme={theme} value="Northcote Provisions" /></div>
          <div><FieldLabel theme={theme}>Account number</FieldLabel><Field theme={theme} value="MK-44021" /></div>
        </div>
        <div><FieldLabel theme={theme}>Delivery address</FieldLabel><Field theme={theme} value="142 High Street, Northcote VIC 3070" /></div>
        <div className="grid grid-cols-3 gap-4">
          <div><FieldLabel theme={theme}>Suburb</FieldLabel><Field theme={theme} value="Northcote" /></div>
          <div><FieldLabel theme={theme}>State</FieldLabel><Field theme={theme} value="VIC" /></div>
          <div><FieldLabel theme={theme}>Postcode</FieldLabel><Field theme={theme} value="3070" /></div>
        </div>
        <div>
          <FieldLabel theme={theme}>Delivery window</FieldLabel>
          <div className="grid grid-cols-2 gap-3">
            {["Standard · 2–4 days · Free", "Express · next day · $48"].map((opt, i) => (
              <div
                key={opt}
                className="flex items-center gap-2.5 rounded-xl border p-3.5 text-[13px]"
                style={{ borderColor: i === 0 ? theme.accent : theme.line, backgroundColor: i === 0 ? theme.accentSoft : theme.surface, color: theme.ink }}
              >
                <span className="flex size-4 items-center justify-center rounded-full border" style={{ borderColor: i === 0 ? theme.accent : theme.line }}>
                  {i === 0 && <span className="size-2 rounded-full" style={{ backgroundColor: theme.accent }} />}
                </span>
                {opt}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6">
        <PrimaryButton theme={theme} size="lg" to={TARGETS.checkoutPayment}>Continue to payment<ArrowRight className="size-4" /></PrimaryButton>
      </div>
    </div>
  );
}

function PaymentPanel({ theme, tokens }: { theme: MeridianTheme; tokens: ScaleTokens }) {
  return (
    <div className="rounded-2xl border p-6" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
      <h2 className="title-serif" style={{ fontSize: tokens.h2 * 0.9, color: theme.ink }}>Payment</h2>
      <div className="mt-5 grid gap-3">
        {[
          { label: "30-day trade account", sub: "Invoiced · net 30", active: true },
          { label: "Card payment", sub: "Visa, Mastercard, Amex", active: false },
        ].map((opt) => (
          <div
            key={opt.label}
            className="flex items-center gap-3 rounded-xl border p-4"
            style={{ borderColor: opt.active ? theme.accent : theme.line, backgroundColor: opt.active ? theme.accentSoft : theme.surface }}
          >
            <span className="flex size-5 items-center justify-center rounded-full border" style={{ borderColor: opt.active ? theme.accent : theme.line }}>
              {opt.active && <span className="size-2.5 rounded-full" style={{ backgroundColor: theme.accent }} />}
            </span>
            <div className="flex-1">
              <div className="text-[14px] font-semibold" style={{ color: theme.ink }}>{opt.label}</div>
              <div className="text-[12px]" style={{ color: theme.inkSoft }}>{opt.sub}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-4">
        <div><FieldLabel theme={theme}>Purchase order reference</FieldLabel><Field theme={theme} value="PO-2026-0418" /></div>
        <div><FieldLabel theme={theme}>Billing contact</FieldLabel><Field theme={theme} value="accounts@northcoteprovisions.com.au" /></div>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <GhostButton theme={theme} to={TARGETS.checkout}>Back</GhostButton>
        <PrimaryButton theme={theme} size="lg" to={TARGETS.checkoutReview}>Review order<ArrowRight className="size-4" /></PrimaryButton>
      </div>
    </div>
  );
}

function ApprovalPanel({ theme, tokens }: { theme: MeridianTheme; tokens: ScaleTokens }) {
  return (
    <div className="rounded-2xl border p-6" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
      <div
        className="flex items-start gap-3 rounded-xl p-4"
        style={{ backgroundColor: theme.accentSoft }}
      >
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: theme.accent, color: theme.accentInk }}>
          <User className="size-4" />
        </span>
        <div>
          <div className="text-[14px] font-semibold" style={{ color: theme.ink }}>This order needs approval</div>
          <div className="text-[13px]" style={{ color: theme.inkSoft }}>
            Orders over $1,000 require sign-off from your finance approver before
            dispatch. We&apos;ll notify them now.
          </div>
        </div>
      </div>

      <h2 className="title-serif mt-6" style={{ fontSize: tokens.h2 * 0.9, color: theme.ink }}>Approval routing</h2>
      <div className="mt-4 grid gap-3">
        {[
          { name: "You — Priya M.", role: "Procurement", state: "Submitted", done: true },
          { name: "Daniel R.", role: "Finance approver", state: "Awaiting approval", done: false },
        ].map((row) => (
          <div
            key={row.name}
            className="flex items-center gap-3 rounded-xl border p-4"
            style={{ borderColor: theme.line }}
          >
            <span
              className="flex size-9 items-center justify-center rounded-full text-[13px] font-semibold"
              style={{ backgroundColor: row.done ? theme.positive : theme.surfaceMuted, color: row.done ? "#fff" : theme.inkSoft }}
            >
              {row.done ? <Check className="size-4" /> : "2"}
            </span>
            <div className="flex-1">
              <div className="text-[14px] font-semibold" style={{ color: theme.ink }}>{row.name}</div>
              <div className="text-[12px]" style={{ color: theme.inkSoft }}>{row.role}</div>
            </div>
            <span
              className="rounded-full px-3 py-1 text-[12px] font-medium"
              style={{ backgroundColor: row.done ? `${theme.positive}1A` : `${theme.warning}1A`, color: row.done ? theme.positive : theme.warning }}
            >
              {row.state}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <FieldLabel theme={theme}>Note for approver (optional)</FieldLabel>
        <div
          className="rounded-xl border p-4 text-[13px]"
          style={{ borderColor: theme.line, color: theme.inkSoft, minHeight: 72 }}
        >
          Autumn restock for the Northcote store refresh — needs to land before
          the 20th. Thanks!
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <GhostButton theme={theme}>Save as draft</GhostButton>
        <PrimaryButton theme={theme} size="lg" to={TARGETS.home}>Send for approval<ArrowRight className="size-4" /></PrimaryButton>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Surface: About us  (Brand story / Credentials)
// ---------------------------------------------------------------------------

function AboutSurface({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const isCredentials = variant.toLowerCase().includes("credential");
  const isMobile = scale === "mobile";

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      <TopBar theme={theme} scale={scale} />

      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <div className="mx-auto max-w-3xl text-center">
          <div className="text-[11px] font-semibold uppercase" style={{ color: theme.accent, letterSpacing: "0.18em" }}>
            Our story
          </div>
          <h1 className="title-serif mt-3" style={{ fontSize: tokens.h1, color: theme.ink, lineHeight: 1.03, letterSpacing: "-0.02em" }}>
            Made to be used, every single day.
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed" style={{ color: theme.inkSoft }}>
            Since 1994, Meridian has supplied independent retailers, hospitality
            venues and design studios with kitchenware that earns its place on the
            bench. We work directly with makers to keep quality high and trade
            pricing fair.
          </p>
        </div>
      </section>

      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: isMobile ? "4 / 3" : "16 / 7", borderRadius: tokens.radius + 8 }}>
          <Image src="/meridian/meridian-workshop.png" alt="Maker shaping clay" fill sizes="100vw" className="object-cover" />
        </div>
      </section>

      {isCredentials ? (
        <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${isMobile ? 2 : 4}, 1fr)` }}>
            {[
              ["1994", "Founded in Melbourne"],
              ["1,800+", "Active stockists"],
              ["140", "Independent makers"],
              ["32 yrs", "Trading to the trade"],
            ].map((stat) => (
              <div
                key={stat[1]}
                className="rounded-2xl border p-5"
                style={{ borderColor: theme.line, backgroundColor: theme.surface }}
              >
                <div className="title-serif" style={{ fontSize: tokens.h1 * 0.6, color: theme.accent }}>{stat[0]}</div>
                <div className="mt-1 text-[13px]" style={{ color: theme.inkSoft }}>{stat[1]}</div>
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-4" style={{ gridTemplateColumns: `repeat(${isMobile ? 1 : 3}, 1fr)` }}>
            {[
              ["B Corp Certified", "Independently verified social & environmental standards."],
              ["Ethical sourcing", "Direct maker relationships, audited annually."],
              ["Carbon-neutral freight", "Offset pallet logistics across Australia."],
            ].map((c) => (
              <div key={c[0]} className="rounded-2xl border p-5" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
                <span className="flex size-10 items-center justify-center rounded-full" style={{ backgroundColor: theme.accentSoft, color: theme.accent }}>
                  <Check className="size-5" />
                </span>
                <div className="mt-3 text-[15px] font-semibold" style={{ color: theme.ink }}>{c[0]}</div>
                <div className="mt-1 text-[13px] leading-relaxed" style={{ color: theme.inkSoft }}>{c[1]}</div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
          <div className="grid gap-[var(--mk-pad)]" style={{ gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr" }}>
            <div>
              <h2 className="title-serif" style={{ fontSize: tokens.h2, color: theme.ink }}>From the maker&apos;s bench to yours</h2>
              <p className="mt-4 text-[14px] leading-relaxed" style={{ color: theme.inkSoft }}>
                Every Meridian piece begins with the people who make it. We travel
                to small workshops and family-run factories to find honest, durable
                goods — then bring them to you at trade prices that make sense.
              </p>
              <p className="mt-3 text-[14px] leading-relaxed" style={{ color: theme.inkSoft }}>
                No middlemen, no inflated RRPs, no minimum that locks out the small
                independent. Just beautiful things, built to be used.
              </p>
              <div className="mt-6"><GhostButton theme={theme}>Meet our makers</GhostButton></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {["/meridian/meridian-product-mugs.png", "/meridian/meridian-product-boards.png", "/meridian/meridian-product-linens.png", "/meridian/meridian-product-glassware.png"].map((src) => (
                <div key={src} className="relative w-full overflow-hidden" style={{ aspectRatio: "1 / 1", borderRadius: tokens.radius }}>
                  <Image src={src} alt="" fill sizes="40vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="pt-[var(--mk-gap)]" />
      <Footer theme={theme} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Surface: Contact us  (Sales / Support / Account manager)
// ---------------------------------------------------------------------------

function ContactSurface({
  theme,
  tokens,
  scale,
  variant,
}: {
  theme: MeridianTheme;
  tokens: ScaleTokens;
  scale: MeridianScale;
  variant: string;
}) {
  const v = variant.toLowerCase();
  const isAccountManager = v.includes("account");
  const isSupport = v.includes("support");
  const isMobile = scale === "mobile";
  const intent = isAccountManager ? "Account manager" : isSupport ? "Support" : "New trade enquiry";

  return (
    <div className="flex min-h-full flex-col" style={{ backgroundColor: theme.page }}>
      <TopBar theme={theme} scale={scale} />

      <section className="px-[var(--mk-pad)] pt-[var(--mk-gap)]">
        <div className="text-center">
          <div className="text-[11px] font-semibold uppercase" style={{ color: theme.accent, letterSpacing: "0.18em" }}>
            We&apos;re here to help
          </div>
          <h1 className="title-serif mt-3" style={{ fontSize: tokens.h1 * 0.85, color: theme.ink, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            Talk to the Meridian team
          </h1>
        </div>
      </section>

      <div
        className="grid gap-[var(--mk-pad)] px-[var(--mk-pad)] pt-[var(--mk-gap)]"
        style={{ gridTemplateColumns: isMobile ? "1fr" : "0.9fr 1.1fr" }}
      >
        {/* Routing / context */}
        <div className="flex flex-col gap-4">
          {isAccountManager ? (
            <div className="rounded-2xl border p-5" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
              <div className="flex items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-full title-serif text-[20px]" style={{ backgroundColor: theme.accentSoft, color: theme.accent }}>
                  DR
                </span>
                <div>
                  <div className="text-[15px] font-semibold" style={{ color: theme.ink }}>Daniel Reyes</div>
                  <div className="text-[13px]" style={{ color: theme.inkSoft }}>Your account manager</div>
                </div>
              </div>
              <div className="mt-4 grid gap-3 text-[13px]">
                <span className="flex items-center gap-2.5" style={{ color: theme.ink }}><Phone className="size-4" style={{ color: theme.accent }} />+61 3 9412 0044</span>
                <span className="flex items-center gap-2.5" style={{ color: theme.ink }}><Mail className="size-4" style={{ color: theme.accent }} />daniel.r@meridianhomewares.com</span>
              </div>
              <div className="mt-4"><PrimaryButton theme={theme} full>Book a call</PrimaryButton></div>
            </div>
          ) : (
            <>
              {[
                { icon: Phone, h: isSupport ? "Order support" : "Trade sales", sub: "+61 3 9412 0044", note: "Mon–Fri, 8am–6pm AEST" },
                { icon: Mail, h: "Email", sub: isSupport ? "support@meridianhomewares.com" : "trade@meridianhomewares.com", note: "Replies within 4 hours" },
                { icon: MapPin, h: "Showroom", sub: "26 Sackville St, Collingwood VIC", note: "By appointment" },
              ].map((c) => (
                <div key={c.h} className="flex items-start gap-3 rounded-2xl border p-4" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: theme.accentSoft, color: theme.accent }}>
                    <c.icon className="size-[18px]" />
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold" style={{ color: theme.ink }}>{c.h}</div>
                    <div className="text-[13px]" style={{ color: theme.ink }}>{c.sub}</div>
                    <div className="text-[12px]" style={{ color: theme.inkFaint }}>{c.note}</div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Form */}
        <div className="rounded-2xl border p-6" style={{ borderColor: theme.line, backgroundColor: theme.surface }}>
          <div className="mb-5 flex flex-wrap gap-2">
            {["New trade enquiry", "Support", "Account manager"].map((t) => (
              <span
                key={t}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium"
                style={{
                  backgroundColor: t === intent ? theme.accent : theme.surfaceMuted,
                  color: t === intent ? theme.accentInk : theme.inkSoft,
                }}
              >
                {t}
              </span>
            ))}
          </div>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div><FieldLabel theme={theme}>Your name</FieldLabel><Field theme={theme} placeholder="Jane Smith" /></div>
              <div><FieldLabel theme={theme}>Business name</FieldLabel><Field theme={theme} placeholder="Your store" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><FieldLabel theme={theme}>Email</FieldLabel><Field theme={theme} placeholder="you@store.com" /></div>
              <div><FieldLabel theme={theme}>Phone</FieldLabel><Field theme={theme} placeholder="+61…" /></div>
            </div>
            {!isSupport && !isAccountManager && (
              <div><FieldLabel theme={theme}>Estimated monthly volume</FieldLabel><Field theme={theme} value="$2,000 – $5,000" /></div>
            )}
            {isSupport && (
              <div><FieldLabel theme={theme}>Order reference</FieldLabel><Field theme={theme} placeholder="MK-2026-…" /></div>
            )}
            <div>
              <FieldLabel theme={theme}>How can we help?</FieldLabel>
              <div className="rounded-xl border p-4 text-[13px]" style={{ borderColor: theme.line, color: theme.inkFaint, minHeight: 96 }}>
                Tell us a little about what you&apos;re looking for…
              </div>
            </div>
            <PrimaryButton theme={theme} full size="lg" to={TARGETS.home}>
              {isSupport ? "Submit support request" : isAccountManager ? "Message Daniel" : "Send enquiry"}
              <ArrowRight className="size-4" />
            </PrimaryButton>
          </div>
        </div>
      </div>

      <div className="pt-[var(--mk-gap)]" />
      <Footer theme={theme} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------

export function MeridianSurface({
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
  const theme = getTheme(colorMode);
  const tokens = getScaleTokens(scale);
  const name = surface.name.toLowerCase();

  let screen: React.ReactNode;
  if (name.startsWith("home")) {
    screen = <HomeSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("product")) {
    screen = <ProductsSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("cart")) {
    screen = <CartSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("checkout")) {
    screen = <CheckoutSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("about")) {
    screen = <AboutSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else if (name.startsWith("contact")) {
    screen = <ContactSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  } else {
    screen = <HomeSurface theme={theme} tokens={tokens} scale={scale} variant={label} />;
  }

  return (
    <div
      className="font-sans"
      style={
        {
          "--mk-pad": `${tokens.pad}px`,
          "--mk-gap": `${tokens.gap}px`,
          backgroundColor: theme.page,
          color: theme.ink,
        } as React.CSSProperties
      }
    >
      {screen}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Thumbnail — a faithful, scaled-down miniature of the real screen, used for
// the small high-fidelity previews on the surfaces listing page. It renders
// the actual MeridianSurface at its true frame width and scales it down with
// a CSS transform so the preview matches the canvas exactly (just smaller).
// ---------------------------------------------------------------------------

const MERIDIAN_FRAME_WIDTH: Record<MeridianScale, number> = {
  desktop: 1180,
  tablet: 720,
  mobile: 390,
};

export function MeridianSurfaceThumbnail({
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
  const frameWidth = MERIDIAN_FRAME_WIDTH[scale];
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
            // Render enough vertical content to fill the preview once scaled,
            // anchored to the top so the header + hero are always visible.
            height: frameWidth * 1.4,
            transform: `scale(${thumbScale})`,
          }}
        >
          <MeridianSurface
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
