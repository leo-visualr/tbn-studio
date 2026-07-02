"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  SEAT_PRICING,
  formatCurrency,
  getCustomerOrganizations,
  getOrganizationSeatUsage,
  type PlanTier,
} from "@/lib/data";

type PlanForm = {
  tier: PlanTier;
  pricePerSeat: string;
  minSeats: string;
  trialEnabled: boolean;
  trialDays: string;
};

export default function PricingPage() {
  const initial: PlanForm[] = SEAT_PRICING.plans.map((plan) => ({
    tier: plan.tier,
    pricePerSeat: String(plan.pricePerSeat),
    minSeats: String(plan.minSeats),
    trialEnabled: plan.trialEnabled,
    trialDays: String(plan.trialDays),
  }));

  const [plans, setPlans] = useState<PlanForm[]>(initial);

  const dirty = useMemo(
    () =>
      plans.some(
        (plan, i) =>
          plan.pricePerSeat !== initial[i].pricePerSeat ||
          plan.minSeats !== initial[i].minSeats ||
          plan.trialEnabled !== initial[i].trialEnabled ||
          plan.trialDays !== initial[i].trialDays
      ),
    [plans, initial]
  );

  const customers = getCustomerOrganizations();

  function updatePlan(index: number, patch: Partial<PlanForm>) {
    setPlans((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  }

  function priceFor(tier: PlanTier): number {
    return Number(plans.find((p) => p.tier === tier)?.pricePerSeat ?? 0) || 0;
  }

  const projectedMrr = customers.reduce((sum, organization) => {
    const usage = getOrganizationSeatUsage(organization.id);
    const seats = usage.activeSeats + usage.invitedSeats;
    return sum + seats * priceFor(organization.plan as PlanTier);
  }, 0);

  return (
    <AppShell context="app" crumbs={[{ label: "Pricing" }]}>
      <PageHeader
        eyebrow="Operator"
        title="Pricing"
        description="Define the price charged per seat, per month, for each plan tier."
        actions={
          <Button
            size="sm"
            disabled={!dirty}
            onClick={() => toast.success("Seat pricing updated")}
          >
            Save changes
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Plan pricing editor */}
        <div className="space-y-4">
          {plans.map((plan, index) => (
            <Card key={plan.tier} className="gap-4 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-[18px] leading-tight">
                    {plan.tier}
                  </h2>
                  <Badge variant="outline">
                    {customers.filter((c) => c.plan === plan.tier).length} customers
                  </Badge>
                </div>
                <div className="text-right text-[12.5px] text-muted-foreground">
                  {formatCurrency(Number(plan.pricePerSeat) || 0)}/seat · {SEAT_PRICING.cadence}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={`price-${plan.tier}`}>
                    Price per seat ({SEAT_PRICING.currency})
                  </Label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground">
                      $
                    </span>
                    <Input
                      id={`price-${plan.tier}`}
                      type="number"
                      min={0}
                      step={1}
                      inputMode="decimal"
                      className="pl-6"
                      value={plan.pricePerSeat}
                      onChange={(e) =>
                        updatePlan(index, { pricePerSeat: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`min-${plan.tier}`}>Minimum seats</Label>
                  <Input
                    id={`min-${plan.tier}`}
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={plan.minSeats}
                    onChange={(e) => updatePlan(index, { minSeats: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t pt-3">
                <Label
                  htmlFor={`trial-${plan.tier}`}
                  className="flex-col items-start gap-0.5"
                >
                  <span>Free trial</span>
                  <span className="text-[12px] font-normal text-muted-foreground">
                    Offer a trial period before billing begins.
                  </span>
                </Label>
                <div className="flex items-center gap-2">
                  {plan.trialEnabled ? (
                    <div className="relative">
                      <Input
                        id={`trial-days-${plan.tier}`}
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        aria-label="Trial length in days"
                        className="w-24 pr-10 text-right"
                        value={plan.trialDays}
                        onChange={(e) =>
                          updatePlan(index, { trialDays: e.target.value })
                        }
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-muted-foreground">
                        days
                      </span>
                    </div>
                  ) : null}
                  <Switch
                    id={`trial-${plan.tier}`}
                    checked={plan.trialEnabled}
                    onCheckedChange={(checked) =>
                      updatePlan(index, { trialEnabled: checked })
                    }
                  />
                </div>
              </div>

              <div className="border-t pt-3 text-[12px] text-muted-foreground">
                Minimum monthly charge:{" "}
                <span className="font-medium text-foreground">
                  {formatCurrency(
                    (Number(plan.pricePerSeat) || 0) * (Number(plan.minSeats) || 0)
                  )}
                </span>
                {plan.trialEnabled && Number(plan.trialDays) > 0 ? (
                  <span className="ml-1">
                    · after {Number(plan.trialDays)}-day trial
                  </span>
                ) : null}
              </div>
            </Card>
          ))}
        </div>

        {/* Projected impact */}
        <div className="space-y-4">
          <Card className="gap-4 p-5">
            <div className="eyebrow">Projected impact</div>
            <div>
              <div className="text-[12px] text-muted-foreground">
                Estimated monthly recurring revenue
              </div>
              <div className="mt-1 font-serif text-[30px] leading-none">
                {formatCurrency(projectedMrr)}
              </div>
              <div className="mt-1 text-[12px] text-muted-foreground">
                Across {customers.length} customers, based on current seat counts.
              </div>
            </div>

            <div className="space-y-2 border-t pt-3">
              {customers.map((organization) => {
                const usage = getOrganizationSeatUsage(organization.id);
                const seats = usage.activeSeats + usage.invitedSeats;
                const price = priceFor(organization.plan as PlanTier);
                return (
                  <div
                    key={organization.id}
                    className="flex items-center justify-between text-[12.5px]"
                  >
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {organization.name}{" "}
                      <span className="text-muted-foreground/70">
                        ({seats} × {formatCurrency(price)})
                      </span>
                    </span>
                    <span className="font-medium">
                      {formatCurrency(seats * price)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
