"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Frown, Meh, Smile, Target, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getMeridianPersona, MERIDIAN_PERSONAS } from "@/lib/meridian-personas";

/**
 * Meridian Kitchenware user journeys (customer journey maps).
 *
 * The structure follows the "Customer Journey Map" tool from the Design
 * Thinking Toolbox: each journey is owned by a persona, framed by a scenario
 * and the persona's goals/expectations, then walked across BEFORE / DURING /
 * AFTER phases. Every phase step records the persona's Action, Thinking and
 * Emotion (charted as an emotional curve), and the map closes with the
 * Opportunities surfaced and the Area of responsibility / process owner.
 *
 * Meridian is a New Zealand direct-to-consumer kitchenware retailer
 * (Meridian Homewares Ltd) with a trade path for chefs and fit-out buyers, so
 * the journeys cover both retail shoppers and trade accounts.
 */

// Emotion is scored -2 (frustrated) to +2 (delighted) so the row can be drawn
// as the book's emotional curve.
type Emotion = -2 | -1 | 0 | 1 | 2;

type JourneyStep = {
  /** Short label for the step, e.g. "Discover". */
  action: string;
  /** What the persona does at this step. */
  actionDetail: string;
  /** What the persona is thinking/feeling in their own words. */
  thinking: string;
  emotion: Emotion;
  /** Improvement opportunity surfaced at this step. */
  opportunity: string;
  /** Internal owner responsible for the action/process at this step. */
  owner: string;
};

type Phase = "Before" | "During" | "After";

type Journey = {
  id: string;
  title: string;
  isPrimary?: boolean;
  /** Ties the journey to a shared Meridian persona record by id. */
  personaId: string;
  scenario: string;
  goals: string[];
  steps: { phase: Phase; step: JourneyStep }[];
};

const EMOTION_META: Record<
  Emotion,
  { label: string; dot: string; text: string; pill: string; icon: LucideIcon }
> = {
  [-2]: {
    label: "Frustrated",
    dot: "#E11D48",
    text: "text-rose-700",
    pill: "bg-rose-50 text-rose-700 ring-rose-200",
    icon: Frown,
  },
  [-1]: {
    label: "Uneasy",
    dot: "#D97706",
    text: "text-amber-700",
    pill: "bg-amber-50 text-amber-700 ring-amber-200",
    icon: Frown,
  },
  [0]: {
    label: "Neutral",
    dot: "#9CA3AF",
    text: "text-muted-foreground",
    pill: "bg-muted text-muted-foreground ring-border",
    icon: Meh,
  },
  [1]: {
    label: "Pleased",
    dot: "#059669",
    text: "text-emerald-700",
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    icon: Smile,
  },
  [2]: {
    label: "Delighted",
    dot: "#047857",
    text: "text-emerald-800",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-300",
    icon: Smile,
  },
};

