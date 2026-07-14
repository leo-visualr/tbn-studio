import {
  UXUI_PHASES,
  getProjectDataItems,
  getProjectPhaseActivities,
  type ProjectDataItem,
  type UxUiActivity,
} from "@/lib/data";

type BlueprintLevel = "foundation" | "data" | "surfaces";

export type FoundationPageSlug =
  | "briefing"
  | "context-sheets"
  | "personas"
  | "use-cases-and-task-flows"
  | "user-journeys"
  | "information-architecture"
  | "sitemap"
  | "roadmap"
  | "design-tokens"
  | "design-system";

export type FoundationOutputGroup =
  | "Design"
  | "Framing"
  | "Behaviour"
  | "Structure";

export interface V2MappedArtifact {
  label: string;
  level: BlueprintLevel;
  description: string;
  decision: string;
}

export type FoundationPreview =
  | { kind: "summary"; text: string; goal?: string; opportunities?: string }
  | {
      kind: "tokens";
      swatches: { name: string; value: string }[];
      primaryHex?: string;
      headingFont?: string;
      bodyFont?: string;
    }
  | { kind: "components"; samples: string[] }
  | {
      kind: "sheets";
      total: number;
      sheets: { title: string; meta: string }[];
    }
  | {
      kind: "personas";
      personas: {
        name: string;
        role: string;
        image: string;
        accent: string;
        quote: string;
      }[];
    };

export interface V2FoundationMappedArtifact extends V2MappedArtifact {
  outputGroup: FoundationOutputGroup;
  preview: FoundationPreview;
}

export const FOUNDATION_OUTPUT_GROUPS: {
  label: FoundationOutputGroup;
  summary: string;
}[] = [
  { label: "Design", summary: "The technical and design rules surfaces inherit." },
  { label: "Framing", summary: "Why this project exists and who it serves." },
  { label: "Behaviour", summary: "What people need to accomplish, end to end." },
  { label: "Structure", summary: "How content, routes, and releases are organised." },
];

export interface V2FoundationArtifact extends V2MappedArtifact {
  phase: string;
  phaseSlug: string;
  activitySlug: string;
  status: UxUiActivity["workflowStatus"];
  approvalStatus: UxUiActivity["approvalStatus"];
}

export interface FoundationPageDefinition {
  slug: FoundationPageSlug;
  label: string;
  eyebrow: string;
  description: string;
  decision: string;
  status: "Draft" | "Mapped" | "Ready";
  sections: {
    label: string;
    description: string;
    items: string[];
  }[];
}

export const PROJECT_LEVELS = [
  {
    label: "Foundation",
    href: "foundation",
    summary: "Strategy, project framing, personas, journeys, IA, roadmap, and durable decisions.",
  },
  {
    label: "Data",
    href: "data",
    summary: "Uploaded and generated evidence that informs the blueprint and surfaces.",
  },
  {
    label: "Surfaces",
    href: "surfaces",
    summary: "Screens, routes, variants, comparisons, annotations, and production readiness.",
  },
] as const;

