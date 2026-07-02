"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  CircleHelp,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Status = "Draft" | "In review" | "Approved" | "Built" | "Deprecated";
type Priority = "P0" | "P1" | "P2";

type Step = { actor: "Actor" | "System"; text: string };
type BusinessRule = { id: string; name: string; text: string };
type EdgeCase = { case: string; behaviour: string; message?: string };
type AcceptanceScenario = { name: string; given: string[]; when: string; then: string[] };

type UseCase = {
  id: string;
  ref: string;
  title: string;
  status: Status;
  priority: Priority;
  persona: string;
  category: "Core path" | "Entry point" | "Edge case";

  // 1. Summary & intent
  summary: string;
  userStory: { role: string; capability: string; outcome: string };

  // 2. Actors & stakeholders
  primaryActor: string;
  supportingActors: string[];
  stakeholders: { who: string; interest: string }[];

  // 3. Scope, trigger & context
  inScope: string[];
  outOfScope: string[];
  trigger: string;
  surface: string;

  // 4. Preconditions & postconditions
  preconditions: string[];
  successGuarantee: string;
  failureGuarantee: string;

  // 5 + 6. Main success scenario + alternate flows
  mainScenario: Step[];
  alternateFlows: { at: string; text: string }[];

  // 7. Business rules
  businessRules: BusinessRule[];

  // 8. Data & state
  entities: { name: string; fields: string }[];
  stateTransitions: { term: string; text: string }[];

  // 10. UI / UX
  uiStates: string[];

  // 11. Edge cases
  edgeCases: EdgeCase[];

  // 13. Acceptance criteria
  acceptance: AcceptanceScenario[];

  // 14. Open questions & assumptions
  assumptions: string[];
  openQuestions: string[];

  // Optional dependency links (by ref)
  dependsOn?: string[];
  related?: string[];
};

