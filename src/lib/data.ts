// ============================================================
// TBN Studio prototype — hardcoded dummy data + types.
// Single source of truth for the wireframe prototype.
// ============================================================

export type SectionStatus = "done" | "active" | "locked";
export type ActivityStatus = "not-started" | "in-progress" | "done" | "not-available";
export type ApprovalStatus =
  | "waiting-approval"
  | "not-approved"
  | "approved"
  | "adjustments-requested";

export type IconKey =
  | "overview"
  | "new-data"
  | "context-sheets"
  | "roadmap"
  | "surveys"
  | "sitemap"
  | "ux"
  | "contracts";

export interface DiscoverySection {
  key: IconKey;
  label: string;
  slug: string; // route segment ("" for overview)
  status: SectionStatus;
  description: string;
  progress: number;
  highlight?: boolean;
}

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  client: string;
  initials: string;
  /**
   * Short project acronym (2–3 chars) used as a compact identifier, e.g. in
   * browser tab titles. Defaults to an automatic acronym derived from the
   * project name but can be overwritten per project.
   */
  acronym: string;
  stage: string;
  progress: number;
  lead: string;
  updated: string;
  status: "active" | "complete";
  /** Id of the TBNOS workflow template this project follows. */
  workflowId: string;
  /**
   * How version approvals advance when an area has 2+ approvers:
   * "any" — one approval is enough; "all" — every area approver must approve.
   */
  approvalPolicy: ApprovalPolicy;
}

// ---------------------------------------------------------------------------
// Project approvers — every project assigns at least one approver per area.
// Versions of an activity are approved by the approvers of that activity's
// area, following the project's approval policy.
// ---------------------------------------------------------------------------

export type ApprovalPolicy = "any" | "all";

export type ApprovalArea = "design" | "framing" | "behaviour" | "structure";

export const APPROVAL_AREAS: ApprovalArea[] = [
  "design",
  "framing",
  "behaviour",
  "structure",
];

export const APPROVAL_AREA_LABELS: Record<ApprovalArea, string> = {
  design: "Design",
  framing: "Framing",
  behaviour: "Behaviour",
  structure: "Structure",
};

export interface ProjectApprover {
  name: string;
  initials: string;
  role: MembershipRole;
  /** Areas this person signs off on for the project. */
  areas: ApprovalArea[];
}

export type OrganizationStatus = "active" | "trialing" | "paused";
export type OrganizationKind = "operator" | "customer";
export type BillingStatus = "internal" | "trialing" | "active" | "past-due";
export type MembershipRole =
  | "TBN Admin"
  | "TBN Editor"
  | "Client Admin"
  | "Client Member";

export interface Organization {
  id: string;
  name: string;
  legalName: string;
  slug: string;
  initials: string;
  kind: OrganizationKind;
  status: OrganizationStatus;
  subdomain: string;
  primaryDomain: string;
  customDomain?: string;
  region: string;
  plan: "Internal" | "Solo" | "Business" | "Enterprise";
  seatLimit: number;
  billingStatus: BillingStatus;
  billingOwner: string;
  renewalDate?: string;
  monthlyAmount?: string;
  stripeCustomerId?: string;
}

export interface Membership {
  id: string;
  organizationId: string;
  name: string;
  initials: string;
  email: string;
  role: MembershipRole;
  status: "Active" | "Invited";
  seat: "platform" | "billable";
  /**
   * Project ids this user is restricted to within their organization. When
   * undefined the user can see every project in the organization.
   */
  projectAccess?: string[];
}

/** Roles a customer (client-side) user can be assigned by an operator. */
export const CLIENT_MEMBERSHIP_ROLES: MembershipRole[] = [
  "Client Admin",
  "Client Member",
];

export interface ProjectSummary {
  projectId: string;
  headline: string;
  narrative: string;
  highlights: {
    label: string;
    text: string;
  }[];
}

export interface UxUiActivity {
  label: string;
  slug: string;
  status: SectionStatus;
  workflowStatus: ActivityStatus;
  approvalStatus: ApprovalStatus;
  activeInProject: boolean;
  description: string;
  goalSummary: string;
  completedSummary: string;
}

export interface UxUiPhase {
  slug: string;
  title: string;
  summary: string;
  status: SectionStatus;
  progress: number;
  activities: UxUiActivity[];
}

export interface TbnosActivityModel {
  phaseSlug: string;
  activitySlug: string;
  label: string;
  prerequisites: string[];
  artifacts: string[];
  skillMd: string;
  agentMd: string;
}

export interface ProjectActivityModelOverride {
  projectId: string;
  phaseSlug: string;
  activitySlug: string;
  notes: string;
  artifacts?: string[];
  skillMd?: string;
  agentMd?: string;
}

/** A granted sign-off on a specific document version. */
export interface VersionApproval {
  name: string;
  initials: string;
  /** When the approval was given, e.g. "2h ago" or "9 Jul". */
  approvedAt: string;
}

export interface ActivityDocumentVersion {
  projectId: string;
  phaseSlug: string;
  activitySlug: string;
  title: string;
  version: string;
  /** Brief human title for the version, shown as "v3 – New users added". */
  label: string;
  status: SectionStatus;
  requestedBy: "automated-workflow" | "user";
  triggeredByWorkflow: string;
  author: string;
  updated: string;
  summary: string;
  /** Sign-offs already granted by the project approvers of this area. */
  approvals: VersionApproval[];
}

export interface ActivityComment {
  projectId: string;
  phaseSlug: string;
  activitySlug: string;
  documentVersion: string;
  author: string;
  initials: string;
  role: string;
  createdAt: string;
  body: string;
  resolved?: boolean;
}

export interface TbnosWorkflowStep {
  phaseSlug: string;
  activitySlug: string;
  required: boolean;
}

export interface TbnosWorkflowConnection {
  from: TbnosWorkflowStep;
  to: TbnosWorkflowStep;
  instruction: string;
}

export interface TbnosWorkflow {
  id: string;
  name: string;
  description: string;
  complexity: "Basic" | "Standard" | "Advanced";
  effort: {
    points: number;
    estimatedDays: string;
    pricingTier: string;
    billingNote: string;
  };
  owner: string;
  updated: string;
  steps: TbnosWorkflowStep[];
  connections?: {
    from: Pick<TbnosWorkflowStep, "phaseSlug" | "activitySlug">;
    to: Pick<TbnosWorkflowStep, "phaseSlug" | "activitySlug">[];
    instruction?: string;
  }[];
}

export interface Person {
  name: string;
  initials: string;
  role: MembershipRole;
  org: string;
  organizationId: string;
  status: "Active" | "Invited";
}

export const CURRENT_USER = {
  name: "Tom Sawyer",
  initials: "TS",
  email: "tom@tbn.com.au",
  role: "TBN Admin",
};

export const CURRENT_ORGANIZATION_ID = "tbn";

export const ORGANIZATIONS: Organization[] = [
  {
    id: "tbn",
    name: "TBN Studio",
    legalName: "The Brand Nation Pty Ltd",
    slug: "tbn",
    initials: "TB",
    kind: "operator",
    status: "active",
    subdomain: "app",
    primaryDomain: "app.tbn.studio",
    region: "Australia",
    plan: "Internal",
    seatLimit: 12,
    billingStatus: "internal",
    billingOwner: "Tom Sawyer",
  },
  {
    id: "northwind",
    name: "Northwind Traders",
    legalName: "Northwind Traders Pty Ltd",
    slug: "northwind",
    initials: "NW",
    kind: "customer",
    status: "active",
    subdomain: "northwind",
    primaryDomain: "northwind.tbn.studio",
    customDomain: "studio.northwind.com.au",
    region: "Australia",
    plan: "Business",
    seatLimit: 8,
    billingStatus: "active",
    billingOwner: "Dana Keller",
    renewalDate: "15 Jul 2026",
    monthlyAmount: "$1,200 AUD",
    stripeCustomerId: "cus_northwind_demo",
  },
  {
    id: "acme",
    name: "Acme Wholesale",
    legalName: "Acme Wholesale Group",
    slug: "acme",
    initials: "AC",
    kind: "customer",
    status: "trialing",
    subdomain: "acme",
    primaryDomain: "acme.tbn.studio",
    region: "Australia",
    plan: "Solo",
    seatLimit: 5,
    billingStatus: "trialing",
    billingOwner: "Raj T.",
    renewalDate: "1 Aug 2026",
    monthlyAmount: "$650 AUD",
    stripeCustomerId: "cus_acme_demo",
  },
  {
    id: "brightvale",
    name: "Brightvale Supply Co.",
    legalName: "Brightvale Pty Ltd",
    slug: "brightvale",
    initials: "BV",
    kind: "customer",
    status: "active",
    subdomain: "brightvale",
    primaryDomain: "brightvale.tbn.studio",
    region: "Australia",
    plan: "Business",
    seatLimit: 10,
    billingStatus: "active",
    billingOwner: "Mia Cole",
    renewalDate: "22 Aug 2026",
    monthlyAmount: "$1,400 AUD",
    stripeCustomerId: "cus_brightvale_demo",
  },
  {
    id: "meridian",
    name: "Meridian Kitchenware",
    legalName: "Meridian Homewares Ltd",
    slug: "meridian",
    initials: "MK",
    kind: "customer",
    status: "paused",
    subdomain: "meridian",
    primaryDomain: "meridian.tbn.studio",
    region: "New Zealand",
    plan: "Enterprise",
    seatLimit: 20,
    billingStatus: "past-due",
    billingOwner: "Elliot Shaw",
    renewalDate: "5 Jun 2026",
    monthlyAmount: "$2,800 AUD",
    stripeCustomerId: "cus_meridian_demo",
  },
];

export const MEMBERSHIPS: Membership[] = [
  {
    id: "mem-tbn-brett",
    organizationId: "tbn",
    name: "Tom Sawyer",
    initials: "TS",
    email: "tom@tbn.com.au",
    role: "TBN Admin",
    status: "Active",
    seat: "platform",
  },
  {
    id: "mem-tbn-max",
    organizationId: "tbn",
    name: "Max (CTO)",
    initials: "MX",
    email: "max@tbn.com.au",
    role: "TBN Admin",
    status: "Active",
    seat: "platform",
  },
  {
    id: "mem-tbn-vanessa",
    organizationId: "tbn",
    name: "Vanessa P.",
    initials: "VP",
    email: "vanessa@tbn.com.au",
    role: "TBN Editor",
    status: "Active",
    seat: "platform",
  },
  {
    id: "mem-tbn-daniel",
    organizationId: "tbn",
    name: "Daniel R.",
    initials: "DR",
    email: "daniel@tbn.com.au",
    role: "TBN Editor",
    status: "Active",
    seat: "platform",
  },
  {
    id: "mem-northwind-dana",
    organizationId: "northwind",
    name: "Dana Keller",
    initials: "DK",
    email: "dana@northwind.com.au",
    role: "Client Admin",
    status: "Active",
    seat: "billable",
  },
  {
    id: "mem-northwind-sam",
    organizationId: "northwind",
    name: "Sam Brooks",
    initials: "SB",
    email: "sam@northwind.com.au",
    role: "Client Member",
    status: "Active",
    seat: "billable",
  },
  {
    id: "mem-acme-raj",
    organizationId: "acme",
    name: "Raj T.",
    initials: "RT",
    email: "raj@acmewholesale.com",
    role: "Client Member",
    status: "Invited",
    seat: "billable",
  },
  {
    id: "mem-brightvale-mia",
    organizationId: "brightvale",
    name: "Mia Cole",
    initials: "MC",
    email: "mia@brightvale.com.au",
    role: "Client Admin",
    status: "Active",
    seat: "billable",
  },
  {
    id: "mem-meridian-elliot",
    organizationId: "meridian",
    name: "Elliot Shaw",
    initials: "ES",
    email: "elliot@meridianhomewares.co.nz",
    role: "Client Admin",
    status: "Active",
    seat: "billable",
  },
];