export const FOUNDATION_MAPPING: V2FoundationMappedArtifact[] = [
  {
    label: "Briefing",
    level: "foundation",
    outputGroup: "Framing",
    description: "Project goals, commercial context, constraints, and success criteria.",
    decision: "Northwind needs a faster B2B buying path without losing catalogue depth.",
    preview: {
      kind: "summary",
      text: "Goal: cut B2B reorder time by 40% while keeping the full catalogue searchable. Success measured by repeat-order conversion and quote turnaround.",
    },
  },
  {
    label: "Context Sheets",
    level: "foundation",
    outputGroup: "Framing",
    description: "Reusable context about the business, operating model, stakeholders, and constraints.",
    decision: "Prioritize repeat-order confidence, account pricing visibility, and operational clarity.",
    preview: {
      kind: "sheets",
      total: 12,
      sheets: [
        { title: "Procurement", meta: "Buyer roles · approval limits" },
        { title: "Finance", meta: "Net terms · contract pricing" },
        { title: "Warehouse operations", meta: "Stockrooms · fulfilment" },
        { title: "Customer service", meta: "Account queries · returns" },
        { title: "Operating model", meta: "Trade accounts · logistics" },
        { title: "Constraints", meta: "Pricing visibility rules" },
        { title: "ERP integration", meta: "System of record" },
        { title: "Stakeholders", meta: "Decision owners" },
      ],
    },
  },
  {
    label: "Personas",
    level: "foundation",
    outputGroup: "Framing",
    description: "Primary buyer, approver, and warehouse operator roles with needs and objections.",
    decision: "Design for procurement managers first, with warehouse staff as the secondary persona.",
    preview: {
      kind: "summary",
      text: "3 personas: Priya (procurement manager, primary), Dale (budget approver), Sam (warehouse operator). Top objection: fear of ordering the wrong SKU at scale.",
    },
  },
  {
    label: "Use cases and task flows",
    level: "foundation",
    outputGroup: "Behaviour",
    description: "Priority scenarios, entry points, and state transitions for ecommerce workflows.",
    decision: "Keep reorder, quote request, and bulk cart editing visible in the core flow.",
    preview: {
      kind: "summary",
      text: "9 priority flows mapped. Core path: Search to Stock check to Bulk cart to Approval to Order. Edge cases cover backorder, partial fulfilment, and quote-to-order.",
    },
  },
  {
    label: "User journeys",
    level: "foundation",
    outputGroup: "Behaviour",
    description: "Cross-surface paths from discovery through purchase, fulfilment, and reorder.",
    decision: "Treat repeat purchase as a first-class journey, not an afterthought.",
    preview: {
      kind: "summary",
      text: "4 end-to-end journeys. The reorder journey collapses from 11 steps (v1) to 4. Biggest drop-off historically: the approval handoff between buyer and finance.",
    },
  },
  {
    label: "Sitemap",
    level: "foundation",
    outputGroup: "Structure",
    description: "Route-level structure for the public and authenticated ecommerce experience.",
    decision: "Use shallow product routes and keep checkout as a focused, linear workspace.",
    preview: {
      kind: "summary",
      text: "28 routes across public and authenticated trees. Product pages stay 2 levels deep max. Checkout is a self-contained 3-step linear route with no global nav.",
    },
  },
  {
    label: "Roadmap",
    level: "foundation",
    outputGroup: "Structure",
    description: "Release sequencing from concept to MVP launch and post-launch optimisation.",
    decision: "Ship core browse, cart, checkout, and account surfaces before richer service flows.",
    preview: {
      kind: "summary",
      text: "3 releases. R1 (MVP): browse, cart, checkout, account. R2: quotes and bulk editing. R3: service flows and analytics. R1 targets a 6-week build window.",
    },
  },
  {
    label: "Design tokens",
    level: "foundation",
    outputGroup: "Design",
    description: "Semantic colour, type, spacing, radius, elevation, and motion decisions for the project.",
    decision: "Treat tokens as the bridge between strategy and implementation so surfaces inherit the same rules.",
    preview: {
      kind: "tokens",
      primaryHex: "#B07B3E",
      headingFont: "Newsreader",
      bodyFont: "Inter",
      swatches: [
        { name: "Primary", value: "#B07B3E" },
        { name: "Accent", value: "#EDE1CF" },
        { name: "Muted", value: "#EFE7DA" },
        { name: "Foreground", value: "#2C261F" },
        { name: "Border", value: "#E3D9C9" },
      ],
    },
  },
  {
    label: "Design System",
    level: "foundation",
    outputGroup: "Design",
    description: "Reusable component rules, states, patterns, and governance for production-grade UI.",
    decision: "Keep the system in Foundation so every surface is generated from shared decisions.",
    preview: {
      kind: "components",
      samples: ["Button", "Input", "Badge", "Card", "Tabs", "Dialog"],
    },
  },
];