const USE_CASES: UseCase[] = [
  {
    id: "routine-reorder",
    ref: "UC-ORDER-001",
    title: "Routine reorder",
    status: "Approved",
    priority: "P0",
    persona: "Reorderer",
    category: "Core path",
    summary:
      "Lets a high-volume account reorder a saved basket in a few steps, with branch stock and contract pricing confirmed before checkout. This is the spine of the storefront: the route a routine reorder takes, and the path every other flow branches from or returns to.",
    userStory: {
      role: "high-volume buyer",
      capability: "reorder a saved basket in a few steps",
      outcome: "I can replenish routine stock without rebuilding the order each time",
    },
    primaryActor: "Reorderer (logged-in trade buyer)",
    supportingActors: ["Pronto ERP (stock and pricing)", "Approval service", "Fulfilment service"],
    stakeholders: [
      { who: "Sales", interest: "Wants routine reordering frictionless to protect recurring revenue." },
      { who: "Operations", interest: "Wants branch stock reconciled so promises are kept." },
    ],
    inScope: [
      "Opening a saved order or reordering from history.",
      "Editing quantities at scale in a bulk cart.",
      "Confirming branch stock and contract pricing before checkout.",
      "Routing over-threshold orders to approval.",
    ],
    outOfScope: [
      "Creating discount codes or promotions.",
      "Quote generation (see UC-ORDER-004).",
      "First-time account onboarding and credit setup.",
    ],
    trigger: "Buyer opens a saved order or selects reorder from order history on the dashboard.",
    surface: "Account dashboard, bulk cart, checkout.",
    preconditions: [
      "Buyer is authenticated against an active account.",
      "At least one saved order or prior order exists.",
    ],
    successGuarantee:
      "An order is placed (or routed to approval) with branch-confirmed stock and contract pricing, and the buyer is handed back to reorder or track.",
    failureGuarantee:
      "The cart and its totals are unchanged, no order is placed, and the buyer sees a specific reason.",
    mainScenario: [
      { actor: "Actor", text: "Buyer finds known SKUs by code, history or category, with account pricing surfaced inline." },
      { actor: "System", text: "Shows branch-level availability and pickup options on the product and in the cart." },
      { actor: "Actor", text: "Buyer edits quantities at scale, using saved orders and one-click reorder for frequent baskets." },
      { actor: "System", text: "Routes orders over the account threshold to an approver before they can be placed." },
      { actor: "System", text: "Confirms the order, the fulfilment method, and a clear handback to reorder or track." },
    ],
    alternateFlows: [
      { at: "at step 2", text: "Chosen branch cannot fulfil: hand off to the backorder flow (UC-ORDER-005)." },
      { at: "at step 4", text: "Order is below the approval threshold: skip approval and place directly." },
    ],
    businessRules: [
      { id: "BR-1", name: "Authenticated pricing", text: "Contract pricing is only ever shown to an authenticated buyer; never expose it to a guest." },
      { id: "BR-2", name: "Branch-aware stock", text: "Availability is reconciled to Pronto ERP and resolved per branch before checkout." },
      { id: "BR-3", name: "Approval threshold", text: "Orders at or above the account threshold must be approved before placement." },
    ],
    entities: [
      { name: "SavedOrder", fields: "id, account_ref, line_items[], last_ordered_at" },
      { name: "Cart", fields: "id, branch_ref, line_items[], requires_approval" },
    ],
    stateTransitions: [
      { term: "Pricing", text: "Guest → authenticated reveals contract pricing." },
      { term: "Stock", text: "In stock → low stock → backorder, reconciled to Pronto ERP." },
      { term: "Fulfilment", text: "Pickup ↔ delivery, with the chosen branch carried through to confirmation." },
    ],
    uiStates: [
      "Default: saved orders and history surfaced on the dashboard.",
      "Bulk cart: quantity editing at scale with running totals.",
      "Approval pending: order locked with clear status.",
    ],
    edgeCases: [
      { case: "Branch out of stock", behaviour: "Offer backorder, transfer, or substitute", message: "Not available at your branch; here are your options." },
      { case: "Price changed since last order", behaviour: "Surface the new contract price before checkout", message: "Pricing was updated for some items." },
    ],
    acceptance: [
      {
        name: "Reorder a saved basket within threshold",
        given: ["an authenticated buyer with a saved order", "all items in stock at the chosen branch"],
        when: "the buyer reorders the saved basket below the approval threshold",
        then: ["the order is placed", "the buyer is handed back to track or reorder"],
      },
      {
        name: "Over-threshold order routes to approval",
        given: ["a saved basket above the account approval threshold"],
        when: "the buyer attempts to place the order",
        then: ["the order is routed to an approver", "the buyer sees a pending-approval status"],
      },
    ],
    assumptions: ["Approval thresholds are configured per account."],
    openQuestions: ["Confirm whether thresholds vary by buyer role within an account."],
    related: ["UC-ORDER-002", "UC-ORDER-005"],
  },
  {
    id: "approval",
    ref: "UC-ORDER-002",
    title: "Order approval",
    status: "Approved",
    priority: "P0",
    persona: "Approver",
    category: "Core path",
    summary:
      "Orders over an account threshold route to an approver, who reviews line items and pricing before the order is placed. Approval is treated as a first-class step in the flow, not an exception, because it gates the highest-value orders.",
    userStory: {
      role: "account approver",
      capability: "review and decide on orders awaiting approval",
      outcome: "high-value orders are checked before they are placed",
    },
    primaryActor: "Approver",
    supportingActors: ["Notification service", "Pricing service"],
    stakeholders: [
      { who: "Finance", interest: "Wants high-value orders checked before commitment." },
      { who: "Buyer", interest: "Wants a fast, transparent decision." },
    ],
    inScope: [
      "An approval queue ranked by value and age.",
      "Reviewing line items and contract pricing in one view.",
      "Approving or returning with a required reason.",
    ],
    outOfScope: ["Setting the approval threshold (account admin).", "Multi-step approval chains (see Open questions)."],
    trigger: "An order at or above the account threshold is submitted by a buyer.",
    surface: "Approval queue, order review.",
    preconditions: ["Approver is authenticated with approval rights.", "At least one order is pending approval."],
    successGuarantee: "The order is approved (and placed) or returned with a reason, and the buyer is notified in-flow.",
    failureGuarantee: "The order stays pending; nothing is placed or returned silently.",
    mainScenario: [
      { actor: "System", text: "Approver sees pending orders ranked by value and age." },
      { actor: "Actor", text: "Approver reviews line items, quantities and contract pricing in a single view." },
      { actor: "Actor", text: "Approver approves, or returns the order with a required reason." },
      { actor: "System", text: "Buyer is notified of the outcome inside the flow, not by email alone." },
    ],
    alternateFlows: [
      { at: "at step 3", text: "Approver returns the order: a reason is mandatory before the return is accepted." },
    ],
    businessRules: [
      { id: "BR-1", name: "Reason on return", text: "A returned order must carry an approver reason." },
      { id: "BR-2", name: "Consistent pricing", text: "Contract pricing must match between the buyer and approver views." },
    ],
    entities: [{ name: "Order", fields: "id, status, approver_ref, return_reason" }],
    stateTransitions: [
      { term: "Approval", text: "Draft → pending approval → approved or returned." },
    ],
    uiStates: ["Queue: ranked pending orders.", "Review: line items and pricing.", "Decided: approved or returned with reason."],
    edgeCases: [
      { case: "Order edited after submission", behaviour: "Re-queue for fresh review", message: "This order changed and needs review again." },
    ],
    acceptance: [
      {
        name: "Return requires a reason",
        given: ["an order pending approval"],
        when: "the approver returns it without a reason",
        then: ["the return is blocked", "the approver is prompted for a reason"],
      },
    ],
    assumptions: ["Single-step approval is sufficient for launch."],
    openQuestions: ["Do any accounts need multi-step approval chains?"],
    related: ["UC-ORDER-001"],
  },
  {
    id: "occasional-purchase",
    ref: "UC-ORDER-003",
    title: "Occasional buyer purchase",
    status: "In review",
    priority: "P1",
    persona: "Occasional buyer",
    category: "Entry point",
    summary:
      "An occasional buyer discovers Northwind, finds the right part at their price, and confirms it is in stock nearby. Pricing is revealed only after sign-in.",
    userStory: {
      role: "occasional buyer",
      capability: "find the right part at my price and confirm stock nearby",
      outcome: "I can buy confidently without an account manager",
    },
    primaryActor: "Occasional buyer",
    supportingActors: ["Search service", "Pronto ERP"],
    stakeholders: [{ who: "Sales", interest: "Wants to convert occasional buyers into accounts." }],
    inScope: ["Search and guided category browse.", "Sign-in to reveal contract pricing.", "Branch stock confirmation."],
    outOfScope: ["Account creation and credit terms.", "Bulk reordering (see UC-ORDER-001)."],
    trigger: "Buyer arrives via search or category browse.",
    surface: "Catalogue, product, checkout.",
    preconditions: ["The catalogue is browsable without authentication."],
    successGuarantee: "The buyer places an order with a clear fulfilment choice at their contract price.",
    failureGuarantee: "No order is placed and pricing is never exposed unauthenticated.",
    mainScenario: [
      { actor: "Actor", text: "Buyer finds the right part via search or guided category browse." },
      { actor: "Actor", text: "Buyer authenticates to reveal contract pricing for the account." },
      { actor: "System", text: "Confirms branch-level availability and pickup options." },
      { actor: "Actor", text: "Buyer places the order with a clear fulfilment choice." },
    ],
    alternateFlows: [
      { at: "at step 3", text: "Item is out of stock: offer a substitution (UC-ORDER-007)." },
    ],
    businessRules: [
      { id: "BR-1", name: "Authenticated pricing", text: "Contract pricing is revealed only after sign-in." },
      { id: "BR-2", name: "Branch-aware stock", text: "Availability is resolved per branch before checkout." },
    ],
    entities: [{ name: "Product", fields: "sku, branch_stock[], contract_price" }],
    stateTransitions: [
      { term: "Pricing", text: "Guest → authenticated reveals contract pricing." },
      { term: "Stock", text: "In stock → low stock → backorder, branch-aware." },
    ],
    uiStates: ["Guest browse: list price hidden.", "Authenticated: contract pricing shown."],
    edgeCases: [
      { case: "Sign-in fails", behaviour: "Keep cart, prompt retry", message: "Sign in to see your pricing." },
    ],
    acceptance: [
      {
        name: "Pricing hidden until sign-in",
        given: ["a guest browsing the catalogue"],
        when: "the guest views a product",
        then: ["contract pricing is not shown", "a sign-in prompt is offered"],
      },
    ],
    assumptions: ["Occasional buyers already have an account to sign into."],
    openQuestions: ["Should new visitors be offered a guided account request?"],
    related: ["UC-ORDER-007"],
  },
  {
    id: "quote-to-order",
    ref: "UC-ORDER-004",
    title: "Quote to order",
    status: "In review",
    priority: "P1",
    persona: "Reorderer",
    category: "Edge case",
    summary:
      "A buyer requests pricing on a large or non-standard order and converts the approved quote into a cart without re-entering line items.",
    userStory: {
      role: "buyer",
      capability: "convert an approved quote into an order",
      outcome: "I do not have to re-enter line items after a quote",
    },
    primaryActor: "Reorderer",
    supportingActors: ["Sales (quoting)", "Pricing service"],
    stakeholders: [{ who: "Sales", interest: "Wants quotes to convert cleanly without rekeying." }],
    inScope: ["Requesting a quote.", "Converting an approved quote into a cart.", "Placing the order through standard checkout."],
    outOfScope: ["Negotiating the quote (offline).", "Approval logic (see UC-ORDER-002)."],
    trigger: "Buyer requests pricing on a large or non-standard line set.",
    surface: "Quote request, cart, checkout.",
    preconditions: ["A buyer has a saved basket or non-standard line set."],
    successGuarantee: "An approved quote becomes a cart with line-level pricing carried through unchanged.",
    failureGuarantee: "No order is created if the quote is not approved; the basket is preserved.",
    mainScenario: [
      { actor: "Actor", text: "Buyer requests pricing on a large or non-standard order." },
      { actor: "System", text: "Sales returns an approved quote with line-level pricing." },
      { actor: "Actor", text: "Buyer converts the approved quote into a cart without re-entering line items." },
      { actor: "Actor", text: "Buyer places the order through the standard checkout and approval path." },
    ],
    alternateFlows: [{ at: "at step 2", text: "Quote is declined or expires: the basket is preserved and the buyer is notified." }],
    businessRules: [
      { id: "BR-1", name: "Price carry-through", text: "Quote pricing carries through to the cart unchanged." },
    ],
    entities: [{ name: "Quote", fields: "id, status, line_items[], expires_at" }],
    stateTransitions: [{ term: "Quote", text: "Requested → quoted → approved → converted to order." }],
    uiStates: ["Requested: awaiting quote.", "Quoted: convert action available.", "Expired: re-request prompt."],
    edgeCases: [
      { case: "Quote expired before conversion", behaviour: "Block conversion, offer re-request", message: "This quote has expired." },
    ],
    acceptance: [
      {
        name: "Approved quote converts without rekeying",
        given: ["an approved quote with line-level pricing"],
        when: "the buyer converts the quote",
        then: ["a cart is created with the same line items", "quote pricing is preserved"],
      },
    ],
    assumptions: ["Quotes are produced by Sales, not auto-generated."],
    openQuestions: ["Confirm expected quote turnaround SLAs and how status is communicated."],
    related: ["UC-ORDER-001", "UC-ORDER-002"],
  },
  {
    id: "backorder",
    ref: "UC-ORDER-005",
    title: "Backorder",
    status: "Draft",
    priority: "P1",
    persona: "Reorderer",
    category: "Edge case",
    summary:
      "The SKU is unavailable at the chosen branch; the buyer is offered a backorder date, a transfer, or a substitute. An out-of-stock SKU always offers a next action, never a dead end.",
    userStory: {
      role: "buyer",
      capability: "see options when my branch cannot fulfil",
      outcome: "I can still complete the order instead of abandoning it",
    },
    primaryActor: "Reorderer",
    supportingActors: ["Pronto ERP", "Branch transfer service"],
    stakeholders: [{ who: "Operations", interest: "Wants fulfilment promises to stay realistic." }],
    inScope: ["Detecting branch unavailability.", "Offering backorder, transfer, or substitute.", "Continuing in-flow."],
    outOfScope: ["Substitution mapping logic (see UC-ORDER-007)."],
    trigger: "Stock check finds the chosen branch cannot fulfil.",
    surface: "Product, cart, checkout.",
    preconditions: ["A SKU is in the cart and a branch is selected."],
    successGuarantee: "The buyer selects an option (backorder, transfer, or substitute) and continues without leaving the flow.",
    failureGuarantee: "The buyer is never left at a dead end with no next action.",
    mainScenario: [
      { actor: "System", text: "Detects that the SKU is unavailable at the chosen branch." },
      { actor: "System", text: "Presents a backorder date, a branch transfer, or a substitute." },
      { actor: "Actor", text: "Buyer selects an option and continues without leaving the flow." },
    ],
    alternateFlows: [{ at: "at step 2", text: "No substitute exists: offer backorder or transfer only." }],
    businessRules: [
      { id: "BR-1", name: "Always a next action", text: "An out-of-stock SKU must always offer a next action." },
      { id: "BR-2", name: "ERP-reconciled stock", text: "Availability is reconciled to Pronto ERP per branch." },
    ],
    entities: [{ name: "StockOption", fields: "type, branch_ref, available_at" }],
    stateTransitions: [{ term: "Stock", text: "In stock → low stock → backorder, reconciled to Pronto ERP." }],
    uiStates: ["Options: backorder, transfer, substitute.", "Selected: continues in cart."],
    edgeCases: [
      { case: "All options unavailable", behaviour: "Offer notify-when-available", message: "We'll let you know when this is back." },
    ],
    acceptance: [
      {
        name: "Out-of-stock always offers an action",
        given: ["a SKU unavailable at the chosen branch"],
        when: "the buyer reaches stock check",
        then: ["at least one of backorder, transfer, or substitute is offered"],
      },
    ],
    assumptions: ["Branch transfer availability is sourced from Pronto."],
    openQuestions: ["How current must transfer availability be?"],
    related: ["UC-ORDER-007"],
  },
  {
    id: "partial-fulfilment",
    ref: "UC-ORDER-006",
    title: "Partial fulfilment",
    status: "Draft",
    priority: "P2",
    persona: "Reorderer",
    category: "Edge case",
    summary:
      "Some lines ship now and others later; the order shows split delivery clearly so the buyer keeps confidence.",
    userStory: {
      role: "buyer",
      capability: "see split delivery clearly when lines have different availability",
      outcome: "I trust the order even when it ships in parts",
    },
    primaryActor: "Reorderer",
    supportingActors: ["Fulfilment service"],
    stakeholders: [{ who: "Operations", interest: "Wants split shipments communicated accurately." }],
    inScope: ["Splitting lines by availability.", "Showing split delivery per line.", "Tracking each shipment."],
    outOfScope: ["Shipping carrier selection."],
    trigger: "Checkout finds lines with different availability.",
    surface: "Checkout, order tracking.",
    preconditions: ["The cart contains lines with different availability."],
    successGuarantee: "The order is placed with split delivery shown clearly per line.",
    failureGuarantee: "The buyer is never surprised by an undisclosed split after placing.",
    mainScenario: [
      { actor: "System", text: "Splits lines so some ship now and others later." },
      { actor: "System", text: "Shows split delivery clearly per line." },
      { actor: "Actor", text: "Buyer confirms the split and tracks each shipment." },
    ],
    alternateFlows: [{ at: "at step 1", text: "Buyer prefers a single shipment: offer to hold all lines until complete." }],
    businessRules: [
      { id: "BR-1", name: "Disclosed split", text: "Any split delivery must be disclosed before the order is placed." },
    ],
    entities: [{ name: "Shipment", fields: "id, line_items[], ship_date" }],
    stateTransitions: [{ term: "Fulfilment", text: "Single shipment → split shipment, with dates per line." }],
    uiStates: ["Split shown per line.", "Hold-for-complete option."],
    edgeCases: [
      { case: "Later lines become unavailable", behaviour: "Re-confirm the split", message: "Delivery dates changed for some lines." },
    ],
    acceptance: [
      {
        name: "Split disclosed before placement",
        given: ["a cart with lines of differing availability"],
        when: "the buyer reaches checkout",
        then: ["the split delivery is shown per line before placing"],
      },
    ],
    assumptions: ["Buyers accept split delivery for routine reorders."],
    openQuestions: ["Default to split, or hold-for-complete?"],
    related: ["UC-ORDER-005"],
  },
  {
    id: "substitution",
    ref: "UC-ORDER-007",
    title: "Out-of-stock substitution",
    status: "Draft",
    priority: "P2",
    persona: "Occasional buyer",
    category: "Edge case",
    summary:
      "When a SKU is unavailable, the system suggests a compatible alternative at the buyer's contract price.",
    userStory: {
      role: "buyer",
      capability: "be offered a compatible alternative when a SKU is out of stock",
      outcome: "I can keep buying instead of hitting a dead end",
    },
    primaryActor: "Occasional buyer",
    supportingActors: ["Compatibility mapping", "Pricing service"],
    stakeholders: [{ who: "Sales", interest: "Wants to retain the sale via substitution." }],
    inScope: ["Detecting out-of-stock.", "Suggesting a compatible alternative.", "Swapping in the same cart."],
    outOfScope: ["Maintaining the compatibility mapping (data ownership)."],
    trigger: "A searched or carted SKU is out of stock.",
    surface: "Product, cart.",
    preconditions: ["A compatible alternative exists in the mapping."],
    successGuarantee: "The buyer accepts the substitute at their contract price and continues in the same cart.",
    failureGuarantee: "If no substitute exists, the buyer is routed to backorder rather than a dead end.",
    mainScenario: [
      { actor: "System", text: "Detects that a searched or carted SKU is out of stock." },
      { actor: "System", text: "Offers a compatible alternative at the buyer's contract price." },
      { actor: "Actor", text: "Buyer accepts the substitute and continues in the same cart." },
    ],
    alternateFlows: [{ at: "at step 2", text: "No compatible alternative: route to the backorder flow (UC-ORDER-005)." }],
    businessRules: [
      { id: "BR-1", name: "Contract-priced substitute", text: "Substitutes are shown at the buyer's contract price, not list price." },
    ],
    entities: [{ name: "Substitution", fields: "from_sku, to_sku, confidence" }],
    stateTransitions: [{ term: "Pricing", text: "Substitute shown at contract price, not list price." }],
    uiStates: ["Suggested substitute shown inline.", "Swapped in cart."],
    edgeCases: [
      { case: "Substitute also out of stock", behaviour: "Route to backorder", message: "Your alternative is also out of stock." },
    ],
    acceptance: [
      {
        name: "Substitute at contract price",
        given: ["an out-of-stock SKU with a compatible alternative"],
        when: "the buyer is offered the substitute",
        then: ["the substitute is shown at the buyer's contract price"],
      },
    ],
    assumptions: ["A compatibility mapping is available at launch."],
    openQuestions: ["Who owns the compatibility mapping, TBN or Northwind?"],
    related: ["UC-ORDER-005"],
  },
];

