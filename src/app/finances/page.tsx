"use client";

import { useMemo, useState } from "react";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { InvoiceDownloadButton } from "@/components/app/invoice-download-button";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TRANSACTIONS,
  formatCurrency,
  getOrganization,
  getCustomerOrganizations,
  type TransactionStatus,
} from "@/lib/data";

const STATUSES: { value: TransactionStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function statusClass(status: TransactionStatus) {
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

export default function FinancesPage() {
  const customers = getCustomerOrganizations();

  const periods = useMemo(() => {
    const map = new Map<string, string>();
    for (const txn of TRANSACTIONS) map.set(txn.period, txn.periodLabel);
    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([value, label]) => ({ value, label }));
  }, []);

  const [customerId, setCustomerId] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [period, setPeriod] = useState<string>("all");

  const filtered = useMemo(() => {
    return TRANSACTIONS.filter((txn) => {
      if (customerId !== "all" && txn.organizationId !== customerId) return false;
      if (status !== "all" && txn.status !== status) return false;
      if (period !== "all" && txn.period !== period) return false;
      return true;
    }).sort(
      (a, b) =>
        b.period.localeCompare(a.period) ||
        getOrganization(a.organizationId).name.localeCompare(
          getOrganization(b.organizationId).name
        )
    );
  }, [customerId, status, period]);

  const totals = useMemo(() => {
    const collected = filtered
      .filter((t) => t.status === "paid")
      .reduce((sum, t) => sum + t.amount, 0);
    const outstanding = filtered
      .filter((t) => t.status === "pending" || t.status === "failed")
      .reduce((sum, t) => sum + t.amount, 0);
    const seats = filtered.reduce((sum, t) => sum + t.seats, 0);
    return { collected, outstanding, seats, count: filtered.length };
  }, [filtered]);

  const filtersActive =
    customerId !== "all" || status !== "all" || period !== "all";

  function resetFilters() {
    setCustomerId("all");
    setStatus("all");
    setPeriod("all");
  }

  return (
    <AppShell context="app" crumbs={[{ label: "Finances" }]}>
      <PageHeader
        eyebrow="Operator"
        title="Finances"
        description="Every transaction — customer payments for seats, per month."
      />

      {/* Summary */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="gap-1 p-4">
          <div className="text-[12px] text-muted-foreground">Collected</div>
          <div className="font-serif text-[22px] leading-tight">
            {formatCurrency(totals.collected)}
          </div>
        </Card>
        <Card className="gap-1 p-4">
          <div className="text-[12px] text-muted-foreground">Outstanding</div>
          <div className="font-serif text-[22px] leading-tight">
            {formatCurrency(totals.outstanding)}
          </div>
        </Card>
        <Card className="gap-1 p-4">
          <div className="text-[12px] text-muted-foreground">Seats billed</div>
          <div className="font-serif text-[22px] leading-tight">{totals.seats}</div>
        </Card>
        <Card className="gap-1 p-4">
          <div className="text-[12px] text-muted-foreground">Transactions</div>
          <div className="font-serif text-[22px] leading-tight">{totals.count}</div>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Select
          value={customerId}
          onValueChange={(value) => setCustomerId(value ?? "all")}
        >
          <SelectTrigger size="sm" className="min-w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All customers</SelectItem>
            {customers.map((organization) => (
              <SelectItem key={organization.id} value={organization.id}>
                {organization.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={(value) => setStatus(value ?? "all")}>
          <SelectTrigger size="sm" className="min-w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={period} onValueChange={(value) => setPeriod(value ?? "all")}>
          <SelectTrigger size="sm" className="min-w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All periods</SelectItem>
            {periods.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {filtersActive ? (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      {/* Transactions */}
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 text-[12px] text-muted-foreground">
                Period
              </TableHead>
              <TableHead className="text-[12px] text-muted-foreground">
                Customer
              </TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Plan</TableHead>
              <TableHead className="text-right text-[12px] text-muted-foreground">
                Seats
              </TableHead>
              <TableHead className="text-right text-[12px] text-muted-foreground">
                Price/seat
              </TableHead>
              <TableHead className="text-right text-[12px] text-muted-foreground">
                Amount
              </TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Invoice</TableHead>
              <TableHead className="pr-4 text-[12px] text-muted-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-10 text-center text-[13px] text-muted-foreground"
                >
                  No transactions match the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((txn) => {
                const organization = getOrganization(txn.organizationId);
                return (
                  <TableRow key={txn.id}>
                    <TableCell className="py-3 pl-4 text-[13px]">
                      {txn.periodLabel}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-medium">
                          {organization.initials}
                        </span>
                        <span className="text-[13px]">{organization.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[12.5px] text-muted-foreground">
                      {txn.plan}
                    </TableCell>
                    <TableCell className="text-right text-[12.5px] text-muted-foreground">
                      {txn.seats}
                    </TableCell>
                    <TableCell className="text-right text-[12.5px] text-muted-foreground">
                      {formatCurrency(txn.pricePerSeat, txn.currency)}
                    </TableCell>
                    <TableCell className="text-right text-[13px] font-medium">
                      {formatCurrency(txn.amount, txn.currency)}
                    </TableCell>
                    <TableCell className="text-[11.5px] text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <span className="font-mono">{txn.invoiceId}</span>
                        <InvoiceDownloadButton
                          transaction={txn}
                          customerName={organization.name}
                          customerDomain={organization.primaryDomain}
                          billingOwner={organization.billingOwner}
                        />
                      </div>
                    </TableCell>
                    <TableCell
                      className={`pr-4 text-[12.5px] capitalize ${statusClass(
                        txn.status
                      )}`}
                    >
                      {txn.status}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </AppShell>
  );
}