export const FOUNDATION_PAGES: FoundationPageDefinition[] = [
  {
    slug: "briefing",
    label: "Briefing",
    eyebrow: "Foundation framing",
    description:
      "Project goals, commercial context, constraints, and success criteria that anchor every downstream decision.",
    decision:
      "Northwind needs a faster B2B buying path without losing catalogue depth; success is measured by repeat-order conversion and quote turnaround.",
    status: "Mapped",
    sections: [
      {
        label: "Goals",
        description: "The outcomes this project is accountable for.",
        items: [
          "Cut B2B reorder time by 40%",
          "Keep the full catalogue searchable",
          "Lift repeat-order conversion",
          "Speed up quote turnaround",
        ],
      },
      {
        label: "Constraints",
        description: "Commercial and operational guardrails the design must respect.",
        items: [
          "Contract pricing hidden from unauthenticated views",
          "ERP-driven stock and pricing states",
          "Existing account hierarchy",
          "6-week MVP build window",
        ],
      },
      {
        label: "Success criteria",
        description: "How we will know the work landed.",
        items: ["Repeat-order conversion", "Quote turnaround time", "Reorder task time", "Stockout incidents"],
      },
    ],
  },
  {
    slug: "context-sheets",
    label: "Context Sheets",
    eyebrow: "Foundation framing",
    description:
      "Reusable context about the business, operating model, stakeholders, and constraints that informs personas, journeys, and exception states.",
    decision:
      "Prioritise repeat-order confidence, account pricing visibility, and operational clarity across surfaces.",
    status: "Mapped",
    sections: [
      {
        label: "Coverage",
        description: "12 stakeholder sheets across the operating model.",
        items: ["Procurement", "Finance", "Warehouse operations", "Customer service"],
      },
      {
        label: "Recurring constraints",
        description: "Patterns that surfaced across multiple sheets.",
        items: [
          "Contract pricing stays hidden when unauthenticated",
          "Approval handoffs between buyer and finance",
          "SKU-level stock confidence",
          "Account-specific pricing tiers",
        ],
      },
      {
        label: "Operating model",
        description: "How the business runs day to day.",
        items: ["Trade accounts with net terms", "Pallet and parcel logistics", "ERP system of record", "Multi-site stockrooms"],
      },
    ],
  },
  {
    slug: "personas",
    label: "Personas",
    eyebrow: "Foundation framing",
    description:
      "Primary buyer, approver, and warehouse operator roles with their needs, motivations, and objections.",
    decision:
      "Design for procurement managers first, with warehouse staff as the secondary persona.",
    status: "Mapped",
    sections: [
      {
        label: "Primary",
        description: "The role the experience is optimised for.",
        items: ["Priya, procurement manager", "Confirms price and availability fast", "Avoids ordering the wrong SKU at scale"],
      },
      {
        label: "Secondary",
        description: "Roles that shape key flows but aren't the default.",
        items: ["Dale, budget approver", "Sam, warehouse operator"],
      },
      {
        label: "Top objection",
        description: "The fear the design must neutralise.",
        items: ["Fear of ordering the wrong SKU at scale", "Uncertainty about contract pricing", "Approval delays"],
      },
    ],
  },
  {
    slug: "use-cases-and-task-flows",
    label: "Use cases and task flows",
    eyebrow: "Foundation behaviour",
    description:
      "Priority scenarios, entry points, and state transitions for the core ecommerce workflows.",
    decision:
      "Keep reorder, quote request, and bulk cart editing visible in the core flow.",
    status: "Mapped",
    sections: [
      {
        label: "Core path",
        description: "The primary happy path through the product.",
        items: ["Search", "Stock check", "Bulk cart", "Approval", "Order"],
      },
      {
        label: "Edge cases",
        description: "Scenarios that need explicit handling.",
        items: ["Backorder", "Partial fulfilment", "Quote-to-order", "Out-of-stock substitution"],
      },
      {
        label: "Coverage",
        description: "Scope of the mapped flows.",
        items: ["9 priority flows mapped", "Entry points per persona", "State transitions documented"],
      },
    ],
  },
  {
    slug: "user-journeys",
    label: "User journeys",
    eyebrow: "Foundation behaviour",
    description:
      "Cross-surface paths from discovery through purchase, fulfilment, and reorder.",
    decision:
      "Treat repeat purchase as a first-class journey, not an afterthought.",
    status: "Mapped",
    sections: [
      {
        label: "Journeys",
        description: "4 end-to-end paths mapped.",
        items: ["First purchase", "Repeat order", "Quote request", "Urgent replenishment"],
      },
      {
        label: "Key improvement",
        description: "The headline efficiency gain.",
        items: ["Reorder collapses from 11 steps (v1) to 4"],
      },
      {
        label: "Risk areas",
        description: "Where journeys historically break down.",
        items: ["Approval handoff between buyer and finance", "Stock confidence at checkout", "Pricing visibility"],
      },
    ],
  },
  {
    slug: "information-architecture",
    label: "Information architecture",
    eyebrow: "Foundation structure",
    description:
      "Navigation and content model for catalogue, account, checkout, and support areas.",
    decision:
      "Separate buying tasks from account administration while preserving quick access to both.",
    status: "Mapped",
    sections: [
      {
        label: "Top level",
        description: "Primary navigation areas.",
        items: ["Catalogue", "Orders", "Account", "Support"],
      },
      {
        label: "Task grouping",
        description: "How tasks map to areas.",
        items: ["Buying tasks under Catalogue and Orders", "Administration under Account", "Checkout outside primary nav"],
      },
      {
        label: "Principles",
        description: "Rules that shaped the structure.",
        items: ["Quick access to both buying and admin", "Shallow hierarchy", "Focused checkout"],
      },
    ],
  },
  {
    slug: "sitemap",
    label: "Sitemap",
    eyebrow: "Foundation structure",
    description:
      "Route-level structure for the public and authenticated ecommerce experience.",
    decision:
      "Use shallow product routes and keep checkout as a focused, linear workspace.",
    status: "Mapped",
    sections: [
      {
        label: "Scale",
        description: "Overall route footprint.",
        items: ["28 routes total", "Public and authenticated trees", "Product pages 2 levels deep max"],
      },
      {
        label: "Checkout",
        description: "A self-contained workspace.",
        items: ["3-step linear route", "No global navigation", "Focused on completion"],
      },
      {
        label: "Conventions",
        description: "Route patterns applied throughout.",
        items: ["Shallow product routes", "Stable account paths", "Predictable order URLs"],
      },
    ],
  },
  {
    slug: "roadmap",
    label: "Roadmap",
    eyebrow: "Foundation structure",
    description:
      "Release sequencing from concept to MVP launch and post-launch optimisation.",
    decision:
      "Ship core browse, cart, checkout, and account surfaces before richer service flows.",
    status: "Mapped",
    sections: [
      {
        label: "Release 1 — MVP",
        description: "The first shippable scope, targeting a 6-week build window.",
        items: ["Browse", "Cart", "Checkout", "Account"],
      },
      {
        label: "Release 2",
        description: "Higher-value trade workflows.",
        items: ["Quotes", "Bulk editing"],
      },
      {
        label: "Release 3",
        description: "Service and insight layers.",
        items: ["Service flows", "Analytics"],
      },
    ],
  },
  {
    slug: "design-tokens",
    label: "Design tokens",
    eyebrow: "Foundation system",
    description:
      "Semantic variables for colour, typography, spacing, elevation, shape, and motion that keep every surface aligned to the project strategy.",
    decision:
      "Tokens are approved once and reused by generated surfaces, component specs, and implementation handoff.",
    status: "Draft",
    sections: [
      {
        label: "CSS variable source",
        description: "Raw semantic values live in global CSS, then light and dark themes override them.",
        items: [":root values", "html[data-theme='light']", ".dark", "html[data-theme='dark']"],
      },
      {
        label: "Tailwind theme aliases",
        description: "Tailwind v4 `@theme inline` exposes project variables as utility-ready tokens.",
        items: ["--color-*", "--font-*", "--radius-*", "--color-sidebar-*"],
      },
      {
        label: "Utility usage",
        description: "Components consume tokens through Tailwind classes instead of hardcoded values.",
        items: ["bg-background", "text-muted-foreground", "border-border", "rounded-xl"],
      },
    ],
  },
  {
    slug: "design-system",
    label: "Design system",
    eyebrow: "Foundation system",
    description:
      "The project-level component library, state model, and governance layer that turns approved decisions into reusable interface patterns.",
    decision:
      "Design system work belongs in Foundation so surfaces can reference stable components instead of recreating patterns per page.",
    status: "Draft",
    sections: [
      {
        label: "Component inventory",
        description: "Core reusable pieces required for the first production surfaces.",
        items: ["Navigation", "Cards", "Forms", "Tables and lists"],
      },
      {
        label: "State coverage",
        description: "Required variants that make components production-ready across data and user states.",
        items: ["Default / hover / focus", "Loading", "Empty", "Error and permission states"],
      },
      {
        label: "Governance",
        description: "Rules for when patterns become reusable system components and how changes move forward.",
        items: ["Contribution criteria", "Version notes", "Surface adoption", "Handoff readiness"],
      },
    ],
  },
];

