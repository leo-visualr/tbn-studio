"use client";

import {
  DocumentViewer,
  type DocumentMeta,
  type DocumentPageData,
} from "@/components/app/document-viewer";

const DOCUMENT_META: DocumentMeta = {
  eyebrow: "TBN Studio · Information architecture",
  title: "Northwind Traders — Information Architecture",
  subtitle: "B2B e-commerce on TBN Commerce · Definition and prioritisation",
  date: "8 June 2026",
  participants: "Tom Sawyer, Vanessa P., Dana Keller (Northwind)",
  status: "Approved · v4",
  fileName: "Northwind_Information_Architecture.pdf",
  confidentiality: "Northwind Traders · Confidential",
  attribution:
    "Generated from the approved Context Sheets, sitemap and prioritised user journeys.",
};

const PAGES: DocumentPageData[] = [
  {
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "This information architecture defines the navigation and content structure for Northwind's trade storefront. It is organised around the three priority journeys — reorder, account pricing and branch-stock — while keeping the full 28k-SKU catalogue discoverable for first-time and occasional buyers.",
          "The structure assumes an authenticated trade experience: pricing, stock and history are account-specific, so most primary navigation is only meaningful once a buyer is signed in.",
        ],
      },
      {
        heading: "Primary navigation",
        bullets: [
          { term: "Dashboard", text: "Account home — quick reorder, recent orders, saved carts and branch picker." },
          { term: "Catalogue", text: "Category browse and search across the full SKU range with account pricing." },
          { term: "Orders", text: "Order history, reorder, scheduled/recurring orders and approvals." },
          { term: "Quotes", text: "Request, review and approve quotes; convert an approved quote to an order." },
          { term: "Account", text: "Users, branches, payment terms, delivery addresses and pricing tier." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Catalogue structure",
        paragraphs: [
          "The catalogue is a three-level hierarchy that mirrors how trade buyers think about building and plumbing supplies, with cross-cutting filters for brand, branch availability and pack size.",
        ],
        bullets: [
          { term: "Departments", text: "Plumbing · Building · Tools & hardware · Safety · Electrical." },
          { term: "Categories", text: "Up to ~40 per department, mapped from the Pronto catalogue export." },
          { term: "Products", text: "SKU detail with account price, branch stock, substitutes and reorder." },
          { term: "Filters", text: "Brand, branch availability, pack/unit size, in-stock-only and previously ordered." },
        ],
      },
      {
        heading: "Account & roles",
        bullets: [
          { term: "Account buyer", text: "Browse, reorder, build carts, place orders within their limit." },
          { term: "Account approver", text: "Approve carts/quotes above a threshold before they become orders." },
          { term: "Account admin", text: "Manage users, branches, delivery addresses and default branch." },
        ],
      },
    ],
  },
  {
    sections: [
      {
        heading: "Key flows mapped to IA",
        bullets: [
          { term: "Reorder", text: "Dashboard → Orders → reorder, or Catalogue → previously ordered → cart." },
          { term: "Account pricing", text: "Pricing shown inline at catalogue, product and cart for the signed-in account." },
          { term: "Branch stock", text: "Branch picker in header drives stock and pickup availability across all pages." },
          { term: "Approvals", text: "Cart/quote → approver queue → approved → order, with status visible in Orders." },
        ],
      },
      {
        heading: "Open IA questions",
        bullets: [
          { term: "Guest catalogue", text: "Should unauthenticated users see the catalogue without pricing? Pending decision." },
          { term: "Branch overrides", text: "Whether branch-level price overrides surface as a separate facet in v1." },
          { term: "Saved lists", text: "Whether saved lists are distinct from saved carts or merged into one concept." },
        ],
      },
    ],
  },
];

export function InformationArchitectureDocument() {
  return <DocumentViewer meta={DOCUMENT_META} pages={PAGES} />;
}
