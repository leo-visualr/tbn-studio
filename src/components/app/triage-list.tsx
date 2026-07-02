"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Change {
  section: string;
  title: string;
  before?: string;
  after: string;
  confidence: "high" | "medium";
}

const CHANGES: Change[] = [
  {
    section: "Context · Market",
    title: "Add competitor: “Ferguson Supply”",
    before: "No direct competitors listed",
    after: "Ferguson Supply — incumbent, strong trade-account base, weak online UX",
    confidence: "high",
  },
  {
    section: "Context · Goals",
    title: "Update primary goal metric",
    before: "Grow online revenue",
    after: "Shift 40% of trade orders to self-serve online within 12 months",
    confidence: "high",
  },
  {
    section: "Personas",
    title: "New persona: “Trade Account Buyer”",
    after:
      "Procurement lead at a mid-size builder. Reorders frequently, values saved carts, account pricing and fast reordering over discovery.",
    confidence: "medium",
  },
  {
    section: "Roadmap",
    title: "Add milestone: “Account-based pricing”",
    after: "Phase 2 — tiered pricing per trade account, surfaced at catalogue and cart.",
    confidence: "medium",
  },
];

type RowState = "pending" | "accepted" | "skipped";

export function TriageList() {
  const [states, setStates] = useState<RowState[]>(CHANGES.map(() => "pending"));

  const set = (i: number, s: RowState) =>
    setStates((prev) => prev.map((v, idx) => (idx === i ? s : v)));
  const setAll = (s: RowState) => setStates(CHANGES.map(() => s));

  return (
    <>
      <div className="animate-fade-up mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="eyebrow">Triage &amp; confirm — {CHANGES.length} proposed changes</h2>
          <p className="mt-1 whitespace-nowrap text-[12.5px] text-muted-foreground">
            Each change you accept updates its artifact and the project knowledge that informs later work. Nothing is applied until you confirm.
          </p>
        </div>
        {states.some((s) => s === "pending") ? (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setAll("skipped")}>
              Skip all
            </Button>
            <Button size="sm" onClick={() => setAll("accepted")}>
              Accept all
            </Button>
          </div>
        ) : null}
      </div>

      <div className="space-y-2.5">
        {CHANGES.map((c, i) => {
          const state = states[i];
          return (
            <Card
              key={i}
              style={{ animationDelay: `${i * 70}ms` }}
              className={cn(
                "animate-card-enter gap-0 p-4 transition-opacity duration-200",
                state !== "pending" && "opacity-60"
              )}
            >
              <Badge variant="secondary" className="mb-2 w-fit shrink-0">
                {c.section}
              </Badge>
              <div className="mb-2.5 flex items-center gap-2 pl-2">
                <span className="text-[13.5px] font-medium">{c.title}</span>
                <span className="text-[11.5px] text-muted-foreground">
                  Confidence:{" "}
                  <span
                    className={cn(
                      "font-medium",
                      c.confidence === "high"
                        ? "text-[#008052]"
                        : "text-foreground"
                    )}
                  >
                    {c.confidence === "high" ? "High" : "Medium"}
                  </span>
                </span>
              </div>
              <div className="flex flex-col items-start gap-3 lg:flex-row lg:items-center">
                <div className="grid w-full min-w-0 gap-2 text-[12.5px] md:w-fit md:grid-cols-2">
                  {c.before ? (
                    <div className="w-full min-w-0 max-w-[500px] self-center rounded-lg border bg-muted/50 p-2.5 text-muted-foreground line-through">
                      {c.before}
                    </div>
                  ) : null}
                  <div
                    className={cn(
                      "w-full min-w-0 max-w-[500px] self-center rounded-lg border border-foreground/20 bg-card p-2.5",
                      !c.before && "md:col-span-2"
                    )}
                  >
                    {c.after}
                  </div>
                </div>
                {state === "pending" ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button size="sm" onClick={() => set(i, "accepted")}>
                      <Check />
                      Accept
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => set(i, "skipped")}>
                      <X />
                      Skip
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => set(i, "pending")}
                    title="Change decision"
                    className="animate-status-resolve flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {state === "accepted" ? (
                      <Check className="animate-status-icon-pop size-3.5 text-[#008052]" />
                    ) : (
                      <X className="animate-status-icon-pop size-3.5" />
                    )}
                    {state === "accepted" ? "Accepted" : "Skipped"}
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