export const PROJECTS: Project[] = [
  {
    id: "northwind",
    organizationId: "northwind",
    name: "Northwind Traders",
    client: "Northwind Traders Pty Ltd",
    initials: "NW",
    acronym: "NT",
    stage: "Structure",
    progress: 60,
    lead: "Vanessa P.",
    updated: "2h ago",
    status: "active",
    workflowId: "lean-discovery",
    approvalPolicy: "all",
  },
  {
    id: "acme",
    organizationId: "acme",
    name: "Acme Wholesale",
    client: "Acme Wholesale Group",
    initials: "AC",
    acronym: "AW",
    stage: "Framing",
    progress: 32,
    lead: "Daniel R.",
    updated: "1d ago",
    status: "active",
    workflowId: "lean-discovery",
    approvalPolicy: "any",
  },
  {
    id: "brightvale",
    organizationId: "brightvale",
    name: "Brightvale Supply Co.",
    client: "Brightvale Pty Ltd",
    initials: "BV",
    acronym: "BS",
    stage: "Behaviour",
    progress: 48,
    lead: "Vanessa P.",
    updated: "3d ago",
    status: "active",
    workflowId: "standard-uxui",
    approvalPolicy: "any",
  },
  {
    id: "meridian",
    organizationId: "meridian",
    name: "Meridian Kitchenware",
    client: "Meridian Homewares Ltd",
    initials: "MK",
    acronym: "MK",
    stage: "Complete",
    progress: 100,
    lead: "Daniel R.",
    updated: "1w ago",
    status: "complete",
    workflowId: "enterprise-discovery",
    approvalPolicy: "any",
  },
];

// Approvers assigned per project. Every project needs at least one approver
// covering each approval area; several areas here have two so both approval
// policies ("any"/"all") are exercised by the prototype data.
export const PROJECT_APPROVERS: Record<string, ProjectApprover[]> = {
  northwind: [
    { name: "Vanessa P.", initials: "VP", role: "TBN Editor", areas: ["design", "structure"] },
    { name: "Max (CTO)", initials: "MX", role: "TBN Admin", areas: ["design", "structure"] },
    { name: "Tom Sawyer", initials: "TS", role: "TBN Admin", areas: ["framing", "behaviour"] },
    { name: "Dana Keller", initials: "DK", role: "Client Admin", areas: ["framing", "behaviour"] },
  ],
  acme: [
    { name: "Daniel R.", initials: "DR", role: "TBN Editor", areas: ["framing", "behaviour"] },
    { name: "Vanessa P.", initials: "VP", role: "TBN Editor", areas: ["design", "structure"] },
  ],
  brightvale: [
    { name: "Vanessa P.", initials: "VP", role: "TBN Editor", areas: ["design", "framing"] },
    { name: "Daniel R.", initials: "DR", role: "TBN Editor", areas: ["behaviour", "structure"] },
  ],
  meridian: [
    { name: "Daniel R.", initials: "DR", role: "TBN Editor", areas: ["framing", "behaviour"] },
    { name: "Vanessa P.", initials: "VP", role: "TBN Editor", areas: ["design", "structure"] },
  ],
};

export function getProjectApprovers(projectId: string): ProjectApprover[] {
  return PROJECT_APPROVERS[projectId] ?? PROJECT_APPROVERS.northwind;
}

/** Approvers responsible for one area of the project. */
export function getAreaApprovers(projectId: string, area: ApprovalArea): ProjectApprover[] {
  return getProjectApprovers(projectId).filter((approver) => approver.areas.includes(area));
}

/** Maps a workflow phase to the approval area that signs its documents off. */
export function getApprovalAreaForPhase(phaseSlug: string): ApprovalArea {
  switch (phaseSlug) {
    case "discovery-and-research":
      return "framing";
    case "definition-and-prioritisation":
      return "behaviour";
    case "ux-ui-design":
      return "structure";
    default:
      return "design";
  }
}

export interface VersionApprovalState {
  state: "approved" | "waiting";
  approvedCount: number;
  requiredCount: number;
  remainingCount: number;
}

/**
 * Resolves whether a document version has enough sign-offs to advance, given
 * the approvers responsible for its area and the project's approval policy.
 */
export function getVersionApprovalState(
  approvals: VersionApproval[],
  areaApprovers: ProjectApprover[],
  policy: ApprovalPolicy
): VersionApprovalState {
  const approvedNames = new Set(approvals.map((approval) => approval.name));
  const approvedCount = areaApprovers.filter((approver) => approvedNames.has(approver.name)).length;
  const requiredCount = policy === "all" ? Math.max(areaApprovers.length, 1) : 1;
  const remainingCount = Math.max(requiredCount - approvedCount, 0);

  return {
    state: remainingCount === 0 ? "approved" : "waiting",
    approvedCount,
    requiredCount,
    remainingCount,
  };
}

/**
 * Words ignored when deriving an automatic project acronym, so that
 * "Northwind Traders Pty Ltd" → "NT" rather than "NTPL".
 */
const ACRONYM_STOP_WORDS = new Set([
  "pty",
  "ltd",
  "limited",
  "inc",
  "llc",
  "co",
  "corp",
  "group",
  "the",
  "and",
  "of",
]);

/**
 * Derives an automatic acronym (2–3 uppercase chars) from a project or client
 * name. Uses the initial letter of each significant word; if there is only a
 * single significant word, the first 2–3 letters of that word are used. This
 * is the default value for {@link Project.acronym} and can be overwritten.
 */
export function getAutomaticAcronym(name: string): string {
  const words = name
    .replace(/[^A-Za-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0 && !ACRONYM_STOP_WORDS.has(word.toLowerCase()));

  if (words.length === 0) {
    return name.replace(/[^A-Za-z0-9]/g, "").slice(0, 3).toUpperCase() || "PR";
  }

  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }

  return words
    .slice(0, 3)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function getProject(id: string): Project {
  return PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
}

export function getOrganization(id: string): Organization {
  return ORGANIZATIONS.find((organization) => organization.id === id) ?? ORGANIZATIONS[0];
}

export function getProjectOrganization(projectId: string): Organization {
  return getOrganization(getProject(projectId).organizationId);
}

export function getOrganizationProjects(organizationId: string): Project[] {
  return PROJECTS.filter((project) => project.organizationId === organizationId);
}

export function canViewProject(organizationId: string, projectId: string): boolean {
  return PROJECTS.some(
    (project) => project.id === projectId && project.organizationId === organizationId
  );
}

export function getOrganizationMemberships(organizationId: string): Membership[] {
  return MEMBERSHIPS.filter((membership) => membership.organizationId === organizationId);
}

export function getOrganizationSeatUsage(organizationId: string) {
  const organization = getOrganization(organizationId);
  const memberships = getOrganizationMemberships(organizationId);
  const activeSeats = memberships.filter(
    (membership) => membership.status === "Active" && membership.seat === "billable"
  ).length;
  const invitedSeats = memberships.filter(
    (membership) => membership.status === "Invited" && membership.seat === "billable"
  ).length;

  return {
    activeSeats,
    invitedSeats,
    seatLimit: organization.seatLimit,
    availableSeats: Math.max(organization.seatLimit - activeSeats - invitedSeats, 0),
  };
}

export const PROJECT_SUMMARIES: ProjectSummary[] = [
  {
    projectId: "northwind",
    headline: "Northwind has moved from discovery into prototype validation.",
    narrative:
      "The team has approved the core research, context sheets, information architecture and roadmap direction. Current work is focused on validating the high-fidelity prototype around reorder journeys, account pricing and branch-stock availability before the project can move into handoff.",
    highlights: [
      {
        label: "Evidence base",
        text: "Stakeholder input, catalogue review, analytics, content audit and sitemap work are complete and feeding the design direction.",
      },
      {
        label: "Design direction",
        text: "Brand foundations, design concept, assets library and design system are approved, with the prototype now carrying the remaining UX/UI decisions.",
      },
      {
        label: "Next focus",
        text: "Resolve prototype adjustments, confirm usability-test readiness and prepare the developer handoff pack and SoW.",
      },
    ],
  },
  {
    projectId: "acme",
    headline: "Acme is still building its discovery evidence base.",
    narrative:
      "The workspace is early in discovery, with uploaded inputs still being shaped into context, stakeholder themes and delivery priorities. The next milestone is to turn briefing material into a stronger IA and roadmap foundation.",
    highlights: [
      {
        label: "Evidence base",
        text: "Initial discovery inputs are active, but most project-specific synthesis still needs review.",
      },
      {
        label: "Design direction",
        text: "UX/UI work is not ready to anchor decisions until the context sheets and roadmap have stronger approval coverage.",
      },
      {
        label: "Next focus",
        text: "Complete context sheets, clarify priority journeys and identify which workshop notes should guide IA.",
      },
    ],
  },
  {
    projectId: "brightvale",
    headline: "Brightvale is moving from definition toward design preparation.",
    narrative:
      "Discovery material has enough shape to support prioritisation, but design decisions still depend on sharper IA, roadmap and survey synthesis. The project is ready for the team to narrow the scope before wireframes become active.",
    highlights: [
      {
        label: "Evidence base",
        text: "Discovery and stakeholder context are partially complete, with survey findings still adding confidence.",
      },
      {
        label: "Design direction",
        text: "The project needs a clearer roadmap and sitemap before high-confidence UX/UI decisions can be made.",
      },
      {
        label: "Next focus",
        text: "Close remaining definition gaps and confirm the flows that should enter low-fidelity prototyping.",
      },
    ],
  },
  {
    projectId: "meridian",
    headline: "Meridian has completed the UX/UI programme.",
    narrative:
      "The project has passed through framing, behaviour, structure and handoff review. The workspace now serves as the record of approved context, design decisions and delivery artifacts.",
    highlights: [
      {
        label: "Evidence base",
        text: "Research, context and roadmap inputs are complete and archived as the approved project foundation.",
      },
      {
        label: "Design direction",
        text: "UX/UI outputs have been approved and carried through final handoff review.",
      },
      {
        label: "Next focus",
        text: "Use the workspace as the reference for build questions, scope checks and future optimisation work.",
      },
    ],
  },
];

export function getProjectSummary(projectId: string): ProjectSummary {
  return (
    PROJECT_SUMMARIES.find((summary) => summary.projectId === projectId) ??
    PROJECT_SUMMARIES[0]
  );
}

export type TaskActor = "agent" | "human";
export type TaskState = "done" | "in-progress" | "upcoming";

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  phase: string;
  actor: TaskActor;
  actorName: string;
  state: TaskState;
  /** Completion time for done tasks, e.g. "2h ago". */
  completedAt?: string;
  /** Absolute day & time, e.g. "Mon 9 Jun · 10:24". For upcoming tasks this is the scheduled slot. */
  timestamp: string;
  /** Duration the task took (done) or is estimated to take (upcoming). */
  duration: string;
}