const JOURNEYS: Journey[] = [
  {
    id: "first-purchase",
    title: "First-time gift purchase",
    isPrimary: true,
    personaId: "hannah",
    scenario:
      "Hannah has seen a Meridian cast-iron pan on a friend's stovetop and wants to buy one as a housewarming gift. She arrives from an Instagram link on her phone, with no Meridian account and a delivery deadline in mind.",
    goals: [
      "Find a pan that looks as good as the one she saw, at a price she trusts.",
      "Be confident it will arrive before the housewarming.",
      "Check out quickly without creating an account she does not need.",
    ],
    steps: [
      {
        phase: "Before",
        step: {
          action: "Discover",
          actionDetail:
            "Taps an Instagram product tag and lands on the Meridian product page on mobile.",
          thinking: "“This is the pan I saw. Does it actually come in this colour?”",
          emotion: 1,
          opportunity:
            "Carry the social image and colour selection straight through to the product page so the link feels continuous.",
          owner: "Marketing · Social commerce",
        },
      },
      {
        phase: "Before",
        step: {
          action: "Evaluate",
          actionDetail:
            "Reads reviews, checks materials and compares the two sizes against the price.",
          thinking: "“Is the larger one worth the extra $40? Will it suit a small kitchen?”",
          emotion: 0,
          opportunity:
            "Show a clear size comparison and real customer photos near the buy box, not buried below the fold.",
          owner: "UX · Product detail",
        },
      },
      {
        phase: "During",
        step: {
          action: "Add to cart",
          actionDetail:
            "Selects the colour and size and adds the pan to the cart, then opens the cart drawer.",
          thinking: "“Good. Now will it get there in time and can I add a gift note?”",
          emotion: 1,
          opportunity:
            "Surface the estimated delivery date and a gift-options entry point inside the cart drawer.",
          owner: "UX · Cart",
        },
      },
      {
        phase: "During",
        step: {
          action: "Delivery & gifting",
          actionDetail:
            "Enters the recipient's address, sees the delivery estimate and adds a gift message.",
          thinking: "“Arrives Thursday, that works. I hope the gift note prints nicely.”",
          emotion: 2,
          opportunity:
            "Confirm a named delivery date against the housewarming and offer gift wrap as a single add-on.",
          owner: "Ops · Fulfilment",
        },
      },
      {
        phase: "During",
        step: {
          action: "Guest checkout",
          actionDetail:
            "Pays as a guest with Apple Pay rather than creating a full account.",
          thinking: "“I don't want another login. Just let me pay.”",
          emotion: 1,
          opportunity:
            "Keep guest checkout one tap from the cart and offer account creation only after the order is placed.",
          owner: "UX · Checkout",
        },
      },
      {
        phase: "After",
        step: {
          action: "Confirmation & tracking",
          actionDetail:
            "Receives an order confirmation and a tracking link, and follows the parcel to delivery.",
          thinking: "“It's on the way and I know exactly when it lands. Easy.”",
          emotion: 2,
          opportunity:
            "Use the confirmation moment to introduce care tips and a soft prompt to save details for next time.",
          owner: "CRM · Lifecycle",
        },
      },
      {
        phase: "After",
        step: {
          action: "Post-purchase",
          actionDetail:
            "Gets a follow-up asking how the gift landed and inviting a review.",
          thinking: "“They actually cared whether it arrived well. I'd buy from them again.”",
          emotion: 1,
          opportunity:
            "Time the review request to after estimated delivery and reward the first review with a care guide, not a discount.",
          owner: "CRM · Lifecycle",
        },
      },
    ],
  },
  {
    id: "repeat-retail",
    title: "Returning shopper restock",
    personaId: "theo",
    scenario:
      "Theo owns several Meridian pieces and wants to replace a worn utensil set and add matching storage. He signs in on desktop, expecting his details and past orders to be ready.",
    goals: [
      "Reorder known items without hunting through the catalogue.",
      "See what coordinates with what he already owns.",
      "Use his saved address and payment to check out in seconds.",
    ],
    steps: [
      {
        phase: "Before",
        step: {
          action: "Sign in",
          actionDetail: "Logs in and lands on an account home with recent orders.",
          thinking: "“Show me what I bought last time so I can just repeat it.”",
          emotion: 1,
          opportunity: "Put 'Buy again' on the account home, not three clicks into order history.",
          owner: "UX · Account",
        },
      },
      {
        phase: "Before",
        step: {
          action: "Rediscover",
          actionDetail: "Browses 'Pairs well with' suggestions tied to items he owns.",
          thinking: "“Does the storage range actually match my set?”",
          emotion: 1,
          opportunity: "Base recommendations on owned products and finish, not generic best-sellers.",
          owner: "Merchandising",
        },
      },
      {
        phase: "During",
        step: {
          action: "Reorder",
          actionDetail: "Re-adds the utensil set from history and adds the storage in one cart.",
          thinking: "“Same set, plus the jars. Stock looks fine.”",
          emotion: 2,
          opportunity: "Confirm in-stock status inline so a repeat order never stalls at checkout.",
          owner: "Ops · Inventory",
        },
      },
      {
        phase: "During",
        step: {
          action: "Express checkout",
          actionDetail: "Uses saved address and card to check out without re-entering anything.",
          thinking: "“Two clicks. This is how it should be.”",
          emotion: 2,
          opportunity: "Default to saved details with a clear way to change them, never a blank form.",
          owner: "UX · Checkout",
        },
      },
      {
        phase: "After",
        step: {
          action: "Loyalty",
          actionDetail: "Sees loyalty points applied and a nudge toward the next reward tier.",
          thinking: "“Nice, I'm close to the next perk. Worth coming back.”",
          emotion: 1,
          opportunity: "Make reward progress visible at confirmation, framed around value not points math.",
          owner: "CRM · Loyalty",
        },
      },
    ],
  },
  {
    id: "trade-account",
    title: "Trade account onboarding & first order",
    personaId: "mara",
    scenario:
      "Mara is fitting out a new café and needs commercial-grade cookware and crockery in volume. She wants a trade account with trade pricing, an invoice option and a single contact she can rely on.",
    goals: [
      "Get approved for a trade account and see trade pricing.",
      "Order in volume with confidence on lead times and stock.",
      "Pay on invoice and keep a clean record for her accountant.",
    ],
    steps: [
      {
        phase: "Before",
        step: {
          action: "Apply",
          actionDetail: "Finds the Trade page and submits a trade-account application.",
          thinking: "“How long until I'm approved? I need this fitted out in three weeks.”",
          emotion: -1,
          opportunity: "Set a clear approval SLA on the form and confirm it on submit, not in silence.",
          owner: "Sales · Trade",
        },
      },
      {
        phase: "Before",
        step: {
          action: "Approval",
          actionDetail: "Is approved and sees trade pricing unlock across the catalogue.",
          thinking: "“Good, the prices changed. Now I can actually plan the budget.”",
          emotion: 1,
          opportunity: "Make the pricing change obvious post-approval so trade value is felt immediately.",
          owner: "Sales · Trade",
        },
      },
      {
        phase: "During",
        step: {
          action: "Build the order",
          actionDetail: "Adds commercial lines in bulk, with stock and lead time shown per item.",
          thinking: "“Can they actually supply 24 of these in time?”",
          emotion: 0,
          opportunity: "Show lead time and backorder dates at the line level for volume quantities.",
          owner: "Ops · Inventory",
        },
      },
      {
        phase: "During",
        step: {
          action: "Quote & invoice",
          actionDetail: "Requests a quote, then places the order on invoice terms.",
          thinking: "“I need this on account, not a credit card, with a proper PO.”",
          emotion: 1,
          opportunity: "Let trade place orders on invoice with a PO reference and a downloadable quote.",
          owner: "Finance · AR",
        },
      },
      {
        phase: "After",
        step: {
          action: "Fulfilment",
          actionDetail: "Tracks a partial shipment as some lines ship now and others follow.",
          thinking: "“As long as I know what's coming when, a split delivery is fine.”",
          emotion: 0,
          opportunity: "Show split shipments clearly with a date per line so a partial order keeps confidence.",
          owner: "Ops · Fulfilment",
        },
      },
      {
        phase: "After",
        step: {
          action: "Account management",
          actionDetail: "Reorders staples and reaches her named account contact when needed.",
          thinking: "“One place for reorders and one person to call. That's what keeps me here.”",
          emotion: 2,
          opportunity: "Give trade a saved-list reorder and a named contact surfaced in the account area.",
          owner: "Sales · Trade",
        },
      },
    ],
  },
];

