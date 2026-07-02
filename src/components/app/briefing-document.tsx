"use client";

import {
  DocumentViewer,
  type DocumentMeta,
  type DocumentPageData,
} from "@/components/app/document-viewer";

const DOCUMENT_META: DocumentMeta = {
  eyebrow: "TBN Studio · Briefing",
  title: "Northwind Traders — Project Briefing Summary",
  subtitle: "B2B e-commerce on TBN Commerce · Discovery and research",
  date: "2 June 2026",
  participants: "Tom Sawyer, Vanessa P., Dana Keller (Northwind)",
  status: "Approved · v3",
  fileName: "Northwind_Briefing_Summary.pdf",
  confidentiality: "Northwind Traders · Confidential",
  attribution:
    "Synthesised from the kickoff transcript, stakeholder survey and uploaded briefing notes.",
};

const PAGES: DocumentPageData[] = [
  {
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "Northwind Traders is a national B2B distributor of building and plumbing supplies, trade-only since 1986. They operate ~3,400 active trade accounts across a branch network, yet under 8% of orders are placed online today — the rest still flow through phone, fax and an ageing legacy portal.",
          "This engagement uses TBN Studio to compress Northwind's discovery phase into a single AI-assisted workspace, capturing the full context and producing the roadmap, prototypes and statement of work needed to build their new storefront on TBN Commerce.",
        ],
      },
      {
        heading: "Business context and goals",
        paragraphs: [
          "Leadership wants self-serve online ordering without losing the trade relationship model that the business was built on. The priority is to make routine reordering effortless for high-volume accounts while preserving account-based pricing and the branch fulfilment network.",
        ],
        bullets: [
          {
            term: "Primary goal",
            text: "Shift 40% of trade orders to self-serve online within 12 months.",
          },
          {
            term: "Catalogue",
            text: "Surface the full 28k-SKU catalogue with account-based trade pricing at catalogue and cart.",
          },
          {
            term: "Stock",
            text: "Expose branch-level stock from the Pronto ERP on product pages.",
          },
        ],
      },
      {
        heading: "The problem being solved",
        bullets: [
          {
            term: "Customers",
            text: "Reordering is manual and slow; trade buyers can't see their own pricing or stock without calling a branch.",
          },
          {
            term: "Northwind",
            text: "Branch staff spend hours keying phone and fax orders, and the legacy portal can't be safely extended.",
          },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Decision-maker and stakeholders",
        paragraphs: [
          "Tom Sawyer is the final decision-maker on scope, design approvals and deliverables for the TBN side. On the Northwind side, Dana Keller (Client Admin) represents operations and sales, and is the first point of approval for context that the sales team relies on.",
        ],
        bullets: [
          { term: "Vanessa P.", text: "UX research and design lead for the programme." },
          { term: "Max (CTO)", text: "Validates the front-end stack and technical structure." },
          { term: "Dana Keller", text: "Northwind operations — branch fulfilment and trade accounts." },
        ],
      },
      {
        heading: "Users and roles",
        bullets: [
          {
            term: "Trade account buyers",
            text: "Reorder from history, view contract pricing, check branch stock and pickup availability.",
          },
          {
            term: "Account approvers",
            text: "Larger organisations need multi-buyer approval before an order is placed.",
          },
          {
            term: "Northwind branch staff",
            text: "Mostly view mode, with the ability to assist accounts and confirm pickup availability.",
          },
        ],
      },
      {
        heading: "Priority journeys",
        paragraphs: [
          "Discovery has confirmed three journeys that carry the most value and should anchor the prototype:",
        ],
        bullets: [
          { term: "1. Reorder", text: "Saved carts and one-click reorder for the 200 highest-volume accounts first." },
          { term: "2. Account pricing", text: "Tiered, account-based pricing surfaced consistently across the catalogue." },
          { term: "3. Branch stock", text: "Real-time, branch-level stock and pickup availability on mobile." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Scope for this engagement",
        bullets: [
          { term: "Context sheets", text: "Eight-section briefing, stakeholder input and current-state synthesis." },
          { term: "Roadmap", text: "Strategic discovery roadmap — high-level goals over time." },
          { term: "Sitemap & IA", text: "Information architecture for the trade storefront." },
          { term: "UX & prototype", text: "Wireframes through to a validated high-fidelity prototype of the priority journeys." },
          { term: "Build handoff", text: "Developer handoff pack and Statement of Work." },
        ],
      },
      {
        heading: "Constraints",
        bullets: [
          {
            term: "Brand & tone",
            text: "Clean, professional Australian trade voice. No flashy SaaS clutter; trade buyers value speed and clarity.",
          },
          {
            term: "Integrations",
            text: "Pricing and stock must reconcile with the Pronto ERP; no double source of truth.",
          },
          {
            term: "Performance",
            text: "Catalogue and reorder flows must stay fast on mid-range mobile devices used on-site.",
          },
        ],
      },
      {
        heading: "Out of scope (later)",
        bullets: [
          { term: "Punch-out / procurement", text: "Integrations with large customers' procurement systems — later horizon." },
          { term: "Legacy portal retirement", text: "Migrate remaining accounts and decommission once adoption is proven." },
        ],
      },
    ],
  },
];

export function BriefingDocument() {
  return <DocumentViewer meta={DOCUMENT_META} pages={PAGES} />;
}
