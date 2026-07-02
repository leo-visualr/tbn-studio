"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FEATURE_FLAGS } from "@/lib/data";

type State = "on" | "off" | "client";
const OPTIONS: { value: State; label: string }[] = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
  { value: "client", label: "Client-editable" },
];

function TriToggle({
  value,
  onChange,
}: {
  value: State;
  onChange: (v: State) => void;
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border">
      {OPTIONS.map((o, i) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "px-2.5 py-1 text-[12px] transition-colors",
            i > 0 && "border-l",
            value === o.value
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground hover:bg-muted"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function FeatureToggles() {
  const [states, setStates] = useState<State[]>(FEATURE_FLAGS.map((f) => f.state));

  return (
    <>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="eyebrow">Feature toggles</h2>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Global control. Each feature can be On, Off, or Client-editable.
          </p>
        </div>
      </div>

      <Card className="gap-0 py-0">
        {FEATURE_FLAGS.map((f, i) => (
          <div
            key={f.name}
            className={cn(
              "flex items-center gap-4 border-b p-4 last:border-b-0",
              f.later && "opacity-70"
            )}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 text-[13.5px] font-medium">
                {f.name}
                {f.later ? <Badge variant="secondary">Later</Badge> : null}
              </div>
              <div className="text-[12px] text-muted-foreground">{f.description}</div>
            </div>
            <TriToggle
              value={states[i]}
              onChange={(v) =>
                setStates((prev) => prev.map((s, idx) => (idx === i ? v : s)))
              }
            />
          </div>
        ))}
      </Card>
    </>
  );
}