type BadgeVariant = "default" | "secondary" | "outline" | "ghost";

const GROUP_VARIANTS: BadgeVariant[] = ["default", "secondary", "outline"];

// Each authoring status maps to a dot colour and a label, mirroring the Brief
// lifecycle (draft → in-review → approved → built → deprecated).
const STATUS_META: Record<Status, { dot: string; label: string }> = {
  Draft: { dot: "bg-muted-foreground/40", label: "Draft" },
  "In review": { dot: "bg-amber-500", label: "In review" },
  Approved: { dot: "bg-emerald-500", label: "Approved" },
  Built: { dot: "bg-sky-500", label: "Built" },
  Deprecated: { dot: "bg-rose-400", label: "Deprecated" },
};

export const USE_CASE_COUNT = USE_CASES.length;

const PERSONAS = Array.from(new Set(USE_CASES.map((uc) => uc.persona)));

// Seed groups + per-use-case assignment from each use case's authored category.
const INITIAL_GROUPS = Array.from(new Set(USE_CASES.map((uc) => uc.category)));
const INITIAL_ASSIGNMENTS: Record<string, string> = Object.fromEntries(
  USE_CASES.map((uc) => [uc.id, uc.category])
);

function groupVariant(group: string, groups: string[]): BadgeVariant {
  const index = groups.indexOf(group);
  return index === -1 ? "outline" : GROUP_VARIANTS[index % GROUP_VARIANTS.length];
}

