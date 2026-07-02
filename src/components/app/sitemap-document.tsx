"use client";

import { useMemo, useState } from "react";
import {
  ChevronRight,
  Globe,
  Lock,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Northwind Traders sitemap artifact.
 *
 * Route-level structure for the B2B ecommerce experience, split into a public
 * tree (anything reachable while unauthenticated) and an authenticated tree
 * (the signed-in trade workspace). Checkout is modelled as a focused, linear
 * route with no global navigation. The two trees together total 28 routes,
 * which the Foundation card summarises as "28 routes total".
 */

type Access = "public" | "auth" | "checkout";

type RouteNode = {
  /** URL segment relative to the parent, or absolute path for tree roots. */
  path: string;
  /** Human label shown next to the route. */
  label: string;
  /** Optional note describing the route's purpose or behaviour. */
  note?: string;
  /** Marks a route that is dynamic (e.g. /products/[slug]). */
  dynamic?: boolean;
  /** Phase-2 / later routes render muted so MVP scope reads clearly. */
  later?: boolean;
  children?: RouteNode[];
};

type Tree = {
  id: Access;
  title: string;
  summary: string;
  icon: LucideIcon;
  root: RouteNode;
};

const TREES: Tree[] = [
  {
    id: "public",
    title: "Public",
    summary: "Reachable without an account. Pricing and stock stay hidden until sign-in.",
    icon: Globe,
    root: {
      path: "/",
      label: "Home",
      note: "Trade landing with sign-in prompt and account-request entry point.",
      children: [
        {
          path: "/products",
          label: "Catalogue",
          note: "Full SKU range, browse and search. Prices masked until authenticated.",
          children: [
            {
              path: "/products/[category]",
              label: "Category listing",
              note: "Department → category, 2 levels deep max.",
              dynamic: true,
              children: [
                {
                  path: "/products/[category]/[slug]",
                  label: "Product detail",
                  note: "Specs and substitutes; account price and branch stock gated.",
                  dynamic: true,
                },
              ],
            },
            {
              path: "/search",
              label: "Search results",
              note: "Query + filters, shared with the authenticated tree.",
            },
          ],
        },
        {
          path: "/about",
          label: "About",
          note: "Brand story and credentials — trust-building support surface.",
        },
        {
          path: "/contact",
          label: "Contact",
          note: "Branch finder and enquiry routing by intent.",
        },
        {
          path: "/request-account",
          label: "Request a trade account",
          note: "Application form; the primary public conversion path.",
        },
        {
          path: "/help",
          label: "Help centre",
          note: "Ordering, delivery and account FAQs.",
        },
        {
          path: "/legal",
          label: "Legal",
          note: "Terms, privacy and trade terms.",
          children: [
            {
              path: "/legal/[doc]",
              label: "Policy document",
              dynamic: true,
            },
          ],
        },
        {
          path: "/sign-in",
          label: "Sign in",
          note: "Account sign-in; entry to the authenticated tree.",
        },
      ],
    },
  },
  {
    id: "auth",
    title: "Authenticated",
    summary: "The signed-in trade workspace. Account pricing, stock and history throughout.",
    icon: Lock,
    root: {
      path: "/account",
      label: "Dashboard",
      note: "Account home — quick reorder, recent orders, saved carts, branch picker.",
      children: [
        {
          path: "/orders",
          label: "Orders",
          note: "History, status and reorder.",
          children: [
            {
              path: "/orders/[id]",
              label: "Order detail",
              note: "Lines, fulfilment and per-line backorder dates.",
              dynamic: true,
            },
            {
              path: "/orders/reorder",
              label: "Reorder",
              note: "One-click reorder from history — the priority journey.",
            },
          ],
        },
        {
          path: "/saved-carts",
          label: "Saved carts",
          note: "Reusable buying lists for high-volume accounts.",
        },
        {
          path: "/quotes",
          label: "Quotes",
          note: "Request, review and convert an approved quote to an order.",
          later: true,
          children: [
            {
              path: "/quotes/[id]",
              label: "Quote detail",
              dynamic: true,
              later: true,
            },
          ],
        },
        {
          path: "/approvals",
          label: "Approvals",
          note: "Approver queue for carts and quotes above a threshold.",
        },
        {
          path: "/settings",
          label: "Account settings",
          note: "Users, branches, delivery addresses and pricing tier.",
          children: [
            {
              path: "/settings/users",
              label: "Users & approvals",
            },
            {
              path: "/settings/branches",
              label: "Branches",
              note: "Default branch and delivery addresses.",
            },
            {
              path: "/settings/invoices",
              label: "Invoices",
              note: "Statements and net-terms billing.",
            },
          ],
        },
      ],
    },
  },
  {
    id: "checkout",
    title: "Checkout",
    summary: "Self-contained, linear workspace. No global navigation — focused on completion.",
    icon: ShoppingCart,
    root: {
      path: "/cart",
      label: "Cart",
      note: "Bulk quantity editing, low-stock and delivery warnings.",
      children: [
        {
          path: "/checkout/delivery",
          label: "1 · Delivery",
          note: "Delivery or branch pickup; PO reference.",
        },
        {
          path: "/checkout/review",
          label: "2 · Review & approval",
          note: "Approval step for accounts that require it.",
        },
        {
          path: "/checkout/confirmation",
          label: "3 · Confirmation",
          note: "Order placed; tracking and reorder prompt.",
        },
      ],
    },
  },
];

/** Counts every route in a tree, including the root. */
function countNodes(node: RouteNode): number {
  return 1 + (node.children?.reduce((sum, child) => sum + countNodes(child), 0) ?? 0);
}

const TOTAL_ROUTES = TREES.reduce((sum, tree) => sum + countNodes(tree.root), 0);

function RouteRow({ node, depth }: { node: RouteNode; depth: number }) {
  const hasChildren = Boolean(node.children?.length);

  return (
    <li className="relative">
      <div
        className={cn(
          "group flex items-start gap-2 rounded-lg py-1.5 pr-2 transition-colors hover:bg-[#F2F2F3]",
          node.later && "opacity-60"
        )}
        style={{ paddingLeft: depth === 0 ? 0 : 8 }}
      >
        <ChevronRight
          className={cn(
            "mt-0.5 size-3.5 shrink-0 text-muted-foreground/50",
            !hasChildren && "opacity-0"
          )}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              className={cn(
                "font-medium leading-tight",
                depth === 0 ? "text-[14px]" : "text-[13px]"
              )}
            >
              {node.label}
            </span>
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted-foreground">
              {node.path}
            </code>
            {node.dynamic ? (
              <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                dynamic
              </Badge>
            ) : null}
            {node.later ? (
              <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                Phase 2
              </Badge>
            ) : null}
          </div>
          {node.note ? (
            <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">
              {node.note}
            </p>
          ) : null}
        </div>
      </div>

      {hasChildren ? (
        <ul className="ml-[7px] space-y-0.5 border-l border-dashed pl-3">
          {node.children!.map((child) => (
            <RouteRow key={child.path} node={child} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export const SITEMAP_ROUTE_COUNT = TOTAL_ROUTES;

export function SitemapDocument() {
  const [activeTree, setActiveTree] = useState<Access | "all">("all");

  const visibleTrees = useMemo(
    () => (activeTree === "all" ? TREES : TREES.filter((tree) => tree.id === activeTree)),
    [activeTree]
  );

  const filters: { id: Access | "all"; label: string }[] = [
    { id: "all", label: "All routes" },
    ...TREES.map((tree) => ({ id: tree.id, label: tree.title })),
  ];

  return (
    <div className="space-y-4">
      {/* Summary band — mirrors the artifact card copy on Foundation. */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-1 text-muted-foreground">Route footprint</div>
            <p className="max-w-prose text-[13.5px] leading-relaxed text-muted-foreground">
              {TOTAL_ROUTES} routes across public and authenticated trees. Product pages stay
              two levels deep at most, and checkout is a self-contained, three-step linear
              route with no global navigation.
            </p>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="title-serif text-[34px] leading-none">{TOTAL_ROUTES}</span>
            <span className="text-[12px] text-muted-foreground">routes</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {filters.map((filter) => {
            const isActive = activeTree === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveTree(filter.id)}
                aria-pressed={isActive}
                className={cn(
                  "inline-flex h-7 items-center rounded-lg border px-2.5 text-[12px] font-medium transition-colors",
                  isActive
                    ? "border-[#E2E2E5] bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                    : "border-transparent text-muted-foreground hover:bg-[#F2F2F3]"
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Route trees */}
      <div className="grid gap-4 lg:grid-cols-2">
        {visibleTrees.map((tree) => {
          const TreeIcon = tree.icon;
          const routeCount = countNodes(tree.root);
          return (
            <section
              key={tree.id}
              className={cn(
                "overflow-hidden rounded-xl border bg-background",
                activeTree === "all" && tree.id === "checkout" && "lg:col-span-2"
              )}
            >
              <header className="flex items-start gap-3 border-b bg-muted/20 px-5 py-4">
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground">
                  <TreeIcon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-[17px] font-medium leading-tight">
                      {tree.title}
                    </h2>
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {routeCount} {routeCount === 1 ? "route" : "routes"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
                    {tree.summary}
                  </p>
                </div>
              </header>
              <ul className="space-y-0.5 p-3">
                <RouteRow node={tree.root} depth={0} />
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
