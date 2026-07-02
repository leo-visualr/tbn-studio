/**
 * Meridian Kitchenware personas — the single source of truth shared by the
 * Personas document and the User Journeys document, so every journey is tied
 * to a real persona record by id.
 *
 * Meridian (Meridian Homewares Ltd) is a New Zealand direct-to-consumer
 * kitchenware retailer with a trade path for chefs and fit-out buyers, so the
 * personas span first-time retail shoppers, loyal enthusiasts and trade buyers.
 */

export type PersonaDetailKind =
  | "goals"
  | "context"
  | "frustrations"
  | "implications";

export type PersonaDetail = {
  kind: PersonaDetailKind;
  label: string;
  text: string;
};

export type MeridianPersona = {
  id: string;
  name: string;
  /** Short role line, e.g. "Home cook · first-time visitor". */
  role: string;
  /** Two-letter initials, used as the avatar fallback. */
  initials: string;
  /** Portrait image served from /public. */
  image: string;
  /** Retail or trade audience, used to group and badge journeys. */
  audience: "Retail" | "Trade";
  /** Design priority (P1 first). */
  priority: number;
  /** Brand-accent hex used for the persona's avatar and accents. */
  accent: string;
  /** First-person headline quote. */
  quote: string;
  summary: string;
  details: PersonaDetail[];
  tags: string[];
};

export const MERIDIAN_PERSONAS: MeridianPersona[] = [
  {
    id: "hannah",
    name: "Hannah",
    role: "Home cook · first-time visitor",
    initials: "HM",
    image: "/personas/persona-hannah.png",
    audience: "Retail",
    priority: 1,
    accent: "#B07B3E",
    quote:
      "I saw this on a friend's stovetop. Help me buy the right one and get it there in time.",
    summary:
      "A home cook who discovers Meridian through social and word of mouth. She arrives on mobile with a specific piece in mind and a gifting deadline, and has no account yet.",
    details: [
      {
        kind: "goals",
        label: "Goals",
        text: "Find the exact piece she saw, trust the price, and be sure it arrives before the occasion.",
      },
      {
        kind: "context",
        label: "Context",
        text: "First visit, on a phone, arriving from an Instagram or Pinterest link with no Meridian account.",
      },
      {
        kind: "frustrations",
        label: "Frustrations",
        text: "Being forced to create an account to check out, and vague delivery dates near a deadline.",
      },
      {
        kind: "implications",
        label: "Design implications",
        text: "Continuous social-to-product handoff, guest checkout, and a named delivery date with gift options in the cart.",
      },
    ],
    tags: ["First purchase", "Mobile-first", "Gifting"],
  },
  {
    id: "theo",
    name: "Theo",
    role: "Enthusiast cook · returning customer",
    initials: "TR",
    image: "/personas/persona-theo.png",
    audience: "Retail",
    priority: 2,
    accent: "#4E7C4A",
    quote:
      "I already own half the range. Let me reorder fast and show me what coordinates with it.",
    summary:
      "A loyal enthusiast who owns several Meridian pieces and returns to replace consumables and complete sets. He signs in on desktop and expects his details and history ready.",
    details: [
      {
        kind: "goals",
        label: "Goals",
        text: "Reorder known items quickly and discover pieces that coordinate with what he owns.",
      },
      {
        kind: "context",
        label: "Context",
        text: "Returning, signed-in, mostly on desktop, with saved address and payment on file.",
      },
      {
        kind: "frustrations",
        label: "Frustrations",
        text: "Hunting through the catalogue to find past purchases, and generic recommendations that ignore what he already has.",
      },
      {
        kind: "implications",
        label: "Design implications",
        text: "'Buy again' on the account home, ownership-aware recommendations, express checkout from saved details, and visible loyalty progress.",
      },
    ],
    tags: ["Reorder", "Loyalty", "Cross-sell"],
  },
  {
    id: "mara",
    name: "Mara",
    role: "Café owner · trade buyer",
    initials: "MK",
    image: "/personas/persona-mara.png",
    audience: "Trade",
    priority: 3,
    accent: "#A9721C",
    quote:
      "I need a trade account, trade pricing, and to order in volume on invoice with one contact.",
    summary:
      "A café owner fitting out a new venue who needs commercial-grade cookware and crockery in volume. She wants a trade account, clear lead times, invoice terms and a reliable point of contact.",
    details: [
      {
        kind: "goals",
        label: "Goals",
        text: "Get approved for trade pricing, order in volume with confidence on stock, and pay on invoice with a clean record.",
      },
      {
        kind: "context",
        label: "Context",
        text: "New trade applicant on desktop, buying in bulk against a fit-out budget and timeline.",
      },
      {
        kind: "frustrations",
        label: "Frustrations",
        text: "Silent approval waits, no volume lead times, and being forced onto a credit card instead of invoice terms.",
      },
      {
        kind: "implications",
        label: "Design implications",
        text: "A clear approval SLA, line-level lead times, invoice and PO checkout, saved-list reordering, and a named account contact.",
      },
    ],
    tags: ["Trade account", "Volume", "Invoice"],
  },
];

export function getMeridianPersona(id: string): MeridianPersona | undefined {
  return MERIDIAN_PERSONAS.find((persona) => persona.id === id);
}