export const DATA_MAPPING: V2MappedArtifact[] = [
  {
    label: "Pre kickoff stakeholder survey",
    level: "data",
    description: "Stakeholder expectations, perceived risks, and commercial priorities.",
    decision: "Evidence source for project priorities and executive concerns.",
  },
  {
    label: "Project kickoff",
    level: "data",
    description: "Kickoff notes, constraints, assumptions, and stakeholder alignment.",
    decision: "Feeds briefing, roadmap, and scope decisions.",
  },
  {
    label: "Stakeholder interviews",
    level: "data",
    description: "Qualitative input from business, sales, operations, and customer service teams.",
    decision: "Feeds persona, journey, and exception-state variants.",
  },
  {
    label: "Analytics review",
    level: "data",
    description: "Traffic, funnel, search, and conversion signals from the existing experience.",
    decision: "Feeds prioritisation for Home, Products, Cart, and Checkout surfaces.",
  },
  {
    label: "Content audit",
    level: "data",
    description: "Existing page content, gaps, duplicated material, and publishing needs.",
    decision: "Feeds sitemap, page inventory, and content readiness.",
  },
  {
    label: "Review of products catalogue",
    level: "data",
    description: "Catalogue structure, product attributes, pricing states, and merchandising inputs.",
    decision: "Feeds product list/detail variants and filter behaviours.",
  },
  {
    label: "UX heuristic audit",
    level: "data",
    description: "Current usability risks, accessibility issues, and interaction quality gaps.",
    decision: "Feeds high-fidelity review checks and production readiness.",
  },
  {
    label: "Research Plan",
    level: "data",
    description: "Research questions, sample plan, and validation approach.",
    decision: "Feeds testable assumptions for low-fidelity exploration.",
  },
  {
    label: "Competitor and benchmark",
    level: "data",
    description: "Reference patterns and competitive expectations for B2B commerce.",
    decision: "Feeds surface alternatives and comparison notes.",
  },
  {
    label: "Interviews with end-users",
    level: "data",
    description: "Buyer and operator needs, quotes, pain points, and observed behaviours.",
    decision: "Feeds persona-specific variants and agent prompts.",
  },
  {
    label: "Customer survey",
    level: "data",
    description: "Quantitative customer feedback and preference signals.",
    decision: "Feeds confidence signals for prioritised surfaces.",
  },
];