function SectionHeading({
  step,
  children,
}: {
  step: number;
  children: React.ReactNode;
}) {
  return (
    <div className="eyebrow mb-3 flex items-center gap-2 text-muted-foreground">
      <span className="font-mono text-[10px] tabular-nums text-muted-foreground/60">
        {String(step).padStart(2, "0")}
      </span>
      {children}
    </div>
  );
}

export function UseCasesDocument({ projectId }: { projectId?: string }) {
  // Empty array means "no filter applied" (i.e. all match).
  const [selectedPersonas, setSelectedPersonas] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState(USE_CASES[0].id);

  // Editable grouping lives in client state, seeded from each use case's
  // authored category. Resets on reload.
  const [groups, setGroups] = useState<string[]>(INITIAL_GROUPS);
  const [assignments, setAssignments] =
    useState<Record<string, string>>(INITIAL_ASSIGNMENTS);
  const [renamingGroup, setRenamingGroup] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);

  const toggleCollapsed = (group: string) =>
    setCollapsedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );

  const groupOf = (id: string) => assignments[id] ?? groups[0];

  const togglePersona = (value: string) =>
    setSelectedPersonas((prev) =>
      prev.includes(value) ? prev.filter((p) => p !== value) : [...prev, value]
    );
  const toggleGroup = (value: string) =>
    setSelectedGroups((prev) =>
      prev.includes(value) ? prev.filter((g) => g !== value) : [...prev, value]
    );

  const visibleUseCases = useMemo(
    () =>
      USE_CASES.filter(
        (uc) =>
          (selectedPersonas.length === 0 || selectedPersonas.includes(uc.persona)) &&
          (selectedGroups.length === 0 || selectedGroups.includes(groupOf(uc.id)))
      ),
    [selectedPersonas, selectedGroups, assignments]
  );

  const selected =
    visibleUseCases.find((uc) => uc.id === selectedId) ??
    visibleUseCases[0] ??
    USE_CASES[0];

  // Group editing actions -----------------------------------------------------
  const commitRename = (oldName: string) => {
    const next = draftName.trim();
    setRenamingGroup(null);
    if (!next || next === oldName || groups.includes(next)) return;
    setGroups((prev) => prev.map((g) => (g === oldName ? next : g)));
    setAssignments((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([id, g]) => [id, g === oldName ? next : g])
      )
    );
    setSelectedGroups((prev) => prev.map((g) => (g === oldName ? next : g)));
  };

  const deleteGroup = (name: string) => {
    if (groups.length <= 1) return;

    // Snapshot the state we're about to mutate so deletion can be undone within
    // the toast's window.
    const prevGroups = groups;
    const prevAssignments = assignments;
    const prevSelectedGroups = selectedGroups;

    const fallback = groups.find((g) => g !== name) ?? groups[0];
    setGroups((prev) => prev.filter((g) => g !== name));
    setAssignments((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([id, g]) => [id, g === name ? fallback : g])
      )
    );
    setSelectedGroups((prev) => prev.filter((g) => g !== name));
    if (renamingGroup === name) setRenamingGroup(null);

    toast(`Deleted "${name}"`, {
      duration: 10000,
      action: {
        label: "Undo",
        onClick: () => {
          setGroups(prevGroups);
          setAssignments(prevAssignments);
          setSelectedGroups(prevSelectedGroups);
        },
      },
    });
  };

  // Which groups to render as sections: when a group filter is active, only
  // those; otherwise all groups.
  const orderedGroups =
    selectedGroups.length === 0 ? groups : groups.filter((g) => selectedGroups.includes(g));

  const renderedGroups = orderedGroups.filter(
    (group) => visibleUseCases.some((uc) => groupOf(uc.id) === group)
  );
  const allCollapsed =
    renderedGroups.length > 0 &&
    renderedGroups.every((group) => collapsedGroups.includes(group));

  const expandAll = () =>
    setCollapsedGroups((prev) => prev.filter((g) => !renderedGroups.includes(g)));
  const collapseAll = () =>
    setCollapsedGroups((prev) =>
      Array.from(new Set([...prev, ...renderedGroups]))
    );

  // Roll the lifecycle status across every authored use case into a compact
  // legend shown in the toolbar, so the page reads as a portfolio at a glance.
  const statusCounts = useMemo(() => {
    const counts: Partial<Record<Status, number>> = {};
    for (const uc of USE_CASES) counts[uc.status] = (counts[uc.status] ?? 0) + 1;
    return counts;
  }, []);

  const newUseCaseHref = projectId
    ? `/projects/${projectId}/foundation/use-cases-and-task-flows/new`
    : "#";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {(Object.keys(STATUS_META) as Status[])
            .filter((status) => (statusCounts[status] ?? 0) > 0)
            .map((status) => (
              <span
                key={status}
                className="flex items-center gap-1.5 text-[12px] text-muted-foreground"
              >
                <span className={cn("size-2 rounded-full", STATUS_META[status].dot)} />
                <span className="font-medium text-foreground/80">
                  {statusCounts[status]}
                </span>
                {STATUS_META[status].label}
              </span>
            ))}
        </div>
        <Button
          size="sm"
          nativeButton={false}
          render={<Link href={newUseCaseHref} />}
        >
          <Plus />
          New use case
        </Button>
      </div>

      <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-col lg:grid lg:grid-cols-[300px_1fr]">
        <nav
          aria-label="Use cases"
          className="border-b bg-muted/20 p-3 lg:border-b-0 lg:border-r"
        >
          <div className="px-1 pb-2 pt-1">
            <MultiSelectFilter
              label="All personas"
              options={PERSONAS}
              selected={selectedPersonas}
              onToggle={togglePersona}
              onClear={() => setSelectedPersonas([])}
            />
          </div>

          <div className="px-1 pb-2">
            <MultiSelectFilter
              label="All groups"
              options={groups}
              selected={selectedGroups}
              onToggle={toggleGroup}
              onClear={() => setSelectedGroups([])}
            />
          </div>

          <div className="-mx-3 my-2 border-t" />

          <div className="flex items-center justify-between gap-1 px-1 pb-2 pt-2">
            <button
              type="button"
              onClick={allCollapsed ? expandAll : collapseAll}
              disabled={renderedGroups.length === 0}
              aria-label={allCollapsed ? "Expand all groups" : "Collapse all groups"}
              className="flex shrink-0 items-center gap-1 rounded p-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              {allCollapsed ? (
                <ChevronsUpDown className="size-3" />
              ) : (
                <ChevronsDownUp className="size-3" />
              )}
              <span>{allCollapsed ? "Expand all" : "Collapse all"}</span>
            </button>
            <div className="eyebrow text-muted-foreground">
              {visibleUseCases.length}{" "}
              {visibleUseCases.length === 1 ? "use case" : "use cases"}
            </div>
          </div>

          <div className="space-y-3">
            {orderedGroups.map((group) => {
              const items = visibleUseCases.filter((uc) => groupOf(uc.id) === group);
              if (items.length === 0) return null;
              const isCollapsed = collapsedGroups.includes(group);
              return (
                <div key={group}>
                  <div className="group/grouphead flex items-center gap-1 rounded-lg px-1 py-1 transition-colors hover:bg-muted">
                    {renamingGroup === group ? (
                      <input
                        autoFocus
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        onBlur={() => commitRename(group)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename(group);
                          if (e.key === "Escape") setRenamingGroup(null);
                        }}
                        className="h-6 min-w-0 flex-1 rounded-md border bg-background px-1.5 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleCollapsed(group)}
                          aria-expanded={!isCollapsed}
                          className="flex min-w-0 flex-1 items-center gap-1 rounded text-left text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ChevronRight
                            className={cn(
                              "size-3 shrink-0 transition-transform",
                              !isCollapsed && "rotate-90"
                            )}
                          />
                          <span className="truncate">{group}</span>
                          <span className="font-mono tracking-normal text-muted-foreground/60">
                            {items.length}
                          </span>
                        </button>
                        <span className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/grouphead:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingGroup(group);
                              setDraftName(group);
                            }}
                            aria-label={`Rename ${group}`}
                            className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                          >
                            <Pencil className="size-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteGroup(group)}
                            disabled={groups.length <= 1}
                            aria-label={`Delete ${group}`}
                            className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-destructive disabled:opacity-40"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </span>
                      </>
                    )}
                  </div>

                  {isCollapsed ? null : (
                    <ul className="space-y-1">
                      {items.map((uc) => {
                        const isActive = uc.id === selected.id;
                        return (
                          <li key={uc.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedId(uc.id)}
                              aria-current={isActive ? "true" : undefined}
                              className={cn(
                                "w-full rounded-lg px-3 pt-1 pb-2 text-left transition-colors",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                isActive
                                  ? "bg-background text-foreground shadow-[0_0_0_1px_var(--color-border)]"
                                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                              )}
                            >
                              <span className="flex items-center gap-1.5">
                                <Tooltip>
                                  <TooltipTrigger
                                    render={
                                      <span
                                        className={cn(
                                          "size-1.5 shrink-0 rounded-full",
                                          STATUS_META[uc.status].dot
                                        )}
                                      />
                                    }
                                  >
                                    <span className="sr-only">{uc.status}</span>
                                  </TooltipTrigger>
                                  <TooltipContent side="right">
                                    {STATUS_META[uc.status].label}
                                  </TooltipContent>
                                </Tooltip>
                                <span className="font-mono text-[10px] text-muted-foreground">
                                  {uc.ref}
                                </span>
                              </span>
                              <span className="mt-0.5 block font-serif text-[14px] font-medium leading-tight">
                                {uc.title}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <article className="min-w-0 p-6">
          <UseCaseDetail
            useCase={selected}
            group={groupOf(selected.id)}
            groupVariantName={groupVariant(groupOf(selected.id), groups)}
          />
        </article>
        </div>
      </Card>
    </div>
  );
}

function MultiSelectFilter({
  label,
  options,
  selected,
  onToggle,
  onClear,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  onClear: () => void;
}) {
  const summary =
    selected.length === 0
      ? label
      : selected.length === 1
        ? selected[0]
        : `${selected.length} selected`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] outline-none transition-colors",
          "bg-background shadow-[0_0_0_1px_var(--color-border)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          selected.length > 0 ? "font-medium text-foreground" : "text-muted-foreground"
        )}
      >
        <span className="truncate">{summary}</span>
        <ChevronDown className="size-3.5 shrink-0 opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem
          closeOnClick={false}
          onClick={onClear}
          className="justify-between gap-2"
        >
          <span className="truncate">{label}</span>
          {selected.length === 0 ? <Check className="size-4 shrink-0 opacity-70" /> : null}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {options.map((option) => (
          <DropdownMenuItem
            key={option}
            closeOnClick={false}
            onClick={() => onToggle(option)}
            className="justify-between gap-2"
          >
            <span className="truncate">{option}</span>
            {selected.includes(option) ? (
              <Check className="size-4 shrink-0 opacity-70" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const DETAIL_SECTIONS = [
  { id: "actors", label: "Actors" },
  { id: "scope", label: "Scope" },
  { id: "context", label: "Context" },
  { id: "scenario", label: "Scenario" },
  { id: "rules", label: "Rules" },
  { id: "data", label: "Data" },
  { id: "edge-cases", label: "Edge cases" },
  { id: "acceptance", label: "Acceptance" },
  { id: "questions", label: "Questions" },
] as const;

function UseCaseDetail({
  useCase,
  group,
  groupVariantName,
}: {
  useCase: UseCase;
  group: string;
  groupVariantName: BadgeVariant;
}) {
  return (
    <>
      <header className="border-b pb-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">{useCase.ref}</span>
          <span className="text-muted-foreground/50">·</span>
          <span className="font-mono text-[11px] text-muted-foreground">{useCase.priority}</span>
          <span className="text-muted-foreground/50">·</span>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <span className={cn("size-1.5 rounded-full", STATUS_META[useCase.status].dot)} />
            {STATUS_META[useCase.status].label}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-serif text-[22px] font-medium leading-tight">{useCase.title}</h2>
          <Badge variant={groupVariantName}>{group}</Badge>
        </div>
        <p className="mt-2 w-[70%] text-[14px] leading-relaxed text-muted-foreground">
          {useCase.summary}
        </p>
        <div className="mt-3 mb-0 ml-0 mr-0 w-[800px] max-w-[68ch] rounded-lg bg-muted/40 px-6 py-4">
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="inline-flex w-fit cursor-default items-center rounded-full bg-background px-2.5 py-1 text-[11.5px] font-medium leading-none text-foreground shadow-[0_0_0_1px_var(--color-border)]" />
              }
            >
              {useCase.persona}
            </TooltipTrigger>
            <TooltipContent side="top">Primary persona</TooltipContent>
          </Tooltip>
          <p className="mt-2 text-base font-medium leading-relaxed">
            &ldquo;<span className="font-medium">As a</span> {useCase.userStory.role}{" "}
            <span className="font-medium">I want to</span> {useCase.userStory.capability}{" "}
            <span className="font-medium">so that</span> {useCase.userStory.outcome}.&rdquo;
          </p>
        </div>
      </header>

      <nav
        aria-label="Jump to section"
        className="sticky top-0 z-10 -mx-6 mb-1 border-b bg-background/85 px-6 py-2.5 backdrop-blur"
      >
        <ul className="flex flex-wrap gap-x-1 gap-y-1">
          {DETAIL_SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="rounded-md px-2 py-1 text-[11.5px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Actors & scope */}
      <section id="actors" className="grid scroll-mt-24 gap-6 border-b py-5 sm:grid-cols-2">
        <div>
          <SectionHeading step={1}>Actors &amp; stakeholders</SectionHeading>
          <dl className="space-y-2 text-[13px] leading-relaxed">
            <div>
              <dt className="font-medium">Primary actor</dt>
              <dd className="text-muted-foreground">{useCase.primaryActor}</dd>
            </div>
            <div>
              <dt className="font-medium">Supporting</dt>
              <dd className="text-muted-foreground">{useCase.supportingActors.join(", ")}</dd>
            </div>
            {useCase.stakeholders.map((s) => (
              <div key={s.who}>
                <dt className="font-medium">{s.who}</dt>
                <dd className="text-muted-foreground">{s.interest}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="scope" className="scroll-mt-24">
          <SectionHeading step={2}>Scope</SectionHeading>
          <div className="space-y-2.5 text-[13px] leading-relaxed">
            <div>
              <div className="font-medium">In scope</div>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                {useCase.inScope.map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/70" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-medium">Out of scope</div>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                {useCase.outOfScope.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="mt-1 h-px w-3 shrink-0 bg-muted-foreground/40" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Trigger / preconditions / guarantees */}
      <section id="context" className="grid scroll-mt-24 gap-6 border-b py-5 sm:grid-cols-2">
        <div>
          <SectionHeading step={3}>Trigger &amp; context</SectionHeading>
          <div className="space-y-3 text-[13px] leading-relaxed">
            <p>
              <span className="font-medium">Trigger:</span>{" "}
              <span className="text-muted-foreground">{useCase.trigger}</span>
            </p>
            <p>
              <span className="font-medium">Where it lives:</span>{" "}
              <span className="text-muted-foreground">{useCase.surface}</span>
            </p>
            <div>
              <span className="font-medium">Preconditions</span>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                {useCase.preconditions.map((p) => (
                  <li key={p} className="flex gap-2">
                    <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/60" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div>
          <SectionHeading step={4}>Guarantees</SectionHeading>
          <div className="space-y-3 text-[13px] leading-relaxed">
            <p>
              <span className="font-medium">On success:</span>{" "}
              <span className="text-muted-foreground">{useCase.successGuarantee}</span>
            </p>
            <p>
              <span className="font-medium">On failure:</span>{" "}
              <span className="text-muted-foreground">{useCase.failureGuarantee}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Main success scenario */}
      <section id="scenario" className="scroll-mt-24 border-b py-5">
        <SectionHeading step={5}>Main success scenario</SectionHeading>
        <ol className="relative space-y-0">
          {useCase.mainScenario.map((step, index) => {
            const isLast = index === useCase.mainScenario.length - 1;
            return (
              <li key={index} className="relative flex gap-3.5 pb-5 last:pb-0">
                {!isLast ? (
                  <span aria-hidden className="absolute bottom-0 left-[11px] top-7 w-px bg-border" />
                ) : null}
                <span className="relative z-10 mt-0.5 flex size-[22px] shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-medium tabular-nums text-muted-foreground ring-1 ring-border">
                  {index + 1}
                </span>
                <div className="min-w-0 pt-px">
                  <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground/70">
                    {step.actor}
                  </span>
                  <p className="max-w-[60ch] text-[13px] leading-relaxed">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
        {useCase.alternateFlows.length > 0 ? (
          <div className="mt-4 space-y-1.5 rounded-lg bg-muted/40 px-3 py-2.5">
            <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Alternate flows
            </div>
            {useCase.alternateFlows.map((flow, i) => (
              <p key={i} className="max-w-[62ch] text-[12.5px] leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">{flow.at}:</span> {flow.text}
              </p>
            ))}
          </div>
        ) : null}
      </section>

      {/* Business rules */}
      <section id="rules" className="scroll-mt-24 border-b py-5">
        <SectionHeading step={6}>Business rules</SectionHeading>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
          {useCase.businessRules.map((rule) => (
            <div key={rule.id} className="contents">
              <dt className="flex items-baseline gap-2 text-[13px] font-medium">
                <span className="font-mono text-[11px] text-muted-foreground">{rule.id}</span>
                {rule.name}
              </dt>
              <dd className="max-w-[60ch] text-[13px] leading-relaxed text-muted-foreground">
                {rule.text}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Data & state */}
      <section id="data" className="grid scroll-mt-24 gap-6 border-b py-5 sm:grid-cols-2">
        <div>
          <SectionHeading step={7}>Data</SectionHeading>
          <dl className="space-y-2 text-[13px] leading-relaxed">
            {useCase.entities.map((entity) => (
              <div key={entity.name}>
                <dt className="font-medium">{entity.name}</dt>
                <dd className="font-mono text-[11.5px] text-muted-foreground">{entity.fields}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <SectionHeading step={8}>State transitions</SectionHeading>
          <dl className="space-y-2">
            {useCase.stateTransitions.map((state) => (
              <div key={state.term} className="text-[13px] leading-relaxed">
                <dt className="font-medium">{state.term}</dt>
                <dd className="max-w-[42ch] text-muted-foreground">{state.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Edge cases */}
      <section id="edge-cases" className="scroll-mt-24 border-b py-5">
        <SectionHeading step={9}>Edge cases &amp; error handling</SectionHeading>
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                <th className="px-3 py-2 font-medium">Case</th>
                <th className="px-3 py-2 font-medium">Expected behaviour</th>
                <th className="px-3 py-2 font-medium">Message</th>
              </tr>
            </thead>
            <tbody>
              {useCase.edgeCases.map((edge, i) => (
                <tr key={i} className="border-b last:border-0 align-top">
                  <td className="px-3 py-2 font-medium">{edge.case}</td>
                  <td className="px-3 py-2 text-muted-foreground">{edge.behaviour}</td>
                  <td className="px-3 py-2 italic text-muted-foreground">
                    {edge.message ? `"${edge.message}"` : "No message"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {useCase.uiStates.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {useCase.uiStates.map((state) => (
              <span
                key={state}
                className="rounded-md bg-muted/50 px-2 py-1 text-[11.5px] text-muted-foreground"
              >
                {state}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      {/* Acceptance criteria */}
      <section id="acceptance" className="scroll-mt-24 border-b py-5">
        <SectionHeading step={10}>Acceptance criteria</SectionHeading>
        <div className="space-y-3">
          {useCase.acceptance.map((scenario) => (
            <div key={scenario.name} className="rounded-lg border bg-muted/20 p-3">
              <div className="mb-1.5 text-[12.5px] font-medium">{scenario.name}</div>
              <ul className="space-y-0.5 font-mono text-[11.5px] leading-relaxed">
                {scenario.given.map((g, i) => (
                  <li key={`g-${i}`}>
                    <span className="text-muted-foreground">{i === 0 ? "Given" : "And"}</span> {g}
                  </li>
                ))}
                <li>
                  <span className="text-muted-foreground">When</span> {scenario.when}
                </li>
                {scenario.then.map((t, i) => (
                  <li key={`t-${i}`}>
                    <span className="text-muted-foreground">{i === 0 ? "Then" : "And"}</span> {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Open questions & assumptions */}
      <section id="questions" className="grid scroll-mt-24 gap-6 pt-5 sm:grid-cols-2">
        <div>
          <SectionHeading step={11}>Assumptions</SectionHeading>
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {useCase.assumptions.map((a) => (
              <li key={a} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/60" />
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHeading step={12}>Open questions</SectionHeading>
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {useCase.openQuestions.map((q) => (
              <li key={q} className="flex gap-2">
                <CircleHelp className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
                {q}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {useCase.related && useCase.related.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4 text-[12px] text-muted-foreground">
          <AlertCircle className="size-3.5" />
          <span className="font-medium">Related:</span>
          {useCase.related.map((ref) => (
            <span key={ref} className="font-mono text-[11px]">
              {ref}
            </span>
          ))}
        </div>
      ) : null}
    </>
  );
}
