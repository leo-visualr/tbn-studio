import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { CustomerUsersManager } from "@/components/app/customer-users-manager";
import { InvoiceDownloadButton } from "@/components/app/invoice-download-button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatCurrency,
  getCustomerUsage,
  getOrganization,
  getOrganizationMemberships,
  getOrganizationProjects,
  getOrganizationSeatUsage,
  getOrganizationTransactions,
  getSeatPriceForOrganization,
  type Organization,
  type TransactionStatus,
} from "@/lib/data";

function statusBadgeVariant(status: Organization["status"]) {
  if (status === "active") return "default" as const;
  if (status === "trialing") return "secondary" as const;
  return "outline" as const;
}

function txnStatusClass(status: TransactionStatus) {
  switch (status) {
    case "paid":
      return "text-emerald-700";
    case "pending":
      return "text-amber-700";
    case "failed":
      return "text-destructive";
    case "refunded":
      return "text-muted-foreground";
  }
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background p-3">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-serif text-[18px] leading-tight">{value}</div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const organization = getOrganization(id);
  return { title: organization.name };
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organization = getOrganization(id);

  if (organization.id !== id || organization.kind !== "customer") {
    notFound();
  }

  const memberships = getOrganizationMemberships(organization.id);
  const projects = getOrganizationProjects(organization.id);
  const seatUsage = getOrganizationSeatUsage(organization.id);
  const usage = getCustomerUsage(organization.id);
  const transactions = getOrganizationTransactions(organization.id);
  const pricePerSeat = getSeatPriceForOrganization(organization.id);
  const billedSeats = seatUsage.activeSeats + seatUsage.invitedSeats;

  return (
    <AppShell
      context="app"
      crumbs={[
        { label: "Customers", href: "/customers" },
        { label: organization.name },
      ]}
    >
      <Link
        href="/customers"
        className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" />
        All customers
      </Link>

      <PageHeader
        eyebrow="Customer"
        title={organization.name}
        description={`${organization.primaryDomain}${
          organization.customDomain ? ` · ${organization.customDomain}` : ""
        } · Billing owner ${organization.billingOwner}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={statusBadgeVariant(organization.status)}>
              {organization.status}
            </Badge>
            <Badge variant="outline">{organization.plan}</Badge>
          </div>
        }
      />

      <div className="space-y-6">
        {/* Account summary */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            label="Seats billed"
            value={`${billedSeats}/${seatUsage.seatLimit}`}
          />
          <StatTile label="Price per seat" value={formatCurrency(pricePerSeat)} />
          <StatTile
            label="Monthly amount"
            value={organization.monthlyAmount ?? formatCurrency(billedSeats * pricePerSeat)}
          />
          <StatTile label="Renews" value={organization.renewalDate ?? "—"} />
        </div>

        {/* Usage statistics */}
        <div>
          <div className="eyebrow mb-2">Usage · last 30 days</div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <StatTile
              label="Active users"
              value={String(usage?.activeUsers30d ?? 0)}
            />
            <StatTile label="Sessions" value={String(usage?.sessions30d ?? 0)} />
            <StatTile
              label="AI generations"
              value={String(usage?.generations30d ?? 0)}
            />
            <StatTile
              label="Active projects"
              value={String(usage?.activeProjects ?? 0)}
            />
            <StatTile label="Storage" value={`${usage?.storageGb ?? 0} GB`} />
            <StatTile label="Last active" value={usage?.lastActive ?? "—"} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Users */}
          <CustomerUsersManager
            organizationId={organization.id}
            initialUsers={memberships}
            projects={projects}
          />

          {/* Payment history */}
          <div>
            <div className="eyebrow mb-2">
              Payment history · {transactions.length}
            </div>
            <Card className="py-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4 text-[12px] text-muted-foreground">
                      Period
                    </TableHead>
                    <TableHead className="text-[12px] text-muted-foreground">
                      Seats
                    </TableHead>
                    <TableHead className="text-[12px] text-muted-foreground">
                      Amount
                    </TableHead>
                    <TableHead className="text-[12px] text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="pr-4 text-right text-[12px] text-muted-foreground">
                      Invoice
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-4 pl-4 text-[12.5px] text-muted-foreground"
                      >
                        No payments yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((txn) => (
                      <TableRow key={txn.id}>
                        <TableCell className="py-3 pl-4 text-[13px]">
                          {txn.periodLabel}
                        </TableCell>
                        <TableCell className="text-[12.5px] text-muted-foreground">
                          {txn.seats}
                        </TableCell>
                        <TableCell className="text-[13px]">
                          {formatCurrency(txn.amount, txn.currency)}
                        </TableCell>
                        <TableCell
                          className={`text-[12.5px] capitalize ${txnStatusClass(
                            txn.status
                          )}`}
                        >
                          {txn.status}
                        </TableCell>
                        <TableCell className="pr-2 text-right">
                          <InvoiceDownloadButton
                            transaction={txn}
                            customerName={organization.name}
                            customerDomain={organization.primaryDomain}
                            billingOwner={organization.billingOwner}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