export const PROJECT_TASKS: ProjectTask[] = [
  {
    id: "t1",
    projectId: "northwind",
    title: "Generate context sheets from briefing notes",
    phase: "Framing",
    actor: "agent",
    actorName: "TBN Studio",
    state: "done",
    completedAt: "3d ago",
    timestamp: "Sat 6 Jun · 09:12",
    duration: "4m 12s",
  },
  {
    id: "t2",
    projectId: "northwind",
    title: "Review & refine business context sheet",
    phase: "Framing",
    actor: "human",
    actorName: "Vanessa P.",
    state: "done",
    completedAt: "3d ago",
    timestamp: "Sat 6 Jun · 11:40",
    duration: "1h 25m",
  },
  {
    id: "t3",
    projectId: "northwind",
    title: "Synthesise customer interview transcripts",
    phase: "Framing",
    actor: "agent",
    actorName: "TBN Studio",
    state: "done",
    completedAt: "2h ago",
    timestamp: "Tue 9 Jun · 14:02",
    duration: "6m 48s",
  },
  {
    id: "t4",
    projectId: "northwind",
    title: "Approve information architecture & sitemap",
    phase: "Behaviour",
    actor: "human",
    actorName: "Tom Sawyer",
    state: "done",
    completedAt: "1d ago",
    timestamp: "Mon 8 Jun · 16:18",
    duration: "45m",
  },
  {
    id: "t5",
    projectId: "northwind",
    title: "Generate high-fidelity prototype for priority journeys",
    phase: "Structure",
    actor: "agent",
    actorName: "TBN Studio",
    state: "done",
    completedAt: "5h ago",
    timestamp: "Tue 9 Jun · 11:05",
    duration: "12m 03s",
  },
  {
    id: "t6",
    projectId: "northwind",
    title: "Run usability test on reorder journey",
    phase: "Structure",
    actor: "human",
    actorName: "Vanessa P.",
    state: "in-progress",
    timestamp: "Tue 9 Jun · 15:30",
    duration: "~2h",
  },
  {
    id: "t7",
    projectId: "northwind",
    title: "Compile usability findings & recommendations",
    phase: "Structure",
    actor: "agent",
    actorName: "TBN Studio",
    state: "upcoming",
    timestamp: "Wed 10 Jun · 09:00",
    duration: "~8m",
  },
  {
    id: "t8",
    projectId: "northwind",
    title: "Prepare handoff package",
    phase: "Handoff",
    actor: "agent",
    actorName: "TBN Studio",
    state: "upcoming",
    timestamp: "Wed 10 Jun · 14:00",
    duration: "~15m",
  },
  {
    id: "t9",
    projectId: "northwind",
    title: "Final design sign-off with client",
    phase: "Handoff",
    actor: "human",
    actorName: "Tom Sawyer",
    state: "upcoming",
    timestamp: "Thu 11 Jun · 10:00",
    duration: "~1h",
  },
];

export function getProjectTasks(projectId: string): ProjectTask[] {
  const tasks = PROJECT_TASKS.filter((task) => task.projectId === projectId);
  return tasks.length > 0
    ? tasks
    : PROJECT_TASKS.filter((task) => task.projectId === "northwind");
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createActivities(
  activities: {
    label: string;
    activeInProject?: boolean;
    status?: SectionStatus;
    workflowStatus?: ActivityStatus;
    approvalStatus?: ApprovalStatus;
    goalSummary?: string;
    completedSummary?: string;
  }[],
  defaultStatus: SectionStatus = "locked"
): UxUiActivity[] {
  return activities.map((activity) => {
    const activeInProject = activity.activeInProject ?? false;
    const workflowStatus =
      activity.workflowStatus ??
      (activeInProject
        ? activity.status === "done"
          ? "done"
          : activity.status === "active"
            ? "in-progress"
            : "not-started"
        : "not-available");
    const status =
      activity.status ??
      (workflowStatus === "done"
        ? "done"
        : workflowStatus === "in-progress"
          ? "active"
          : defaultStatus);
    const approvalStatus =
      activity.approvalStatus ??
      (workflowStatus === "done"
        ? "approved"
        : workflowStatus === "in-progress"
          ? "waiting-approval"
          : "not-approved");
    const goalSummary =
      activity.goalSummary ??
      `Goal: capture and structure ${activity.label.toLowerCase()} so the system can use it as reliable project context.`;
    const completedSummary =
      activity.completedSummary ??
      `Completed: ${activity.label.toLowerCase()} has been reviewed and is feeding the current project understanding.`;

    return {
      label: activity.label,
      slug: slugify(activity.label),
      status,
      workflowStatus,
      approvalStatus,
      activeInProject,
      description: `${activity.label} is tracked as a dedicated UX/UI workflow activity with its own notes, evidence and review state.`,
      goalSummary,
      completedSummary,
    };
  });
}

// Discovery sections for the active project workspace.
export const SECTIONS: DiscoverySection[] = [
  {
    key: "overview",
    label: "Overview",
    slug: "",
    status: "active",
    description: "UX/UI workflow hub — phases, progress and what's next.",
    progress: 75,
  },
  {
    key: "new-data",
    label: "New Data",
    slug: "new-data",
    status: "active",
    description: "Upload surveys, interviews, audits and workshop notes.",
    progress: 0,
  },
  {
    key: "context-sheets",
    label: "Context Sheets",
    slug: "discovery",
    status: "done",
    description: "Structured briefing, stakeholder input and current-state synthesis.",
    progress: 100,
  },
  {
    key: "roadmap",
    label: "Roadmap",
    slug: "definition",
    status: "done",
    description: "Prioritised use cases, task flows and delivery direction.",
    progress: 100,
  },
  {
    key: "surveys",
    label: "Surveys",
    slug: "surveys",
    status: "active",
    description: "Customer survey and usability test findings.",
    progress: 35,
  },
  {
    key: "sitemap",
    label: "Sitemap",
    slug: "sitemap",
    status: "active",
    description: "Information architecture and navigation direction.",
    progress: 60,
  },
  {
    key: "ux",
    label: "Structure",
    slug: "design",
    status: "active",
    description: "Wireframes, brand refinement, high-fidelity UI and prototype.",
    progress: 70,
    highlight: true,
  },
  {
    key: "contracts",
    label: "Handoff",
    slug: "handoff",
    status: "locked",
    description: "Developer handoff pack, Statement of Work and final client review.",
    progress: 0,
  },
];

export const UXUI_PHASES: UxUiPhase[] = [
  {
    slug: "discovery-and-research",
    title: "Framing",
    summary: "Build the evidence base before defining journeys or interface direction.",
    status: "done",
    progress: 100,
    activities: createActivities([
      { label: "Briefing", activeInProject: true, status: "done" },
      { label: "Pre kickoff stakeholder survey" },
      { label: "Project kickoff" },
      { label: "Stakeholder interviews" },
      {
        label: "Context Sheets",
        activeInProject: true,
        status: "done",
        approvalStatus: "waiting-approval",
        goalSummary:
          "There are eight context sheets, designed to cover all possible areas of the project. Each of these topics gives context around the client, their current position, and covers critical areas such as what they are looking to achieve, who’ll be involved and who the client is answerable to. By breaking down the context of each client and project, we can establish a solid base from which to work.",
        completedSummary:
          "There are eight context sheets, designed to cover all possible areas of the project. Each of these topics gives context around the client, their current position, and covers critical areas such as what they are looking to achieve, who’ll be involved and who the client is answerable to. By breaking down the context of each client and project, we can establish a solid base from which to work.",
      },
      { label: "Analytics review" },
      { label: "Content audit" },
      { label: "Review of products catalogue" },
      { label: "UX heuristic audit" },
      { label: "Sitemap" },
      { label: "User journeys" },
      { label: "Research Plan" },
      { label: "Competitor and benchmark" },
      { label: "Interviews with end-users" },
      { label: "Customer survey" },
    ]),
  },
  {
    slug: "definition-and-prioritisation",
    title: "Behaviour",
    summary: "Turn research into clear audiences, jobs, flows, IA and roadmap decisions.",
    status: "done",
    progress: 100,
    activities: createActivities([
      { label: "Personas" },
      { label: "Jobs-to-be-done" },
      { label: "Use cases and task flows" },
      { label: "Information architecture", activeInProject: true, status: "done" },
      { label: "Technical diagram" },
      { label: "Roadmap", activeInProject: true, status: "done" },
    ]),
  },
  {
    slug: "ux-ui-design",
    title: "Structure",
    summary: "Move from priority journey wireframes through brand refinement into high-fidelity prototype validation.",
    status: "active",
    progress: 40,
    activities: createActivities([
      {
        label: "Wireframes",
        activeInProject: true,
        status: "active",
        approvalStatus: "adjustments-requested",
      },
      { label: "Low-fidelity prototype" },
      { label: "Brand foundations" },
      { label: "Design concept" },
      { label: "Assets library" },
      { label: "Design System" },
      { label: "High-fidelity prototype" },
      { label: "Usability test" },
      { label: "High-fidelity UI designs" },
    ]),
  },
  {
    slug: "build-handoff",
    title: "Handoff",
    summary: "Package the approved design direction for delivery and client sign-off.",
    status: "locked",
    progress: 0,
    activities: createActivities([
      { label: "Developer handoff pack" },
      { label: "Statement of Work (SoW)", activeInProject: true, status: "active" },
      { label: "Completion handoff" },
    ]),
  },
];

export function getUxUiPhase(phaseSlug: string): UxUiPhase | undefined {
  return UXUI_PHASES.find((phase) => phase.slug === phaseSlug);
}

export function getUxUiActivity(
  phaseSlug: string,
  activitySlug: string
): { phase: UxUiPhase; activity: UxUiActivity } | undefined {
  const phase = getUxUiPhase(phaseSlug);
  const activity = phase?.activities.find((item) => item.slug === activitySlug);

  return phase && activity ? { phase, activity } : undefined;
}

function buildActivityModel(phase: UxUiPhase, activity: UxUiActivity): TbnosActivityModel {
  const earlierActiveActivities = phase.activities
    .slice(0, phase.activities.findIndex((item) => item.slug === activity.slug))
    .filter((item) => item.activeInProject)
    .map((item) => item.slug);

  return {
    phaseSlug: phase.slug,
    activitySlug: activity.slug,
    label: activity.label,
    prerequisites: activity.activeInProject ? earlierActiveActivities : [],
    artifacts: [
      `${activity.label} summary`,
      "Evidence notes",
      "Decision log",
      "Recommended next actions",
    ],
    skillMd: `# ${activity.label} Skill

## Purpose
Use this skill to structure, validate and summarise ${activity.label.toLowerCase()} for the ${phase.title} phase.

## Inputs
- Project context
- Existing approved activity outputs
- Uploaded notes, interviews, analytics or design artifacts relevant to this activity

## Output
- A concise activity summary
- Key evidence and assumptions
- Decisions made
- Open questions and next actions`,
    agentMd: `# ${activity.label} Agent

## Mission
Generate the artifacts required for ${activity.label} while respecting project prerequisites and approval state.

## Operating rules
- Confirm prerequisite activities are complete before generating final artifacts.
- Use inherited TBN Studio Models defaults unless a project override is present.
- Mark uncertain findings as assumptions.
- Return artifacts in a format ready for review and approval.`,
  };
}

export const TBNOS_ACTIVITY_MODELS: TbnosActivityModel[] = UXUI_PHASES.flatMap((phase) =>
  phase.activities.map((activity) => buildActivityModel(phase, activity))
);

export const PROJECT_ACTIVITY_MODEL_OVERRIDES: ProjectActivityModelOverride[] = [
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    notes: "Northwind requires catalogue, trade-account and branch-stock context to be prioritised in summaries.",
    artifacts: ["Completed Context Sheets", "Catalogue assumptions", "Trade-account evidence notes"],
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    notes: "Prototype generation should focus on reorder, account pricing and mobile branch-stock validation.",
    agentMd: `# Northwind Prototype Agent Override

Prioritise high-fidelity prototype updates around reorder history, trade account pricing, pickup availability and approval flows. Keep outputs aligned to the approved Design System activity.`,
  },
];