export const SURFACE_MAPPING: V2MappedArtifact[] = [
  {
    label: "Wireframes",
    level: "surfaces",
    description: "Low-cost structure, hierarchy, flow, and screen coverage exploration.",
    decision: "Default generation mode for early canvas work.",
  },
  {
    label: "Low-fidelity prototype",
    level: "surfaces",
    description: "Clickable route and state exploration before brand or polish is introduced.",
    decision: "Validate buying paths before investing in high-fidelity UI.",
  },
  {
    label: "High-fidelity UI designs",
    level: "surfaces",
    description: "Polished responsive screen variants ready for implementation review.",
    decision: "Use brand and component consistency as the quality threshold.",
  },
  {
    label: "Developer handoff pack",
    level: "surfaces",
    description: "Implementation notes, state inventory, specs, and accepted design history.",
    decision: "Attach handoff notes to durable surface objects and versions.",
  },
];

const decisionByLabel = new Map(
  [...FOUNDATION_MAPPING, ...DATA_MAPPING, ...SURFACE_MAPPING].map((item) => [
    item.label.toLowerCase(),
    item,
  ])
);

export function getV2FoundationArtifacts(projectId: string): V2FoundationArtifact[] {
  return UXUI_PHASES.flatMap((phase) =>
    getProjectPhaseActivities(projectId, phase)
      .map((activity) => {
        const mapped = decisionByLabel.get(activity.label.toLowerCase());
        if (!mapped || mapped.level !== "foundation") return null;

        return {
          ...mapped,
          phase: phase.title,
          phaseSlug: phase.slug,
          activitySlug: activity.slug,
          status: activity.workflowStatus,
          approvalStatus: activity.approvalStatus,
        };
      })
      .filter((item): item is V2FoundationArtifact => Boolean(item))
  );
}

