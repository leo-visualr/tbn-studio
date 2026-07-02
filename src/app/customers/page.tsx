import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getCustomerOrganizations,
  getOrganizationSeatUsage,
  type Organization,
} from "@/lib/data";

function statusBadgeVariant(status: Organization["status"]) {
  if (status === "active") return "default" as const;
  if (status === "trialing") return "secondary" as const;
  return "outline" as const;
}

export const metadata: Metadata = {
  title: "Customers",
};

export default function CustomersPage() {
  const customers = getCustomerOrganizations();

  return (
    <AppShell context="app" crumbs={[{ label: "Customers" }]}>
      <PageHeader
        eyebrow="Operator"
        title="Customers"
        description="Every billed company. Select a customer to see users, usage and payment history."
      />

      <Card className="gap-0 py-0">
        {customers.map((organization) => {
          const seatUsage = getOrganizationSeatUsage(organization.id);
          const billedSeats = seatUsage.activeSeats + seatUsage.invitedSeats;

          return (
            <Link
              key={organization.id}
              href={`/customers/${organization.id}`}
              className="flex items-center gap-3 border-b p-4 transition-colors last:border-b-0 hover:bg-muted/40"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted font-serif text-[14px]">
                {organization.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{organization.name}</span>
                  <Badge variant={statusBadgeVariant(organization.status)}>
                    {organization.status}
                  </Badge>
                </div>
                <div className="truncate text-[12px] text-muted-foreground">
                  {organization.primaryDomain}
                </div>
              </div>
              <div className="hidden text-right sm:block">
                <div className="text-[12.5px]">{organization.plan}</div>
                <div className="text-[11px] text-muted-foreground">
                  {billedSeats}/{seatUsage.seatLimit} seats
                </div>
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
          );
        })}
      </Card>

      {customers.length === 0 ? (
        <Card className="p-8 text-center text-[13px] text-muted-foreground">
          No customers yet.
        </Card>
      ) : null}
    </AppShell>
  );
}
