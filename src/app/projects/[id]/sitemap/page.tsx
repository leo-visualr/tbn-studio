import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusDot } from "@/components/app/status-dot";
import { getProject, type SectionStatus } from "@/lib/data";
import { getDemoSession } from "@/lib/demo-session-server";

const NODES: {
  label: string;
  meta?: string;
  status: SectionStatus;
  children: string[];
  muted?: boolean;
}[] = [
  {
    label: "Catalogue",
    meta: "14 categories",
    status: "done",
    children: ["Category landing", "Product listing", "Product detail", "Account pricing", "Stock by branch"],
  },
  {
    label: "Account",
    status: "done",
    children: ["Dashboard", "Order history", "Saved carts", "Reorder", "Users & approvals", "Invoices"],
  },
  {
    label: "Cart & Checkout",
    status: "done",
    children: ["Cart", "Delivery / pickup", "PO number", "Approval step", "Confirmation"],
  },
  {
    label: "Support",
    status: "active",
    children: ["Contact branch", "Request account", "Help centre"],
  },
  {
    label: "Content (Phase 2)",
    status: "locked",
    muted: true,
    children: ["Trade resources", "Brand pages"],
  },
];

export const metadata: Metadata = {
  title: "Sitemap",
};

export default async function SitemapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getDemoSession();
  const project = getProject(id);

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[{ label: project.name, href: `/projects/${id}` }, { label: "Sitemap" }]}
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow mb-2">Proposed store structure</div>
          <h1 className="title-serif text-[28px] leading-tight">Sitemap</h1>
          <p className="mt-1.5 max-w-prose text-[15px] text-muted-foreground">
            The information architecture for Northwind&apos;s new B2B store. Drafted from
            the roadmap, refined before wireframes.
          </p>
        </div>
        <div className="flex gap-2">
          {session.canEdit ? (
            <Button variant="outline" size="sm">
              Regenerate
            </Button>
          ) : null}
          <Button size="sm" nativeButton={false} render={<Link href={`/projects/${id}/design`} />}>
            Continue to UX
          </Button>
        </div>
      </div>

      <Card className="p-6">
        <div className="min-w-[640px]">
          <div className="mb-4 flex items-center gap-2">
            <Badge className="font-serif">Home</Badge>
            <span className="text-[12px] text-muted-foreground">
              Trade landing · account sign-in prompt
            </span>
          </div>

          <div className="space-y-5 border-l pl-4">
            {NODES.map((n) => (
              <div key={n.label}>
                <div className="-ml-[21px] flex items-center gap-2">
                  <StatusDot status={n.status} />
                  <span className={`ml-1 font-medium ${n.muted ? "text-muted-foreground" : ""}`}>
                    {n.label}
                  </span>
                  {n.meta ? (
                    <span className="text-[12px] text-muted-foreground">{n.meta}</span>
                  ) : null}
                </div>
                <div className={`mt-2 flex flex-wrap gap-1.5 pl-5 ${n.muted ? "opacity-70" : ""}`}>
                  {n.children.map((c) => (
                    <Badge key={c} variant="outline">
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="mt-4 flex-row items-center gap-3 p-4">
        <Badge variant="secondary">
          <Sparkles className="mr-0.5" />
          AI note
        </Badge>
        <p className="text-[12.5px] text-muted-foreground">
          Account section is unusually deep for a trade store — survey responses confirm
          reorder & order history are the top requests. Prioritise these in wireframes.
        </p>
      </Card>
    </AppShell>
  );
}
