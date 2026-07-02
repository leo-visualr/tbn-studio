"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency, type Transaction } from "@/lib/data";

export function InvoiceDownloadButton({
  transaction,
  customerName,
  customerDomain,
  billingOwner,
}: {
  transaction: Transaction;
  customerName: string;
  customerDomain: string;
  billingOwner: string;
}) {
  function handleDownload() {
    const html = buildInvoiceHtml({
      transaction,
      customerName,
      customerDomain,
      billingOwner,
    });
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${transaction.invoiceId}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={handleDownload}
      aria-label={`Download invoice ${transaction.invoiceId}`}
      title="Download invoice"
    >
      <Download />
    </Button>
  );
}

function buildInvoiceHtml({
  transaction,
  customerName,
  customerDomain,
  billingOwner,
}: {
  transaction: Transaction;
  customerName: string;
  customerDomain: string;
  billingOwner: string;
}) {
  const amount = formatCurrency(transaction.amount, transaction.currency);
  const unit = formatCurrency(transaction.pricePerSeat, transaction.currency);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Invoice ${escapeHtml(transaction.invoiceId)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #18181b;
    margin: 0;
    padding: 48px;
    background: #fff;
  }
  .sheet { max-width: 720px; margin: 0 auto; }
  header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
  .brand { font-size: 20px; font-weight: 600; }
  .muted { color: #71717a; }
  .eyebrow { text-transform: uppercase; letter-spacing: 0.12em; font-size: 11px; color: #71717a; margin-bottom: 4px; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  .grid { display: flex; gap: 48px; margin: 32px 0; }
  .grid > div { flex: 1; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 14px; }
  th, td { text-align: left; padding: 12px 0; border-bottom: 1px solid #e4e4e7; }
  th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #71717a; }
  td.num, th.num { text-align: right; }
  .total-row td { border-bottom: none; font-weight: 600; font-size: 16px; padding-top: 20px; }
  .status { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 500; text-transform: capitalize; }
  .status.paid { background: #dcfce7; color: #166534; }
  .status.pending { background: #fef3c7; color: #92400e; }
  .status.failed { background: #fee2e2; color: #991b1b; }
  .status.refunded { background: #f4f4f5; color: #52525b; }
  footer { margin-top: 48px; font-size: 12px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 16px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="sheet">
    <header>
      <div>
        <div class="brand">TBN Studio</div>
        <div class="muted" style="font-size:13px;margin-top:4px;">The Brand Nation Pty Ltd<br/>app.tbn.studio</div>
      </div>
      <div style="text-align:right;">
        <div class="eyebrow">Invoice</div>
        <h1>${escapeHtml(transaction.invoiceId)}</h1>
        <div class="muted" style="font-size:13px;">Issued ${escapeHtml(transaction.date)}</div>
      </div>
    </header>

    <div class="grid">
      <div>
        <div class="eyebrow">Billed to</div>
        <div style="font-weight:600;">${escapeHtml(customerName)}</div>
        <div class="muted" style="font-size:13px;">${escapeHtml(customerDomain)}</div>
        <div class="muted" style="font-size:13px;">Attn: ${escapeHtml(billingOwner)}</div>
      </div>
      <div>
        <div class="eyebrow">Billing period</div>
        <div style="font-weight:600;">${escapeHtml(transaction.periodLabel)}</div>
        <div class="muted" style="font-size:13px;">Plan: ${escapeHtml(transaction.plan)}</div>
        <div style="margin-top:8px;">
          <span class="status ${escapeHtml(transaction.status)}">${escapeHtml(transaction.status)}</span>
        </div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="num">Seats</th>
          <th class="num">Unit price</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(transaction.plan)} plan — seats for ${escapeHtml(transaction.periodLabel)}</td>
          <td class="num">${transaction.seats}</td>
          <td class="num">${escapeHtml(unit)}/mo</td>
          <td class="num">${escapeHtml(amount)}</td>
        </tr>
        <tr class="total-row">
          <td colspan="3" class="num">Total</td>
          <td class="num">${escapeHtml(amount)}</td>
        </tr>
      </tbody>
    </table>

    <footer>
      This is a system-generated invoice for ${escapeHtml(customerName)} covering ${transaction.seats} seat${
        transaction.seats === 1 ? "" : "s"
      } on the ${escapeHtml(transaction.plan)} plan. Reference ${escapeHtml(transaction.invoiceId)}.
    </footer>
  </div>
</body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
