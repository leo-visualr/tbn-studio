"use client";

import {
  DocumentViewer,
  type DocumentMeta,
  type DocumentPageData,
} from "@/components/app/document-viewer";

const DOCUMENT_META: DocumentMeta = {
  eyebrow: "TBN · Statement of Work",
  title: "Northwind Traders — Statement of Work",
  subtitle: "Agile software development · B2B e-commerce on TBN Commerce",
  date: "10 June 2026",
  participants: "Tom Sawyer (TBN), Dana Keller, Max (CTO, Northwind)",
  status: "Draft · v1",
  fileName: "Northwind_Statement_of_Work.pdf",
  confidentiality: "Northwind Traders · Confidential",
  attribution:
    "Generated from the approved roadmap, high-fidelity prototype and developer handoff pack.",
};

const PAGES: DocumentPageData[] = [
  {
    sections: [
      {
        heading: "About TBN",
        paragraphs: [
          "TBN is a team of expert designers, developers, researchers and strategists with deep experience crafting innovative digital solutions.",
          "We partner with ambitious businesses to deliver full-cycle product development, strategic design and consulting, bringing bold ideas to life through impactful digital experiences.",
        ],
      },
      {
        heading: "Overview",
        paragraphs: [
          "Northwind Traders is a national B2B distributor of building and plumbing supplies, trade-only since 1986, operating ~3,400 active trade accounts across a branch network. Under 8% of orders are placed online today.",
          "This engagement delivers a premium, mobile-first trade storefront on TBN Commerce with self-serve ordering, account-based pricing and branch-level stock — built around the reorder, account pricing and branch-stock journeys validated during discovery and prototyping.",
        ],
      },
      {
        heading: "Objectives",
        bullets: [
          { text: "Deliver a mobile-first trade storefront with account sign-in and gated, account-specific pricing." },
          { text: "Implement self-serve reordering with saved carts and one-click reorder for high-volume accounts." },
          { text: "Integrate account-based pricing and branch-level stock from the Pronto ERP as a single source of truth." },
          { text: "Build multi-buyer approval routing for accounts that require it." },
          { text: "Enable analytics and attribution across the join → catalogue → reorder → checkout funnel." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Project scope — Design",
        paragraphs: [
          "Apply approved Northwind branding and the validated high-fidelity prototype across the following screens:",
        ],
        bullets: [
          { term: "Public", text: "Home, catalogue browse, product detail, sign-in and account registration." },
          { term: "Account", text: "Dashboard (quick reorder, recent orders, saved carts, branch picker), cart, checkout and order history." },
          { term: "Approvals", text: "Approver queue for carts and quotes above an account threshold." },
          { term: "Admin", text: "Account management — users, branches, delivery addresses and pricing tier." },
        ],
      },
      {
        heading: "Project scope — Development",
        bullets: [
          { term: "Stack", text: "TBN Commerce front end + Pronto ERP integration layer + payment and tax services." },
          { term: "Pricing & stock", text: "Account-based pricing and branch-level stock synchronised from Pronto, with no double source of truth." },
          { term: "Reorder", text: "Saved carts, previously-ordered lists and one-click reorder with order history." },
          { term: "Approvals", text: "Threshold-based approval routing with status surfaced inline in the cart." },
          { term: "Analytics", text: "Event tracking across catalogue, reorder and checkout flows for adoption reporting." },
          { term: "Performance", text: "Catalogue and reorder flows optimised for mid-range mobile devices used on-site." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Deliverables",
        bullets: [
          { text: "Fully functional responsive trade storefront with reorder, catalogue and checkout flows." },
          { text: "Pronto integration for account pricing and branch-level stock with monitoring." },
          { text: "Approval routing configured for accounts above the agreed threshold." },
          { text: "Order history, saved carts and one-click reorder for the priority accounts." },
          { text: "Developer handoff pack: source, environment configuration and operational documentation." },
        ],
      },
      {
        heading: "Acceptance criteria",
        bullets: [
          { term: "1", text: "A signed-in trade buyer can see their account pricing and place a self-serve order." },
          { term: "2", text: "A buyer can reorder from history or a saved cart in one action." },
          { term: "3", text: "Branch-level stock and pickup availability are accurate against Pronto on product pages." },
          { term: "4", text: "Carts above the threshold route to an approver and cannot be ordered until approved." },
          { term: "5", text: "Analytics events fire correctly across the catalogue → reorder → checkout funnel." },
          { term: "6", text: "The storefront feels fast, clear and trustworthy on mid-range mobile devices." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Payment schedule",
        bullets: [
          { term: "Project cost", text: "$80,000 (ex GST) for the Project Works set out above." },
          { term: "Resource", text: "TBN provides a dedicated full-stack delivery team for the term 15 June 2026 – 28 August 2026." },
          { term: "Deposit (40%)", text: "$32,000 on acceptance of this Statement of Work." },
          { term: "Milestone (40%)", text: "$32,000 on delivery and demo of the priority journeys." },
          { term: "Balance (20%)", text: "$16,000 on client UAT acceptance and launch readiness." },
          { term: "Hosting", text: "Platform servicing fee billed monthly; third-party usage costs billed at cost." },
        ],
      },
      {
        heading: "Assumptions",
        bullets: [
          { text: "Northwind is available for required workshops and provides timely feedback and approvals." },
          { text: "TBN is provided with existing documentation, business requirements and Pronto integration access." },
          { text: "Requests beyond the defined scope may require a separate engagement." },
          { text: "Northwind appoints a contract manager with authority over the scope of works." },
        ],
      },
      {
        heading: "Exclusions",
        bullets: [
          { text: "Implementation or development work outside the agreed scope." },
          { text: "Punch-out / procurement-system integrations and legacy-portal decommissioning." },
          { text: "Third-party costs or integrations not covered within the defined scope." },
          { text: "Additional stakeholder workshops beyond those scheduled during planning." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Terms & conditions",
        bullets: [
          { term: "1", text: "The initial term commences on 15 June 2026 and expires on 28 August 2026 (Initial Term)." },
          { term: "2", text: "TBN agrees to provide a dedicated team to deliver the Scope of Works, working collaboratively with Northwind within the stipulated timeframe." },
          { term: "3", text: "Changes to scope must be approved in writing before taking effect; TBN may propose a revised timetable as a result." },
          { term: "4", text: "Work outside the initial scope is charged at the agreed monthly resource rate or hourly rate per resource." },
          { term: "5", text: "All prices are in AUD and exclusive of GST unless otherwise stated. Invoices are payable within 14 days of issue." },
          { term: "6", text: "On full payment of the Project Cost, TBN assigns all intellectual property in the deliverables to Northwind, free of third-party rights." },
          { term: "7", text: "Pricing and terms are specific to Northwind and are to be treated as confidential." },
          { term: "8", text: "This agreement is governed by the laws of Victoria, and supersedes all prior agreements on its subject matter." },
        ],
      },
      {
        heading: "Acceptance",
        paragraphs: [
          "I agree to the services, pricing and terms & conditions defined in this TBN Statement of Work.",
        ],
        bullets: [
          { term: "Client", text: "Dana Keller — Northwind Traders · ____________________ (signature) · Date __________" },
          { term: "TBN", text: "Tom Sawyer — CEO, TBN · ____________________ (signature) · Date __________" },
        ],
      },
    ],
  },
];

export function StatementOfWorkDocument() {
  return <DocumentViewer meta={DOCUMENT_META} pages={PAGES} />;
}