export const ACTIVITY_DOCUMENT_VERSIONS: ActivityDocumentVersion[] = [
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    title: "Northwind Context Sheets",
    version: "v3",
    label: "Trade & branch context",
    status: "done",
    requestedBy: "user",
    triggeredByWorkflow: "Standard UX/UI programme",
    author: "Vanessa P.",
    updated: "2h ago",
    summary: "Approved synthesis with catalogue, trade-account and branch-stock context added.",
    approvals: [
      { name: "Tom Sawyer", initials: "TS", approvedAt: "1h ago" },
      { name: "Dana Keller", initials: "DK", approvedAt: "45m ago" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    title: "Northwind Context Sheets",
    version: "v2",
    label: "Stakeholder notes merged",
    status: "done",
    requestedBy: "user",
    triggeredByWorkflow: "Discovery synthesis refresh",
    author: "Tom Sawyer",
    updated: "Yesterday",
    summary: "Stakeholder interview notes merged into the company and customer context sheets.",
    approvals: [
      { name: "Tom Sawyer", initials: "TS", approvedAt: "Yesterday" },
      { name: "Dana Keller", initials: "DK", approvedAt: "Yesterday" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    title: "Northwind Context Sheets",
    version: "v1",
    label: "First synthesis",
    status: "done",
    requestedBy: "automated-workflow",
    triggeredByWorkflow: "Standard UX/UI programme",
    author: "TBN Studio",
    updated: "3d ago",
    summary: "First generated context sheet from briefing notes, kickoff transcript and stakeholder survey inputs.",
    approvals: [
      { name: "Tom Sawyer", initials: "TS", approvedAt: "3d ago" },
      { name: "Dana Keller", initials: "DK", approvedAt: "2d ago" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    title: "UX/UI Roadmap",
    version: "v4",
    label: "Reorder-first priorities",
    status: "done",
    requestedBy: "user",
    triggeredByWorkflow: "Behaviour review",
    author: "Vanessa P.",
    updated: "4h ago",
    summary: "Priority journeys re-ranked around reorder, account pricing and pickup availability.",
    approvals: [
      { name: "Tom Sawyer", initials: "TS", approvedAt: "3h ago" },
      { name: "Dana Keller", initials: "DK", approvedAt: "2h ago" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    title: "UX/UI Roadmap",
    version: "v3",
    label: "Workstream grouping",
    status: "done",
    requestedBy: "user",
    triggeredByWorkflow: "Standard UX/UI programme",
    author: "Tom Sawyer",
    updated: "Yesterday",
    summary: "Roadmap grouped into discovery, prototype validation and handoff workstreams for client review.",
    approvals: [
      { name: "Tom Sawyer", initials: "TS", approvedAt: "Yesterday" },
      { name: "Dana Keller", initials: "DK", approvedAt: "Yesterday" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    title: "UX/UI Roadmap",
    version: "v2",
    label: "Initial use-case list",
    status: "done",
    requestedBy: "automated-workflow",
    triggeredByWorkflow: "Roadmap generation workflow",
    author: "TBN Studio",
    updated: "2d ago",
    summary: "Initial prioritised use-case list generated from IA, personas and task-flow synthesis.",
    approvals: [
      { name: "Tom Sawyer", initials: "TS", approvedAt: "2d ago" },
      { name: "Dana Keller", initials: "DK", approvedAt: "2d ago" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    title: "High-fidelity prototype review pack",
    version: "v5",
    label: "Pricing & stock adjustments",
    status: "active",
    requestedBy: "user",
    triggeredByWorkflow: "Prototype adjustment workflow",
    author: "Max (CTO)",
    updated: "2h ago",
    summary: "Current prototype version with requested adjustments for pricing visibility and mobile stock checks.",
    approvals: [{ name: "Vanessa P.", initials: "VP", approvedAt: "1h ago" }],
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    title: "High-fidelity prototype review pack",
    version: "v4",
    label: "Client review pack",
    status: "done",
    requestedBy: "user",
    triggeredByWorkflow: "Standard UX/UI programme",
    author: "Vanessa P.",
    updated: "Yesterday",
    summary: "Client-ready review version generated from the approved design system and core journeys.",
    approvals: [
      { name: "Vanessa P.", initials: "VP", approvedAt: "Yesterday" },
      { name: "Max (CTO)", initials: "MX", approvedAt: "Yesterday" },
    ],
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    title: "High-fidelity prototype review pack",
    version: "v3",
    label: "First prototype draft",
    status: "done",
    requestedBy: "automated-workflow",
    triggeredByWorkflow: "Prototype generation workflow",
    author: "TBN Studio",
    updated: "2d ago",
    summary: "Generated prototype draft combining the reorder flow, UI kit components and branch-stock messaging.",
    approvals: [
      { name: "Vanessa P.", initials: "VP", approvedAt: "2d ago" },
      { name: "Max (CTO)", initials: "MX", approvedAt: "2d ago" },
    ],
  },
];

export const ACTIVITY_COMMENTS: ActivityComment[] = [
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    documentVersion: "v3",
    author: "Dana Keller",
    initials: "DK",
    role: "Client Admin",
    createdAt: "1h ago",
    body: "The branch-stock notes look right. Please keep trade-account approvals visible in the summary because our sales team will ask about that first.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    documentVersion: "v2",
    author: "Vanessa P.",
    initials: "VP",
    role: "TBN Editor",
    createdAt: "Yesterday",
    body: "Merged stakeholder comments into the customer section. Catalogue complexity still needs a stronger callout in the next version.",
    resolved: true,
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    documentVersion: "v1",
    author: "Tom Sawyer",
    initials: "TS",
    role: "TBN Admin",
    createdAt: "3d ago",
    body: "Good first pass. The next version should separate customer pain points from internal operations notes.",
    resolved: true,
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    documentVersion: "v4",
    author: "Tom Sawyer",
    initials: "TS",
    role: "TBN Admin",
    createdAt: "3h ago",
    body: "Roadmap priority is approved for design. Reorder should stay ahead of first-time catalogue purchase for the prototype review.",
    resolved: true,
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    documentVersion: "v3",
    author: "Dana Keller",
    initials: "DK",
    role: "Client Admin",
    createdAt: "Yesterday",
    body: "Can we keep branch pickup as a named workstream? It is important enough for our operations team to track separately.",
    resolved: true,
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    documentVersion: "v2",
    author: "Vanessa P.",
    initials: "VP",
    role: "TBN Editor",
    createdAt: "2d ago",
    body: "This version is useful for scope, but it still reads too much like a feature list. Next pass should tie each item to a journey.",
    resolved: true,
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    documentVersion: "v5",
    author: "Max (CTO)",
    initials: "MX",
    role: "TBN Admin",
    createdAt: "45m ago",
    body: "Prototype needs one more pass on the account pricing state before we send it to usability testing.",
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    documentVersion: "v4",
    author: "Vanessa P.",
    initials: "VP",
    role: "TBN Editor",
    createdAt: "2h ago",
    body: "I updated the reorder flow and added branch pickup messaging to the mobile screen set.",
    resolved: true,
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "high-fidelity-prototype",
    documentVersion: "v3",
    author: "Dana Keller",
    initials: "DK",
    role: "Client Admin",
    createdAt: "2d ago",
    body: "The reorder path is clear, but the saved cart entry point is easy to miss on mobile.",
    resolved: true,
  },
];

export function getActivityDocumentVersions(
  projectId: string,
  phaseSlug: string,
  activitySlug: string,
  activityLabel: string
): ActivityDocumentVersion[] {
  const versions = ACTIVITY_DOCUMENT_VERSIONS.filter(
    (version) =>
      version.projectId === projectId &&
      version.phaseSlug === phaseSlug &&
      version.activitySlug === activitySlug
  );

  if (versions.length > 0) {
    return versions;
  }

  // Synthetic history: fully signed-off earlier versions from the approvers of
  // this activity's area, with the latest draft still waiting approval.
  const areaApprovers = getAreaApprovers(projectId, getApprovalAreaForPhase(phaseSlug));
  const fullApprovals = (approvedAt: string): VersionApproval[] =>
    areaApprovers.map((approver) => ({
      name: approver.name,
      initials: approver.initials,
      approvedAt,
    }));

  return [
    {
      projectId,
      phaseSlug,
      activitySlug,
      title: `${activityLabel} summary`,
      version: "v3",
      label: "Latest draft",
      status: "active",
      requestedBy: "user",
      triggeredByWorkflow: "Manual activity regeneration",
      author: "TBN Studio",
      updated: "Draft",
      summary: "Current generated draft with the latest activity notes, decisions and open questions.",
      approvals: [],
    },
    {
      projectId,
      phaseSlug,
      activitySlug,
      title: `${activityLabel} summary`,
      version: "v2",
      label: "Review updates",
      status: "done",
      requestedBy: "user",
      triggeredByWorkflow: "Activity review workflow",
      author: "Vanessa P.",
      updated: "Yesterday",
      summary: "Review version with stakeholder feedback folded into the activity synthesis.",
      approvals: fullApprovals("Yesterday"),
    },
    {
      projectId,
      phaseSlug,
      activitySlug,
      title: `${activityLabel} summary`,
      version: "v1",
      label: "Initial generation",
      status: "done",
      requestedBy: "automated-workflow",
      triggeredByWorkflow: "Standard UX/UI programme",
      author: "TBN Studio",
      updated: "2d ago",
      summary: "Initial document generated from available project inputs and inherited model guidance.",
      approvals: fullApprovals("2d ago"),
    },
  ];
}

export type SourceArtifactKind =
  | "document"
  | "transcript"
  | "spreadsheet"
  | "image"
  | "audio"
  | "video"
  | "survey"
  | "link";

export interface SourceArtifact {
  projectId: string;
  phaseSlug: string;
  activitySlug: string;
  id: string;
  name: string;
  kind: SourceArtifactKind;
  /** File size or origin descriptor, e.g. "240 KB" or "Figma". */
  meta: string;
  addedBy: string;
  addedAt: string;
  /** Short text preview for the source artifact. */
  preview: string;
}

export const SOURCE_ARTIFACTS: SourceArtifact[] = [
  {
    projectId: "brightvale",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "personas",
    id: "bv-pers-1",
    name: "Brightvale context sheets.pdf",
    kind: "document",
    meta: "PDF · 156 KB",
    addedBy: "Vanessa P.",
    addedAt: "2d ago",
    preview:
      "Approved eight-section context covering the client, their trade accounts and the goals the storefront must serve — the foundation the personas are built on.",
  },
  {
    projectId: "brightvale",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "personas",
    id: "bv-pers-2",
    name: "Stakeholder interviews.txt",
    kind: "transcript",
    meta: "Transcript · 52 min",
    addedBy: "Vanessa P.",
    addedAt: "2d ago",
    preview:
      "Interviews with sales, operations and account managers describing how high-volume buyers, approvers and occasional buyers actually order today.",
  },
  {
    projectId: "brightvale",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "personas",
    id: "bv-pers-3",
    name: "Customer survey findings.csv",
    kind: "survey",
    meta: "Spreadsheet · 31 responses",
    addedBy: "TBN Studio",
    addedAt: "3d ago",
    preview:
      "31 trade buyers surveyed. Reorder frequency, approval thresholds and discovery behaviour used to size and prioritise the three personas.",
  },
  {
    projectId: "brightvale",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "personas",
    id: "bv-pers-4",
    name: "Account segmentation.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · 4 tabs",
    addedBy: "Tom Sawyer",
    addedAt: "3d ago",
    preview:
      "Trade accounts segmented by order volume, approval requirements and branch reliance — maps directly to the Dave, Priya and Sam personas.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-1",
    name: "Northwind kickoff brief.pdf",
    kind: "document",
    meta: "PDF · 184 KB",
    addedBy: "Tom Sawyer",
    addedAt: "3d ago",
    preview:
      "Trade-only B2B distributor since 1986. Goal: move 40% of reorders online within 12 months without losing the account-managed relationship model.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-2",
    name: "Stakeholder kickoff call.txt",
    kind: "transcript",
    meta: "Transcript · 38 min",
    addedBy: "Vanessa P.",
    addedAt: "3d ago",
    preview:
      "Operations and sales leads aligned on reorder speed as the priority. Account managers raised concern about losing visibility of large orders.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-3",
    name: "Pre-kickoff stakeholder survey.csv",
    kind: "survey",
    meta: "Spreadsheet · 22 responses",
    addedBy: "TBN Studio",
    addedAt: "4d ago",
    preview:
      "22 trade buyers surveyed. 73% reorder weekly; top frustration is phone/fax reordering and unclear stock availability across branches.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-4",
    name: "Current portal screenshots.png",
    kind: "image",
    meta: "Image · 1.2 MB",
    addedBy: "Vanessa P.",
    addedAt: "4d ago",
    preview:
      "Screens of the legacy ordering portal showing the manual reorder flow, branch-stock lookup and the existing account login.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-5",
    name: "Product catalogue export.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · 3,412 rows",
    addedBy: "TBN Studio",
    addedAt: "4d ago",
    preview:
      "Full SKU export with categories, trade pricing tiers and branch-level stock flags used to gauge catalogue complexity.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-6",
    name: "Branch manager interview.mp3",
    kind: "audio",
    meta: "Audio · 24 min",
    addedBy: "Vanessa P.",
    addedAt: "3d ago",
    preview:
      "Phone interview with a regional branch manager on counter reordering, pickup handling and where the legacy portal slows the team down.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "briefing",
    id: "br-7",
    name: "Warehouse reorder walkthrough.mp4",
    kind: "video",
    meta: "Video · 6 min",
    addedBy: "Tom Sawyer",
    addedAt: "3d ago",
    preview:
      "Screen recording of a trade buyer placing a repeat order on the current portal, captured to show the manual steps the new flow must remove.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "cs-1",
    name: "Approved briefing summary v3.pdf",
    kind: "document",
    meta: "PDF · 192 KB",
    addedBy: "Vanessa P.",
    addedAt: "3d ago",
    preview:
      "Approved briefing outputs carried into the context sheets — business goals, priority journeys and the account-managed relationship model.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "cs-2",
    name: "Stakeholder interviews.txt",
    kind: "transcript",
    meta: "Transcript · 3 sessions",
    addedBy: "Vanessa P.",
    addedAt: "2d ago",
    preview:
      "Interviews with operations, sales and a key account manager covering current ordering pain points and what they need protected online.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "cs-3",
    name: "Analytics export — last 12 months.csv",
    kind: "spreadsheet",
    meta: "Spreadsheet · 12 mo.",
    addedBy: "TBN Studio",
    addedAt: "2d ago",
    preview:
      "Portal and site analytics showing under 8% of orders placed online, with reorder and catalogue search as the highest-intent flows.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "cs-4",
    name: "Content & catalogue audit.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · 28k SKUs",
    addedBy: "TBN Studio",
    addedAt: "2d ago",
    preview:
      "Catalogue structure, trade pricing tiers and branch-level stock flags audited to size the content and IA effort.",
  },
  {
    projectId: "northwind",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "cs-5",
    name: "Pre-kickoff survey results.csv",
    kind: "survey",
    meta: "Survey · 22 responses",
    addedBy: "TBN Studio",
    addedAt: "3d ago",
    preview:
      "22 trade buyers: 73% reorder weekly; top frustrations are phone/fax reordering and unclear branch stock availability.",
  },
  {
    projectId: "meridian",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "mk-cs-1",
    name: "Approved briefing summary v3.pdf",
    kind: "document",
    meta: "PDF · 188 KB",
    addedBy: "Daniel R.",
    addedAt: "3d ago",
    preview:
      "Approved briefing outputs carried into the context sheets — premium kitchenware positioning, retail + wholesale channels and the goal of unifying both under one storefront.",
  },
  {
    projectId: "meridian",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "mk-cs-2",
    name: "Stakeholder interviews.txt",
    kind: "transcript",
    meta: "Transcript · 3 sessions",
    addedBy: "Daniel R.",
    addedAt: "2d ago",
    preview:
      "Interviews with retail, wholesale and merchandising leads covering seasonal ranges, gifting peaks and the need to keep trade pricing separate from consumer pricing.",
  },
  {
    projectId: "meridian",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "mk-cs-3",
    name: "Analytics export — last 12 months.csv",
    kind: "spreadsheet",
    meta: "Spreadsheet · 12 mo.",
    addedBy: "TBN Studio",
    addedAt: "2d ago",
    preview:
      "Store analytics showing strong gifting and seasonal spikes, with collection browsing and recipe/usage content as the highest-intent journeys.",
  },
  {
    projectId: "meridian",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "mk-cs-4",
    name: "Content & catalogue audit.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · 6.4k SKUs",
    addedBy: "TBN Studio",
    addedAt: "2d ago",
    preview:
      "Catalogue audited across cookware, tableware and gifting ranges — variant complexity, materials metadata and bundle/gift-set structures sized for the IA effort.",
  },
  {
    projectId: "meridian",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "mk-cs-5",
    name: "Pre-kickoff survey results.csv",
    kind: "survey",
    meta: "Survey · 26 responses",
    addedBy: "TBN Studio",
    addedAt: "3d ago",
    preview:
      "26 customers surveyed: gifting and replacement purchases dominate; top frustrations are finding matching ranges and unclear material/care information.",
  },
  {
    projectId: "meridian",
    phaseSlug: "discovery-and-research",
    activitySlug: "context-sheets",
    id: "mk-cs-6",
    name: "Northwind_Workshop_2Jun2026.txt",
    kind: "transcript",
    meta: "Transcript · 11,240 words",
    addedBy: "Tom Sawyer",
    addedAt: "just now",
    preview:
      "Workshop transcript covering reorder flows, account pricing and branch stock. Analysed to propose updates across market, goals, personas and roadmap.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    id: "rm-1",
    name: "Approved Context Sheets v3.pdf",
    kind: "document",
    meta: "PDF · 192 KB",
    addedBy: "Vanessa P.",
    addedAt: "4h ago",
    preview:
      "Approved discovery context — business goals, priority journeys and constraints used to shape the roadmap horizons.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    id: "rm-2",
    name: "Discovery call — 28 May.txt",
    kind: "transcript",
    meta: "Transcript · 52 min",
    addedBy: "Tom Sawyer",
    addedAt: "2d ago",
    preview:
      "Prioritisation call where reorder, account pricing and branch stock were confirmed as the lead journeys for the build.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    id: "rm-3",
    name: "Information architecture v4.pdf",
    kind: "document",
    meta: "PDF · 168 KB",
    addedBy: "Vanessa P.",
    addedAt: "1d ago",
    preview:
      "Storefront IA and navigation structure that the roadmap epics and stories are mapped against.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "roadmap",
    id: "rm-4",
    name: "Effort estimates.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · per-role hours",
    addedBy: "Daniel R.",
    addedAt: "1d ago",
    preview:
      "Team estimates (UI/FE/BE) per story used to size each epic and sequence the Now / Next / Later horizons.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "information-architecture",
    id: "ia-1",
    name: "Approved Context Sheets v3.pdf",
    kind: "document",
    meta: "PDF · 192 KB",
    addedBy: "Vanessa P.",
    addedAt: "4h ago",
    preview:
      "Approved discovery context — business goals, priority journeys and constraints used to shape the navigation and content structure.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "information-architecture",
    id: "ia-2",
    name: "Discovery call — 28 May.txt",
    kind: "transcript",
    meta: "Transcript · 52 min",
    addedBy: "Tom Sawyer",
    addedAt: "2d ago",
    preview:
      "Prioritisation call where reorder, account pricing and branch stock were confirmed as the lead journeys the IA is organised around.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "information-architecture",
    id: "ia-3",
    name: "Sitemap v2.pdf",
    kind: "document",
    meta: "PDF · 142 KB",
    addedBy: "Vanessa P.",
    addedAt: "1d ago",
    preview:
      "Approved sitemap defining the page inventory and hierarchy that the information architecture and primary navigation are mapped against.",
  },
  {
    projectId: "northwind",
    phaseSlug: "definition-and-prioritisation",
    activitySlug: "information-architecture",
    id: "ia-4",
    name: "Product catalogue export.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · 28k SKUs",
    addedBy: "TBN Studio",
    addedAt: "2d ago",
    preview:
      "Full SKU export with departments, categories and trade pricing tiers used to structure the catalogue hierarchy and filters.",
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "wireframes",
    id: "wf-1",
    name: "Information architecture v4.pdf",
    kind: "document",
    meta: "PDF · 168 KB",
    addedBy: "Vanessa P.",
    addedAt: "1d ago",
    preview:
      "Approved navigation and content structure that the wireframe screens and flows are built against.",
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "wireframes",
    id: "wf-2",
    name: "Sitemap v2.pdf",
    kind: "document",
    meta: "PDF · 142 KB",
    addedBy: "Vanessa P.",
    addedAt: "1d ago",
    preview:
      "Page inventory and hierarchy used to confirm which screens the wireframe set needs to cover.",
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "wireframes",
    id: "wf-3",
    name: "Prioritised user journeys.pdf",
    kind: "document",
    meta: "PDF · 96 KB",
    addedBy: "Tom Sawyer",
    addedAt: "1d ago",
    preview:
      "Reorder, account pricing and branch-stock journeys that anchor the wireframe layouts and content priority.",
  },
  {
    projectId: "northwind",
    phaseSlug: "ux-ui-design",
    activitySlug: "wireframes",
    id: "wf-4",
    name: "Wireframe review notes.txt",
    kind: "transcript",
    meta: "Transcript · 34 min",
    addedBy: "Vanessa P.",
    addedAt: "6h ago",
    preview:
      "First review of the wireframes — adjustments flagged for catalogue pricing visibility, mobile stock and inline approval status.",
  },
  {
    projectId: "northwind",
    phaseSlug: "build-handoff",
    activitySlug: "statement-of-work-sow",
    id: "sow-1",
    name: "Discovery roadmap v3.pdf",
    kind: "document",
    meta: "PDF · 156 KB",
    addedBy: "Tom Sawyer",
    addedAt: "2d ago",
    preview:
      "Approved roadmap horizons and epics used to define the scope, deliverables and milestones in the Statement of Work.",
  },
  {
    projectId: "northwind",
    phaseSlug: "build-handoff",
    activitySlug: "statement-of-work-sow",
    id: "sow-2",
    name: "High-fidelity prototype v5.pdf",
    kind: "document",
    meta: "PDF · 2.1 MB",
    addedBy: "Vanessa P.",
    addedAt: "1d ago",
    preview:
      "Validated prototype of the priority journeys that the build scope and acceptance criteria are derived from.",
  },
  {
    projectId: "northwind",
    phaseSlug: "build-handoff",
    activitySlug: "statement-of-work-sow",
    id: "sow-3",
    name: "Developer handoff pack.pdf",
    kind: "document",
    meta: "PDF · 1.4 MB",
    addedBy: "TBN Studio",
    addedAt: "1d ago",
    preview:
      "Component specs, environment configuration and integration notes that inform the build scope and deliverables.",
  },
  {
    projectId: "northwind",
    phaseSlug: "build-handoff",
    activitySlug: "statement-of-work-sow",
    id: "sow-4",
    name: "Effort estimates.xlsx",
    kind: "spreadsheet",
    meta: "Spreadsheet · per-role hours",
    addedBy: "Daniel R.",
    addedAt: "1d ago",
    preview:
      "Per-role build estimates used to size milestones and the fixed-scope commercials in the Statement of Work.",
  },
  {
    projectId: "northwind",
    phaseSlug: "build-handoff",
    activitySlug: "statement-of-work-sow",
    id: "sow-5",
    name: "Master services agreement.pdf",
    kind: "document",
    meta: "PDF · 312 KB",
    addedBy: "Tom Sawyer",
    addedAt: "3d ago",
    preview:
      "Existing MSA between TBN and Northwind that governs the payment terms, change control and acceptance referenced by the SoW.",
  },
];

export function getSourceArtifacts(
  projectId: string,
  phaseSlug: string,
  activitySlug: string
): SourceArtifact[] {
  return SOURCE_ARTIFACTS.filter(
    (artifact) =>
      artifact.projectId === projectId &&
      artifact.phaseSlug === phaseSlug &&
      artifact.activitySlug === activitySlug
  );
}

/** A reference to a specific activity within a phase. */
export interface ActivityRef {
  phaseSlug: string;
  phaseLabel: string;
  phaseTitle: string;
  activitySlug: string;
  activityLabel: string;
}

/**
 * A single, de-duplicated piece of data in a project, with the activity that
 * generated it (if any) and every activity that uses it as a source.
 */
export interface ProjectDataItem {
  /** Stable id derived from the normalised file name. */
  id: string;
  name: string;
  kind: SourceArtifactKind;
  meta: string;
  preview: string;
  addedBy: string;
  addedAt: string;
  /** Activity that produces this document, if it is a generated output. */
  generatedBy?: ActivityRef;
  /** Activities that consume this document as a source artifact. */
  usedIn: ActivityRef[];
  /** How relevant this document is to the project, as a 0–100 score. */
  relevance: number;
  /**
   * Names of the artifacts (activity deliverables) that use or mention this
   * document — its generator plus every consuming activity, de-duplicated.
   */
  usingArtifacts: string[];
  /**
   * Comments left on activities that use or generate this document, surfaced so
   * the relevance rationale can point at where it is being discussed.
   */
  mentioningComments: { author: string; activityLabel: string; body: string }[];
}

/**
 * Maps a generated document name to the activity that produces it. Keys are
 * lowercase substrings matched against the artifact name; the first match wins.
 */
const GENERATED_DOCUMENT_SOURCES: { match: string; phaseSlug: string; activitySlug: string }[] = [
  { match: "briefing summary", phaseSlug: "discovery-and-research", activitySlug: "briefing" },
  { match: "context sheets", phaseSlug: "discovery-and-research", activitySlug: "context-sheets" },
  { match: "information architecture", phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture" },
  { match: "roadmap", phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap" },
  { match: "wireframe", phaseSlug: "ux-ui-design", activitySlug: "wireframes" },
  { match: "prototype", phaseSlug: "ux-ui-design", activitySlug: "wireframes" },
];

function toActivityRef(phaseSlug: string, activitySlug: string): ActivityRef | undefined {
  const resolved = getUxUiActivity(phaseSlug, activitySlug);
  if (!resolved) return undefined;
  return {
    phaseSlug,
    phaseLabel: resolved.phase.title,
    phaseTitle: resolved.phase.title,
    activitySlug,
    activityLabel: resolved.activity.label,
  };
}

/** Normalises a file name into a stable grouping key. */
function dataItemKey(name: string): string {
  return name.trim().toLowerCase();
}

/**
 * Aggregates every source artifact in a project into a de-duplicated list of
 * data items, resolving where each document is used and what generated it.
 */
export function getProjectDataItems(projectId: string): ProjectDataItem[] {
  const projectKeys = getProjectActivityKeys(projectId);
  const byKey = new Map<string, ProjectDataItem>();

  const projectArtifacts = SOURCE_ARTIFACTS.filter(
    (artifact) =>
      artifact.projectId === projectId &&
      projectKeys.has(activityKey(artifact.phaseSlug, artifact.activitySlug))
  );

  for (const artifact of projectArtifacts) {
    const key = dataItemKey(artifact.name);
    const usedInRef = toActivityRef(artifact.phaseSlug, artifact.activitySlug);

    let item = byKey.get(key);
    if (!item) {
      const lower = key;
      const generatedSource = GENERATED_DOCUMENT_SOURCES.find((source) =>
        lower.includes(source.match)
      );
      const generatedBy = generatedSource
        ? toActivityRef(generatedSource.phaseSlug, generatedSource.activitySlug)
        : undefined;

      item = {
        id: key.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
        name: artifact.name,
        kind: artifact.kind,
        meta: artifact.meta,
        preview: artifact.preview,
        addedBy: artifact.addedBy,
        addedAt: artifact.addedAt,
        // Only treat as generated when the producing activity is in this project
        // and is not the same activity that is consuming it as a source.
        generatedBy:
          generatedSource &&
          projectKeys.has(activityKey(generatedSource.phaseSlug, generatedSource.activitySlug))
            ? generatedBy
            : undefined,
        usedIn: [],
        relevance: 0,
        usingArtifacts: [],
        mentioningComments: [],
      };
      byKey.set(key, item);
    }

    if (
      usedInRef &&
      // A document is not "used in" the same activity that generates it.
      !(
        item.generatedBy &&
        item.generatedBy.phaseSlug === usedInRef.phaseSlug &&
        item.generatedBy.activitySlug === usedInRef.activitySlug
      ) &&
      !item.usedIn.some(
        (ref) =>
          ref.phaseSlug === usedInRef.phaseSlug &&
          ref.activitySlug === usedInRef.activitySlug
      )
    ) {
      item.usedIn.push(usedInRef);
    }
  }

  const items = Array.from(byKey.values());
  for (const item of items) {
    // Every activity that touches this document: its generator plus consumers.
    const touchingActivities = [
      ...(item.generatedBy ? [item.generatedBy] : []),
      ...item.usedIn,
    ];

    item.usingArtifacts = Array.from(
      new Set(touchingActivities.map((ref) => `${ref.activityLabel} summary`))
    );

    item.mentioningComments = touchingActivities.flatMap((ref) =>
      ACTIVITY_COMMENTS.filter(
        (comment) =>
          comment.projectId === projectId &&
          comment.phaseSlug === ref.phaseSlug &&
          comment.activitySlug === ref.activitySlug
      ).map((comment) => ({
        author: comment.author,
        activityLabel: ref.activityLabel,
        body: comment.body,
      }))
    );

    item.relevance = dataItemRelevance(item);
  }
  return items;
}

/**
 * Deterministic 0–100 relevance score for a data item. Documents that are used
 * across more activities score higher; a stable per-item jitter keeps the dials
 * varied without being random between renders.
 */
function dataItemRelevance(item: ProjectDataItem): number {
  let hash = 0;
  for (let index = 0; index < item.id.length; index += 1) {
    hash = (hash * 31 + item.id.charCodeAt(index)) | 0;
  }
  const jitter = Math.abs(hash) % 18; // 0–17
  const usageBoost = Math.min(item.usedIn.length, 4) * 12; // up to +48
  const base = item.generatedBy ? 58 : 48;
  return Math.max(0, Math.min(100, base + usageBoost + jitter));
}

/**
 * Rough recency score for a human "addedAt" / "updated" label so we can flag
 * data that has been shared recently. Lower = more recent. Unknown labels are
 * treated as old so they don't trigger false "needs update" prompts.
 */
function recencyScore(label: string): number {
  const value = label.trim().toLowerCase();
  if (value === "just now" || value === "today") return 0;
  if (value === "yesterday") return 1;

  const match = value.match(/^(\d+)\s*(h|hour|hours|d|day|days|w|week|weeks)\s*ago$/);
  if (!match) return Number.POSITIVE_INFINITY;

  const amount = Number(match[1]);
  const unit = match[2];
  if (unit.startsWith("h")) return amount / 24;
  if (unit.startsWith("d")) return amount;
  return amount * 7;
}

/** Data shared within roughly the last few days counts as "new" information. */
const RECENT_DATA_THRESHOLD_DAYS = 3;

/** A generated artifact that may be out of date because of newly shared data. */
export interface ArtifactUpdate {
  /** The activity that owns the affected artifacts. */
  activity: ActivityRef;
  /** Current latest version of the activity document, if one exists. */
  currentVersion?: ActivityDocumentVersion;
  /** Named artifacts produced by this activity. */
  artifacts: string[];
  /** The recently shared data items that feed into this activity. */
  triggeredBy: { id: string; name: string; kind: SourceArtifactKind; addedBy: string; addedAt: string }[];
}

/**
 * Detects generated artifacts that may no longer match the project because new
 * information has been shared into activities that feed them. Returns one entry
 * per downstream activity whose source data changed recently, newest first.
 */
export function getArtifactUpdates(projectId: string): ArtifactUpdate[] {
  const items = getProjectDataItems(projectId);

  const recent = items.filter(
    (item) => recencyScore(item.addedAt) <= RECENT_DATA_THRESHOLD_DAYS
  );

  // Group recent data by each downstream activity it is used in.
  const byActivity = new Map<string, ArtifactUpdate>();

  for (const item of recent) {
    for (const ref of item.usedIn) {
      const key = activityKey(ref.phaseSlug, ref.activitySlug);
      let update = byActivity.get(key);

      if (!update) {
        const versions = getActivityDocumentVersions(
          projectId,
          ref.phaseSlug,
          ref.activitySlug,
          ref.activityLabel
        );
        const model = TBNOS_ACTIVITY_MODELS.find(
          (m) => m.phaseSlug === ref.phaseSlug && m.activitySlug === ref.activitySlug
        );

        update = {
          activity: ref,
          currentVersion: versions[0],
          artifacts: model?.artifacts ?? [`${ref.activityLabel} summary`],
          triggeredBy: [],
        };
        byActivity.set(key, update);
      }

      update.triggeredBy.push({
        id: item.id,
        name: item.name,
        kind: item.kind,
        addedBy: item.addedBy,
        addedAt: item.addedAt,
      });
    }
  }

  return Array.from(byActivity.values()).sort((a, b) => {
    const aScore = Math.min(...a.triggeredBy.map((t) => recencyScore(t.addedAt)));
    const bScore = Math.min(...b.triggeredBy.map((t) => recencyScore(t.addedAt)));
    return aScore - bScore;
  });
}

export interface WorkflowArtifact {
  phaseSlug: string;
  phaseLabel: string;
  activitySlug: string;
  activityLabel: string;
  version: ActivityDocumentVersion;
  artifacts: string[];
}

/** Latest document version + artifacts for every active activity in the project. */
export function getLatestActivityArtifacts(projectId: string): WorkflowArtifact[] {
  const result: WorkflowArtifact[] = [];
  const projectKeys = getProjectActivityKeys(projectId);

  for (const phase of UXUI_PHASES) {
    for (const activity of phase.activities) {
      if (!projectKeys.has(`${phase.slug}:${activity.slug}`)) continue;

      const versions = getActivityDocumentVersions(
        projectId,
        phase.slug,
        activity.slug,
        activity.label
      );
      const latest = versions[0];
      if (!latest) continue;

      const model = TBNOS_ACTIVITY_MODELS.find(
        (item) => item.phaseSlug === phase.slug && item.activitySlug === activity.slug
      );

      result.push({
        phaseSlug: phase.slug,
        phaseLabel: phase.title,
        activitySlug: activity.slug,
        activityLabel: activity.label,
        version: latest,
        artifacts: model?.artifacts ?? [`${activity.label} summary`],
      });
    }
  }

  return result;
}

export function getActivityComments(
  projectId: string,
  phaseSlug: string,
  activitySlug: string,
  activityLabel: string,
  versions: ActivityDocumentVersion[]
): ActivityComment[] {
  const seededComments = ACTIVITY_COMMENTS.filter(
    (comment) =>
      comment.projectId === projectId &&
      comment.phaseSlug === phaseSlug &&
      comment.activitySlug === activitySlug
  );
  const commentedVersions = new Set(seededComments.map((comment) => comment.documentVersion));
  const generatedComments = versions
    .filter((version) => !commentedVersions.has(version.version))
    .map((version, index) => ({
      projectId,
      phaseSlug,
      activitySlug,
      documentVersion: version.version,
      author: index === 0 ? "Tom Sawyer" : "Vanessa P.",
      initials: index === 0 ? "TS" : "VP",
      role: index === 0 ? "TBN Admin" : "TBN Editor",
      createdAt: index === 0 ? "Today" : version.updated,
      body:
        index === 0
          ? `Please review ${activityLabel.toLowerCase()} ${version.version} before this becomes the approved source for the next workflow step.`
          : `This ${version.version} draft helped shape the current ${activityLabel.toLowerCase()} direction and should stay available for comparison.`,
      resolved: version.status === "done",
    }));

  return [...seededComments, ...generatedComments];
}

export function getTbnosActivityModel(
  phaseSlug: string,
  activitySlug: string,
  projectId?: string
): {
  inherited: TbnosActivityModel;
  override?: ProjectActivityModelOverride;
  resolved: TbnosActivityModel;
} | undefined {
  const inherited = TBNOS_ACTIVITY_MODELS.find(
    (model) => model.phaseSlug === phaseSlug && model.activitySlug === activitySlug
  );

  if (!inherited) {
    return undefined;
  }

  const override = PROJECT_ACTIVITY_MODEL_OVERRIDES.find(
    (item) =>
      item.projectId === projectId &&
      item.phaseSlug === phaseSlug &&
      item.activitySlug === activitySlug
  );

  return {
    inherited,
    override,
    resolved: {
      ...inherited,
      artifacts: override?.artifacts ?? inherited.artifacts,
      skillMd: override?.skillMd ?? inherited.skillMd,
      agentMd: override?.agentMd ?? inherited.agentMd,
    },
  };
}

export const TBNOS_WORKFLOWS: TbnosWorkflow[] = [
  {
    id: "lean-discovery",
    name: "Lean discovery",
    description: "A lightweight workflow for small projects that need fast context, IA and handoff.",
    complexity: "Basic",
    effort: {
      points: 18,
      estimatedDays: "3-5 days",
      pricingTier: "Low",
      billingNote: "Suitable for fixed-fee discovery or starter packages.",
    },
    owner: "TBN Admin",
    updated: "Today",
    steps: [
      { phaseSlug: "discovery-and-research", activitySlug: "briefing", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "context-sheets", required: true },
      { phaseSlug: "definition-and-prioritisation", activitySlug: "personas", required: true },
      { phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture", required: true },
      { phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "wireframes", required: true },
      { phaseSlug: "build-handoff", activitySlug: "statement-of-work-sow", required: true },
    ],
    connections: [
      {
        from: { phaseSlug: "discovery-and-research", activitySlug: "briefing" },
        to: [
          { phaseSlug: "discovery-and-research", activitySlug: "context-sheets" },
          { phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture" },
        ],
      },
      {
        from: { phaseSlug: "discovery-and-research", activitySlug: "context-sheets" },
        to: [
          { phaseSlug: "definition-and-prioritisation", activitySlug: "personas" },
          { phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture" },
          { phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap" },
        ],
      },
      {
        from: { phaseSlug: "definition-and-prioritisation", activitySlug: "personas" },
        to: [{ phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture" }],
      },
      {
        from: { phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture" },
        to: [{ phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap" }],
      },
      {
        from: { phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap" },
        to: [{ phaseSlug: "ux-ui-design", activitySlug: "wireframes" }],
      },
      {
        from: { phaseSlug: "ux-ui-design", activitySlug: "wireframes" },
        to: [{ phaseSlug: "build-handoff", activitySlug: "statement-of-work-sow" }],
      },
    ],
  },
  {
    id: "standard-uxui",
    name: "Standard UX/UI programme",
    description: "The default workflow for a complete UX/UI engagement from discovery through design and handoff.",
    complexity: "Standard",
    effort: {
      points: 68,
      estimatedDays: "3-4 weeks",
      pricingTier: "Medium",
      billingNote: "Use as the baseline billable UX/UI programme.",
    },
    owner: "TBN Admin",
    updated: "Today",
    steps: [
      { phaseSlug: "discovery-and-research", activitySlug: "briefing", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "pre-kickoff-stakeholder-survey", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "project-kickoff", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "stakeholder-interviews", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "context-sheets", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "analytics-review", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "content-audit", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "review-of-products-catalogue", required: true },
      { phaseSlug: "discovery-and-research", activitySlug: "sitemap", required: true },
      { phaseSlug: "definition-and-prioritisation", activitySlug: "personas", required: true },
      { phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture", required: true },
      { phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "low-fidelity-prototype", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "brand-foundations", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "design-concept", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "assets-library", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "design-system", required: true },
      { phaseSlug: "ux-ui-design", activitySlug: "high-fidelity-prototype", required: true },
      { phaseSlug: "build-handoff", activitySlug: "developer-handoff-pack", required: true },
      { phaseSlug: "build-handoff", activitySlug: "statement-of-work-sow", required: true },
    ],
    connections: [
      {
        from: { phaseSlug: "discovery-and-research", activitySlug: "briefing" },
        to: [
          { phaseSlug: "discovery-and-research", activitySlug: "pre-kickoff-stakeholder-survey" },
          { phaseSlug: "discovery-and-research", activitySlug: "project-kickoff" },
        ],
      },
      {
        from: { phaseSlug: "discovery-and-research", activitySlug: "project-kickoff" },
        to: [
          { phaseSlug: "discovery-and-research", activitySlug: "stakeholder-interviews" },
          { phaseSlug: "discovery-and-research", activitySlug: "context-sheets" },
        ],
      },
      {
        from: { phaseSlug: "discovery-and-research", activitySlug: "context-sheets" },
        to: [
          { phaseSlug: "discovery-and-research", activitySlug: "analytics-review" },
          { phaseSlug: "discovery-and-research", activitySlug: "content-audit" },
          { phaseSlug: "discovery-and-research", activitySlug: "review-of-products-catalogue" },
        ],
      },
      {
        from: { phaseSlug: "discovery-and-research", activitySlug: "sitemap" },
        to: [
          { phaseSlug: "definition-and-prioritisation", activitySlug: "personas" },
          { phaseSlug: "definition-and-prioritisation", activitySlug: "information-architecture" },
        ],
      },
      {
        from: { phaseSlug: "definition-and-prioritisation", activitySlug: "roadmap" },
        to: [
          { phaseSlug: "ux-ui-design", activitySlug: "low-fidelity-prototype" },
          { phaseSlug: "ux-ui-design", activitySlug: "brand-foundations" },
        ],
      },
      {
        from: { phaseSlug: "ux-ui-design", activitySlug: "design-concept" },
        to: [
          { phaseSlug: "ux-ui-design", activitySlug: "assets-library" },
          { phaseSlug: "ux-ui-design", activitySlug: "design-system" },
          { phaseSlug: "ux-ui-design", activitySlug: "high-fidelity-prototype" },
        ],
      },
      {
        from: { phaseSlug: "ux-ui-design", activitySlug: "high-fidelity-prototype" },
        to: [
          { phaseSlug: "build-handoff", activitySlug: "developer-handoff-pack" },
          { phaseSlug: "build-handoff", activitySlug: "statement-of-work-sow" },
        ],
      },
    ],
  },
  {
    id: "enterprise-discovery",
    name: "Enterprise discovery",
    description: "A richer workflow for complex projects with deeper research, benchmarking and validation.",
    complexity: "Advanced",
    effort: {
      points: 120,
      estimatedDays: "6-8 weeks",
      pricingTier: "High",
      billingNote: "Requires scoped estimate and phased billing.",
    },
    owner: "TBN Admin",
    updated: "Yesterday",
    steps: UXUI_PHASES.flatMap((phase) =>
      phase.activities.map((activity) => ({
        phaseSlug: phase.slug,
        activitySlug: activity.slug,
        required: activity.activeInProject,
      }))
    ),
  },
];

export function getWorkflow(id: string): TbnosWorkflow | undefined {
  return TBNOS_WORKFLOWS.find((workflow) => workflow.id === id);
}

function activityKey(phaseSlug: string, activitySlug: string): string {
  return `${phaseSlug}:${activitySlug}`;
}

/**
 * The set of `"phaseSlug:activitySlug"` keys that belong to a project, derived
 * from the steps of the workflow template the project is assigned to. This is
 * what makes each project's content reflect its own workflow rather than a
 * single global `activeInProject` flag.
 */
export function getProjectActivityKeys(projectId: string): Set<string> {
  const project = PROJECTS.find((p) => p.id === projectId);
  const workflow = project ? getWorkflow(project.workflowId) : undefined;

  if (!workflow) {
    // Fallback: keep the legacy globally-active activities.
    return new Set(
      UXUI_PHASES.flatMap((phase) =>
        phase.activities
          .filter((activity) => activity.activeInProject)
          .map((activity) => activityKey(phase.slug, activity.slug))
      )
    );
  }

  return new Set(
    workflow.steps.map((step) => activityKey(step.phaseSlug, step.activitySlug))
  );
}

/** Whether a given activity is part of the project's assigned workflow. */
export function isActivityInProject(
  projectId: string,
  phaseSlug: string,
  activitySlug: string
): boolean {
  return getProjectActivityKeys(projectId).has(activityKey(phaseSlug, activitySlug));
}

/** Activities of a phase that are part of the project's assigned workflow. */
export function getProjectPhaseActivities(
  projectId: string,
  phase: UxUiPhase
): UxUiActivity[] {
  const keys = getProjectActivityKeys(projectId);
  return phase.activities.filter((activity) =>
    keys.has(activityKey(phase.slug, activity.slug))
  );
}

export function getWorkflowConnections(workflow: TbnosWorkflow): TbnosWorkflowConnection[] {
  if (workflow.connections?.length) {
    return workflow.connections.flatMap((connection) => {
      const fromActivity =
        getUxUiActivity(connection.from.phaseSlug, connection.from.activitySlug)?.activity.label ??
        connection.from.activitySlug;

      return connection.to.map((to) => {
        const toActivity = getUxUiActivity(to.phaseSlug, to.activitySlug)?.activity.label ?? to.activitySlug;

        return {
          from: {
            phaseSlug: connection.from.phaseSlug,
            activitySlug: connection.from.activitySlug,
            required: true,
          },
          to: {
            phaseSlug: to.phaseSlug,
            activitySlug: to.activitySlug,
            required: true,
          },
          instruction:
            connection.instruction ??
            `When ${fromActivity} is complete, pass its approved summary, evidence notes, decisions and open questions into ${toActivity}. The receiving agent must respect unresolved assumptions and request approval before generating final artifacts.`,
        };
      });
    });
  }

  return workflow.steps.slice(0, -1).map((from, index) => {
    const to = workflow.steps[index + 1];
    const fromActivity = getUxUiActivity(from.phaseSlug, from.activitySlug)?.activity.label ?? from.activitySlug;
    const toActivity = getUxUiActivity(to.phaseSlug, to.activitySlug)?.activity.label ?? to.activitySlug;

    return {
      from,
      to,
      instruction: `When ${fromActivity} is complete, pass its approved summary, evidence notes, decisions and open questions into ${toActivity}. The receiving agent must respect unresolved assumptions and request approval before generating final artifacts.`,
    };
  });
}

export const PEOPLE: Person[] = [
  {
    name: "Tom Sawyer",
    initials: "TS",
    role: "TBN Admin",
    org: "TBN Studio",
    organizationId: "tbn",
    status: "Active",
  },
  {
    name: "Max (CTO)",
    initials: "MX",
    role: "TBN Admin",
    org: "TBN Studio",
    organizationId: "tbn",
    status: "Active",
  },
  {
    name: "Vanessa P.",
    initials: "VP",
    role: "TBN Editor",
    org: "TBN Studio",
    organizationId: "tbn",
    status: "Active",
  },
  {
    name: "Daniel R.",
    initials: "DR",
    role: "TBN Editor",
    org: "TBN Studio",
    organizationId: "tbn",
    status: "Active",
  },
  {
    name: "Dana Keller",
    initials: "DK",
    role: "Client Admin",
    org: "Northwind Traders",
    organizationId: "northwind",
    status: "Active",
  },
  {
    name: "Raj T.",
    initials: "RT",
    role: "Client Member",
    org: "Acme Wholesale",
    organizationId: "acme",
    status: "Invited",
  },
];

export interface ActivityItem {
  who: string;
  text: string;
  meta: string;
}

export const ACTIVITY: ActivityItem[] = [
  { who: "Vanessa", text: "approved 6 UX/UI phase updates on Northwind", meta: "2 hours ago · Framing" },
  { who: "You", text: "uploaded a kickoff transcript to Acme", meta: "1 day ago · New Data" },
  { who: "Max", text: "validated the high-fidelity prototype stack on Northwind", meta: "1 day ago · Structure" },
  { who: "Meridian", text: "completed final handoff review", meta: "1 week ago · Handoff" },
];

export interface FeatureFlag {
  name: string;
  description: string;
  state: "on" | "off" | "client";
  later?: boolean;
}

export interface LlmModelOption {
  id: string;
  name: string;
  note?: string;
}

export interface LlmProvider {
  id: string;
  name: string;
  vendor: string;
  description: string;
  enabled: boolean;
  models: LlmModelOption[];
}

// Which LLM families/models are available to power activity models and workflows.
// Toggled in Admin → AI Models; the Models page reads the enabled set.
export const LLM_PROVIDERS: LlmProvider[] = [
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    description: "Strong long-context reasoning and document analysis.",
    enabled: true,
    models: [
      { id: "claude-opus-4", name: "Claude Opus 4", note: "Most capable" },
      { id: "claude-sonnet-4", name: "Claude Sonnet 4", note: "Balanced" },
      { id: "claude-haiku-3-5", name: "Claude Haiku 3.5", note: "Fast" },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    description: "General-purpose generation with broad tool support.",
    enabled: true,
    models: [
      { id: "gpt-4o", name: "GPT-4o", note: "Multimodal" },
      { id: "gpt-4-1", name: "GPT-4.1" },
      { id: "o3", name: "o3", note: "Reasoning" },
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    vendor: "Google",
    description: "Large context windows and native multimodal input.",
    enabled: true,
    models: [
      { id: "gemini-2-5-pro", name: "Gemini 2.5 Pro", note: "Most capable" },
      { id: "gemini-2-5-flash", name: "Gemini 2.5 Flash", note: "Fast" },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    vendor: "DeepSeek",
    description: "Cost-efficient open models with strong reasoning.",
    enabled: false,
    models: [
      { id: "deepseek-v3", name: "DeepSeek-V3" },
      { id: "deepseek-r1", name: "DeepSeek-R1", note: "Reasoning" },
    ],
  },
  {
    id: "grok",
    name: "Grok",
    vendor: "xAI",
    description: "Real-time aware model from xAI.",
    enabled: false,
    models: [
      { id: "grok-4", name: "Grok 4" },
      { id: "grok-3-mini", name: "Grok 3 Mini", note: "Fast" },
    ],
  },
];

// The model assigned by default when none is chosen.
export const DEFAULT_LLM_MODEL_ID = "claude-sonnet-4";

export function getLlmModelLabel(modelId: string): string | undefined {
  for (const provider of LLM_PROVIDERS) {
    const model = provider.models.find((m) => m.id === modelId);
    if (model) return `${provider.name} · ${model.name}`;
  }
  return undefined;
}

export const FEATURE_FLAGS: FeatureFlag[] = [
  { name: "Framing", description: "Briefing, research inputs, audits and synthesis", state: "on" },
  { name: "Behaviour", description: "Personas, jobs, flows, IA and roadmap", state: "on" },
  { name: "Customer surveys", description: "Survey input, debriefing and usability findings", state: "client" },
  { name: "Structure", description: "Wireframes, design concept, UI kit and high-fidelity prototype", state: "on" },
  { name: "Handoff", description: "Developer pack, SoW and final client review", state: "on" },
  { name: "Connectors", description: "Drive, Slack, Jira · post-MVP", state: "off", later: true },
];

// ---------------------------------------------------------------------------
// Billing: seat pricing, per-customer usage statistics and payment history
// ---------------------------------------------------------------------------

export type PlanTier = "Solo" | "Business" | "Enterprise";

export interface SeatPlanPrice {
  tier: PlanTier;
  /** Price billed per seat, per month, in the platform currency. */
  pricePerSeat: number;
  /** Optional minimum number of seats billed on this plan. */
  minSeats: number;
  /** Whether the plan offers a free trial period before billing begins. */
  trialEnabled: boolean;
  /** Length of the trial period in days (applies when trialEnabled is true). */
  trialDays: number;
}

export interface SeatPricing {
  currency: string;
  /** Billing cadence the per-seat price applies to. */
  cadence: "month";
  plans: SeatPlanPrice[];
}

/**
 * The seat pricing the platform charges customers. This is the single source
 * of truth a system admin edits on the Pricing page; Finances and Customers
 * derive expected charges from it.
 */
export const SEAT_PRICING: SeatPricing = {
  currency: "AUD",
  cadence: "month",
  plans: [
    { tier: "Solo", pricePerSeat: 39, minSeats: 1, trialEnabled: true, trialDays: 14 },
    { tier: "Business", pricePerSeat: 59, minSeats: 3, trialEnabled: true, trialDays: 14 },
    { tier: "Enterprise", pricePerSeat: 89, minSeats: 10, trialEnabled: false, trialDays: 30 },
  ],
};

export function getSeatPlanPrice(tier: string): SeatPlanPrice | undefined {
  return SEAT_PRICING.plans.find((plan) => plan.tier === tier);
}

export function getSeatPriceForOrganization(organizationId: string): number {
  const organization = getOrganization(organizationId);
  return getSeatPlanPrice(organization.plan)?.pricePerSeat ?? 0;
}

export interface CustomerUsageStats {
  organizationId: string;
  /** Active editor/viewer sessions in the trailing 30 days. */
  activeUsers30d: number;
  /** Total signed-in sessions in the trailing 30 days. */
  sessions30d: number;
  /** AI generations (documents, versions) run in the trailing 30 days. */
  generations30d: number;
  /** Projects with activity in the trailing 30 days. */
  activeProjects: number;
  /** Storage consumed across artifacts and uploads, in gigabytes. */
  storageGb: number;
  /** ISO-ish label for the last recorded activity. */
  lastActive: string;
}

export const CUSTOMER_USAGE: CustomerUsageStats[] = [
  {
    organizationId: "northwind",
    activeUsers30d: 2,
    sessions30d: 148,
    generations30d: 64,
    activeProjects: 1,
    storageGb: 3.2,
    lastActive: "2h ago",
  },
  {
    organizationId: "acme",
    activeUsers30d: 1,
    sessions30d: 22,
    generations30d: 9,
    activeProjects: 1,
    storageGb: 0.6,
    lastActive: "1d ago",
  },
  {
    organizationId: "brightvale",
    activeUsers30d: 1,
    sessions30d: 73,
    generations30d: 28,
    activeProjects: 1,
    storageGb: 1.4,
    lastActive: "3d ago",
  },
  {
    organizationId: "meridian",
    activeUsers30d: 0,
    sessions30d: 5,
    generations30d: 0,
    activeProjects: 0,
    storageGb: 2.1,
    lastActive: "1w ago",
  },
];

export function getCustomerUsage(organizationId: string): CustomerUsageStats | undefined {
  return CUSTOMER_USAGE.find((usage) => usage.organizationId === organizationId);
}

export type TransactionStatus = "paid" | "pending" | "failed" | "refunded";

export interface Transaction {
  id: string;
  organizationId: string;
  /** Billing period this charge covers, e.g. "2026-05". */
  period: string;
  /** Human label for the period, e.g. "May 2026". */
  periodLabel: string;
  /** Date the charge was issued. */
  date: string;
  /** Plan tier billed for the period. */
  plan: PlanTier;
  /** Number of seats billed in the period. */
  seats: number;
  /** Price per seat applied at the time of billing. */
  pricePerSeat: number;
  /** Total amount = seats * pricePerSeat. */
  amount: number;
  currency: string;
  status: TransactionStatus;
  /** Stripe-style invoice reference. */
  invoiceId: string;
}

function buildTransaction(
  organizationId: string,
  period: string,
  periodLabel: string,
  date: string,
  plan: PlanTier,
  seats: number,
  status: TransactionStatus
): Transaction {
  const pricePerSeat = getSeatPlanPrice(plan)?.pricePerSeat ?? 0;
  return {
    id: `txn-${organizationId}-${period}`,
    organizationId,
    period,
    periodLabel,
    date,
    plan,
    seats,
    pricePerSeat,
    amount: seats * pricePerSeat,
    currency: SEAT_PRICING.currency,
    status,
    invoiceId: `in_${organizationId}_${period.replace("-", "")}`,
  };
}

export const TRANSACTIONS: Transaction[] = [
  buildTransaction("northwind", "2026-05", "May 2026", "1 May 2026", "Business", 2, "paid"),
  buildTransaction("northwind", "2026-04", "Apr 2026", "1 Apr 2026", "Business", 2, "paid"),
  buildTransaction("northwind", "2026-03", "Mar 2026", "1 Mar 2026", "Business", 1, "paid"),
  buildTransaction("brightvale", "2026-05", "May 2026", "1 May 2026", "Business", 1, "paid"),
  buildTransaction("brightvale", "2026-04", "Apr 2026", "1 Apr 2026", "Business", 1, "paid"),
  buildTransaction("brightvale", "2026-03", "Mar 2026", "1 Mar 2026", "Business", 1, "paid"),
  buildTransaction("acme", "2026-05", "May 2026", "1 May 2026", "Solo", 1, "pending"),
  buildTransaction("acme", "2026-04", "Apr 2026", "1 Apr 2026", "Solo", 1, "paid"),
  buildTransaction("meridian", "2026-05", "May 2026", "1 May 2026", "Enterprise", 1, "failed"),
  buildTransaction("meridian", "2026-04", "Apr 2026", "1 Apr 2026", "Enterprise", 1, "paid"),
  buildTransaction("meridian", "2026-03", "Mar 2026", "1 Mar 2026", "Enterprise", 1, "refunded"),
];

export function getOrganizationTransactions(organizationId: string): Transaction[] {
  return TRANSACTIONS.filter((txn) => txn.organizationId === organizationId);
}

/** Customers are every organization that is billed (i.e. not the operator). */
export function getCustomerOrganizations(): Organization[] {
  return ORGANIZATIONS.filter((organization) => organization.kind === "customer");
}

export function formatCurrency(amount: number, currency = SEAT_PRICING.currency): string {
  return `$${amount.toLocaleString("en-AU", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} ${currency}`;
}