export function getFoundationPage(slug: string) {
  return FOUNDATION_PAGES.find((page) => page.slug === slug);
}

// Resolves a Foundation mapping card label (e.g. "Design Tokens") to its detail
// page, if one exists. Used to make foundation cards link through to their
// dedicated page. Returns undefined for artifacts without a detail page.
export function getFoundationPageByLabel(label: string) {
  const normalized = label.trim().toLowerCase();
  return FOUNDATION_PAGES.find((page) => page.label.toLowerCase() === normalized);
}

export function getV2DataEvidence(projectId: string): ProjectDataItem[] {
  const mappedLabels = new Set(DATA_MAPPING.map((item) => item.label.toLowerCase()));
  return getProjectDataItems(projectId).filter((item) => {
    const name = item.name.toLowerCase();
    return DATA_MAPPING.some((mapped) => name.includes(mapped.label.toLowerCase())) || mappedLabels.has(name);
  });
}

export const SURFACE_FILTERS = {
  breakpoints: ["Desktop", "Tablet", "Mobile"],
  colorModes: ["Light", "Dark"],
  personas: ["Procurement manager", "Warehouse operator", "Finance approver"],
  useCases: ["First purchase", "Repeat order", "Quote request", "Urgent replenishment"],
  versions: ["Latest", "v3", "v2", "v1"],
  productionStates: ["Exploring", "Ready for review", "Approved", "Published"],
} as const;

export const SURFACE_GROUPS = [
  {
    name: "Home page",
    route: "/",
    status: "Ready for review",
    coverage: 6,
    variants: ["Concept", "MVP", "Month 3"],
    evidence: ["Briefing", "Analytics review", "Competitor and benchmark"],
    note: "Clarify category entry points and account-aware calls to action.",
  },
  {
    name: "Products",
    route: "/products",
    status: "Exploring",
    coverage: 12,
    variants: ["Listing", "Detail", "Contract pricing", "Out of stock"],
    evidence: ["Review of products catalogue", "Use cases and task flows", "Analytics review"],
    note: "Compare browse-first and search-first product discovery.",
  },
  {
    name: "Cart",
    route: "/cart",
    status: "Approved",
    coverage: 8,
    variants: ["Bulk edit", "Low stock", "Saved order"],
    evidence: ["Stakeholder interviews", "Jobs-to-be-done", "UX heuristic audit"],
    note: "Keep quantity editing and delivery warnings visible.",
  },
  {
    name: "Checkout",
    route: "/checkout",
    status: "Ready for review",
    coverage: 10,
    variants: ["Delivery", "Payment", "Approval required"],
    evidence: ["User journeys", "Technical diagram", "Customer survey"],
    note: "Split operational details from final approval decisions.",
  },
  {
    name: "About us",
    route: "/about",
    status: "Exploring",
    coverage: 4,
    variants: ["Brand story", "Credentials"],
    evidence: ["Content audit", "Context Sheets"],
    note: "Use as a trust-building support surface, not a core conversion step.",
  },
  {
    name: "Contact us",
    route: "/contact",
    status: "In build",
    coverage: 5,
    variants: ["Sales", "Support", "Account manager"],
    evidence: ["Information architecture", "Stakeholder interviews"],
    note: "Route enquiries by user intent and account state.",
  },
];

