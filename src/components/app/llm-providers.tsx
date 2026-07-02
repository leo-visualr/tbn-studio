"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LLM_PROVIDERS } from "@/lib/data";

type ProviderState = {
  enabled: boolean;
  models: Record<string, boolean>;
};

function OnOff({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  const options: { value: boolean; label: string }[] = [
    { value: true, label: "On" },
    { value: false, label: "Off" },
  ];

  return (
    <div className="inline-flex overflow-hidden rounded-lg border">
      {options.map((o, i) => (
        <button
          key={o.label}
          type="button"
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

export function LlmProviders() {
  const [states, setStates] = useState<Record<string, ProviderState>>(() =>
    Object.fromEntries(
      LLM_PROVIDERS.map((provider) => [
        provider.id,
        {
          enabled: provider.enabled,
          models: Object.fromEntries(
            provider.models.map((model) => [model.id, provider.enabled])
          ),
        },
      ])
    )
  );

  const setProviderEnabled = (providerId: string, enabled: boolean) =>
    setStates((prev) => {
      const provider = LLM_PROVIDERS.find((p) => p.id === providerId)!;
      return {
        ...prev,
        [providerId]: {
          enabled,
          // Turning a provider on enables all its models; off disables them.
          models: Object.fromEntries(provider.models.map((m) => [m.id, enabled])),
        },
      };
    });

  const toggleModel = (providerId: string, modelId: string) =>
    setStates((prev) => {
      const current = prev[providerId];
      const nextModels = { ...current.models, [modelId]: !current.models[modelId] };
      const anyEnabled = Object.values(nextModels).some(Boolean);
      return {
        ...prev,
        [providerId]: {
          enabled: anyEnabled,
          models: nextModels,
        },
      };
    });

  const enabledCount = Object.values(states).filter((s) => s.enabled).length;

  return (
    <>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="eyebrow">Available AI models</h2>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Choose which LLM providers and models can power activity models and workflows.
          </p>
        </div>
        <Badge variant="secondary">{enabledCount} providers on</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {LLM_PROVIDERS.map((provider) => {
          const state = states[provider.id];

          return (
            <Card
              key={provider.id}
              className={cn("gap-0 p-0", !state.enabled && "opacity-70")}
            >
              <div className="border-b p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted font-serif text-[15px]">
                    {provider.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium">{provider.name}</div>
                    <Badge variant="outline" className="mt-0.5">
                      {provider.vendor}
                    </Badge>
                  </div>
                  <OnOff
                    value={state.enabled}
                    onChange={(next) => setProviderEnabled(provider.id, next)}
                  />
                </div>
                <div className="mt-2.5 text-[12px] text-muted-foreground">
                  {provider.description}
                </div>
              </div>

              <div className="grid gap-2 p-4">
                {provider.models.map((model) => {
                  const checked = state.models[model.id];

                  return (
                    <label
                      key={model.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors hover:bg-muted/30",
                        checked ? "bg-muted/20" : "bg-card"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModel(provider.id, model.id)}
                        className="mt-0.5 size-3.5 accent-foreground"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium leading-snug">
                          {model.name}
                        </span>
                        {model.note ? (
                          <span className="block text-[11.5px] text-muted-foreground">
                            {model.note}
                          </span>
                        ) : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