const PHASES: Phase[] = ["Before", "During", "After"];

const AUDIENCE_VARIANT: Record<"Retail" | "Trade", "default" | "secondary"> = {
  Retail: "default",
  Trade: "secondary",
};

/** Maps an emotion score to a vertical position (0% top = best, 100% = worst). */
function emotionToTop(emotion: Emotion): number {
  // +2 → 8%, +1 → 30%, 0 → 50%, -1 → 70%, -2 → 92%
  const map: Record<Emotion, number> = {
    [2]: 8,
    [1]: 30,
    [0]: 50,
    [-1]: 70,
    [-2]: 92,
  };
  return map[emotion];
}

/** Builds a smooth Catmull-Rom-ish path through the points for the curve. */
function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function EmotionCurve({ steps }: { steps: Journey["steps"] }) {
  const points = steps.map((s, i) => {
    const x = steps.length === 1 ? 50 : (i / (steps.length - 1)) * 100;
    const y = emotionToTop(s.step.emotion);
    return { x, y, emotion: s.step.emotion, action: s.step.action, phase: s.phase };
  });

  const line = smoothPath(points);
  const area = `${line} L ${points[points.length - 1].x} 100 L ${points[0].x} 100 Z`;

  return (
    <div>
      <div className="relative h-24 w-full">
        {/* Neutral baseline */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          <defs>
            <linearGradient id="emotion-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.10" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#emotion-area)" className="text-foreground" />
          <path
            d={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="text-foreground/40"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {points.map((p, i) => {
          const FaceIcon = EMOTION_META[p.emotion].icon;
          return (
            <span
              key={i}
              className="absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              title={`${p.action} · ${EMOTION_META[p.emotion].label}`}
            >
              <FaceIcon
                className="size-4"
                style={{ color: EMOTION_META[p.emotion].dot }}
              />
            </span>
          );
        })}
      </div>
      {/* Step axis labels, aligned to the curve points */}
      <div className="relative mt-2 h-4">
        {points.map((p, i) => (
          <span
            key={i}
            className="absolute -translate-x-1/2 truncate text-[10.5px] text-muted-foreground"
            style={{
              left: `${p.x}%`,
              maxWidth: `${90 / points.length}%`,
            }}
          >
            {p.action}
          </span>
        ))}
      </div>
    </div>
  );
}

export function UserJourneysDocument({ projectId }: { projectId?: string }) {
  const [selectedId, setSelectedId] = useState(JOURNEYS[0].id);
  const selected = JOURNEYS.find((j) => j.id === selectedId) ?? JOURNEYS[0];
  const persona = getMeridianPersona(selected.personaId) ?? MERIDIAN_PERSONAS[0];
  const personasHref = projectId
    ? `/projects/${projectId}/foundation/personas`
    : undefined;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_1fr]">
      {/* Journey selector */}
      <nav
        aria-label="User journeys"
        className="flex flex-col gap-1.5 rounded-xl border bg-card p-2"
      >
        <div className="eyebrow px-2 pt-1 pb-1.5 text-muted-foreground">
          {JOURNEYS.length} journeys
        </div>
        {JOURNEYS.map((j) => {
          const isActive = j.id === selected.id;
          return (
            <button
              key={j.id}
              type="button"
              onClick={() => setSelectedId(j.id)}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "group flex w-full flex-col gap-1 rounded-lg border px-3 py-2.5 text-left transition-colors",
                isActive
                  ? "border-[#E2E2E5] bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                  : "border-transparent hover:bg-[#F2F2F3]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "min-w-0 truncate font-serif text-[15px] leading-tight",
                    isActive ? "font-medium text-foreground" : "text-foreground/90"
                  )}
                >
                  {j.title}
                </span>
                <ArrowRight
                  className={cn(
                    "size-3.5 shrink-0 transition-opacity",
                    isActive ? "opacity-70" : "opacity-0 group-hover:opacity-40"
                  )}
                />
              </div>
              <span className="text-[12px] leading-snug text-muted-foreground">
                {getMeridianPersona(j.personaId)?.name ?? "Persona"} ·{" "}
                {getMeridianPersona(j.personaId)?.audience ?? ""}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Journey map canvas */}
      <article className="overflow-hidden rounded-xl border bg-background">
        {/* Persona + scenario + goals (book steps 1–2) */}
        <header className="border-b bg-muted/20 p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant={AUDIENCE_VARIANT[persona.audience]}>{persona.audience}</Badge>
            {selected.isPrimary ? (
              <Badge variant="outline">Primary journey</Badge>
            ) : null}
          </div>
          <div className="flex items-start gap-4">
            <Image
              src={persona.image}
              alt={`Portrait of ${persona.name}`}
              width={48}
              height={48}
              className="size-12 shrink-0 rounded-full object-cover object-top ring-1 ring-foreground/10"
            />
            <div className="min-w-0">
              <h2 className="font-serif text-[22px] font-medium leading-tight">
                {selected.title}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] text-muted-foreground">
                <span className="text-foreground/55">Persona</span>
                {personasHref ? (
                  <Link
                    href={personasHref}
                    className="group/persona-link inline-flex items-center gap-0.5 font-medium text-foreground/80 underline decoration-foreground/20 underline-offset-2 transition-colors hover:text-foreground hover:decoration-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    title={`View ${persona.name} in the Personas document`}
                  >
                    {persona.name}
                    <ArrowUpRight className="size-3 opacity-50 transition-opacity group-hover/persona-link:opacity-90" />
                  </Link>
                ) : (
                  <span className="font-medium text-foreground/80">{persona.name}</span>
                )}
                <span aria-hidden>·</span>
                <span>{persona.role}</span>
              </p>
            </div>
          </div>

          {/* Persona's own voice, carried from the Personas document */}
          <blockquote className="mt-4 border-t pt-4 font-serif text-[15px] italic leading-snug text-foreground/80">
            {persona.quote}
          </blockquote>

          <div className="mt-5 grid gap-5 md:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="eyebrow mb-1.5 text-muted-foreground">Scenario</div>
              <p className="text-[13.5px] leading-relaxed text-foreground/85">
                {selected.scenario}
              </p>
            </div>
            <div>
              <div className="eyebrow mb-1.5 text-muted-foreground">Goals &amp; expectations</div>
              <ul className="space-y-1.5">
                {selected.goals.map((goal) => (
                  <li
                    key={goal}
                    className="flex gap-2 text-[13px] leading-relaxed text-foreground/85"
                  >
                    <Target className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </header>

        {/* Emotional curve across the whole journey (book step 6) */}
        <section className="border-b px-6 py-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="eyebrow text-muted-foreground">Emotional journey</div>
            <div className="flex items-center gap-3 text-[10.5px] text-muted-foreground">
              {([2, 0, -2] as Emotion[]).map((e) => {
                const FaceIcon = EMOTION_META[e].icon;
                return (
                  <span key={e} className="flex items-center gap-1">
                    <FaceIcon
                      className="size-3"
                      style={{ color: EMOTION_META[e].dot }}
                    />
                    {EMOTION_META[e].label}
                  </span>
                );
              })}
            </div>
          </div>
          <EmotionCurve steps={selected.steps} />
        </section>

        {/* Typical journey: Before / During / After (book steps 3–8) */}
        <section className="p-6">
          <div className="eyebrow mb-4 text-muted-foreground">
            Typical journey · before, during &amp; after
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {PHASES.map((phase) => {
              const phaseSteps = selected.steps.filter((s) => s.phase === phase);
              if (phaseSteps.length === 0) return null;
              return (
                <div key={phase} className="space-y-3">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-serif text-[15px] font-medium uppercase tracking-wide">
                      {phase}
                    </h3>
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {phaseSteps.length}
                    </span>
                    <span className="h-px flex-1 self-center bg-border" />
                  </div>
                  {phaseSteps.map(({ step }) => {
                    const FaceIcon = EMOTION_META[step.emotion].icon;
                    const stepNumber = selected.steps.findIndex(
                      (s) => s.step.action === step.action
                    );
                    return (
                      <div key={step.action} className="rounded-xl border bg-card p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-baseline gap-2">
                            <span className="font-serif text-[12px] font-medium tabular-nums text-muted-foreground">
                              {String(stepNumber + 1).padStart(2, "0")}
                            </span>
                            <h4 className="min-w-0 font-medium leading-tight">{step.action}</h4>
                          </div>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium ring-1 ring-inset",
                              EMOTION_META[step.emotion].pill
                            )}
                            title={EMOTION_META[step.emotion].label}
                          >
                            <FaceIcon className="size-3" />
                            {EMOTION_META[step.emotion].label}
                          </span>
                        </div>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/85">
                          {step.actionDetail}
                        </p>

                        <figure className="mt-3 rounded-lg bg-muted/40 px-3 py-2">
                          <blockquote className="font-serif text-[12.5px] italic leading-snug text-foreground/80">
                            {step.thinking}
                          </blockquote>
                        </figure>

                        <div className="mt-3.5">
                          <div className="eyebrow text-muted-foreground">Opportunity</div>
                          <p className="mt-1 text-[12.5px] leading-snug text-muted-foreground">
                            {step.opportunity}
                          </p>
                        </div>

                        <div className="mt-3.5 flex items-center gap-1.5 border-t pt-2.5">
                          <span className="eyebrow text-muted-foreground">Owner</span>
                          <span className="text-[11.5px] font-medium text-foreground/80">
                            {step.owner}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>
      </article>
    </div>
  );
}