export type SurfaceGroup = (typeof SURFACE_GROUPS)[number];

// A single reason a surface group has a pending update — i.e. new project
// context that landed after the surface was last generated. The `source`
// drives the icon shown in the tooltip, and `detail` is the human-readable
// explanation of what changed.
export interface SurfaceUpdateReason {
  source: "context-sheets" | "transcript" | "comments" | "briefing";
  label: string;
  detail: string;
}

// Pending updates per surface group, keyed by group name. Only groups present
// here have an update available; the rest are considered up to date. This is
// static prototype data — in a real app it would be derived from comparing the
// surface's generation inputs against the latest project artifacts.
export const SURFACE_PENDING_UPDATES: Record<string, SurfaceUpdateReason[]> = {
  "Home page": [
    {
      source: "context-sheets",
      label: "Context sheets",
      detail: "Updated value proposition and category entry points on the context sheets.",
    },
    {
      source: "transcript",
      label: "Meeting transcript",
      detail: "New stakeholder kickoff call clarified account-aware calls to action.",
    },
  ],
  Products: [
    {
      source: "comments",
      label: "Comments",
      detail: "3 new comments asking to compare browse-first vs. search-first discovery.",
    },
  ],
  Checkout: [
    {
      source: "transcript",
      label: "Meeting transcript",
      detail: "Finance approver interview added an approval-required step to the flow.",
    },
    {
      source: "comments",
      label: "Comments",
      detail: "New comment on splitting operational details from final approval.",
    },
  ],
  "Contact us": [
    {
      source: "briefing",
      label: "Briefing",
      detail: "Revised briefing changed how enquiries should be routed by account state.",
    },
  ],
};

export function getSurfaceUpdateReasons(groupName: string): SurfaceUpdateReason[] {
  return SURFACE_PENDING_UPDATES[groupName] ?? [];
}

export function surfaceHasUpdate(groupName: string): boolean {
  return getSurfaceUpdateReasons(groupName).length > 0;
}

const EMPTY_SURFACE_PROJECT_IDS = new Set(["acme"]);

export function getProjectSurfaceGroups(projectId: string): SurfaceGroup[] {
  if (EMPTY_SURFACE_PROJECT_IDS.has(projectId)) {
    return [];
  }

  return [...SURFACE_GROUPS];
}

// Used to simulate agent generation from an empty project: the same set a
// populated project would return, so the generated result matches reality.
export function getSimulatedSurfaceGroups(): SurfaceGroup[] {
  return [...SURFACE_GROUPS];
}

export function surfaceGroupSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getSurfaceGroup(slug: string) {
  return SURFACE_GROUPS.find((group) => surfaceGroupSlug(group.name) === slug);
}

export function getProjectSurfaceGroup(projectId: string, slug: string) {
  return getProjectSurfaceGroups(projectId).find((group) => surfaceGroupSlug(group.name) === slug);
}

export const AGENT_HISTORY = [
  {
    role: "You",
    message: "Generate low-fidelity variants for Products with contract pricing and mobile constraints.",
    time: "10:24",
  },
  {
    role: "Surface Agent",
    message: "Created three product listing directions and flagged catalogue attribute gaps.",
    time: "10:25",
  },
  {
    role: "You",
    message: "Compare search-first against category-first for repeat-order buyers.",
    time: "10:31",
  },
];

export const AGENT_PROPOSALS = [
  "Create a focused comparison for /products and /products/[id]/detail.",
  "Apply approved cart quantity pattern across desktop and mobile.",
  "Request missing catalogue attributes from Data before high-fidelity Products work.",
];
