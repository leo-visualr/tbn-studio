import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusDot } from "@/components/app/status-dot";
import { ACTIVITY, PROJECTS, getOrganizationProjects } from "@/lib/data";
import { getDemoSession } from "@/lib/demo-session-server";

const REMAINING: { text: string; sub: string }[] = [
  { text: "Northwind Traders · Phase 3", sub: "Prototype test synthesis, Build handoff" },
  { text: "Acme Wholesale · Phase 1", sub: "Awaiting customer survey input" },
];

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await getDemoSession();
  const visibleProjects =
    session.role === "guest" ? getOrganizationProjects(session.organizationId) : PROJECTS;
  const stats = [
    { label: "Visible projects", value: String(visibleProjects.length) },
    { label: "Avg. UX/UI cycle", value: "3.2", unit: "wks" },
    {
      label: session.role === "guest" ? "Read-only access" : "Awaiting client",
      value: session.role === "guest" ? "On" : "2",
    },
    { label: "Handoffs complete", value: "1", unit: `/ ${visibleProjects.length}` },
  ];
  const remaining = session.role === "guest" ? REMAINING.slice(0, 1) : REMAINING;
  const activity = session.role === "guest"
    ? ACTIVITY.filter((item) => item.text.includes("Northwind") || item.meta.includes("Northwind"))
    : ACTIVITY;

  return (
    <AppShell context="app" crumbs={[{ label: "Overview" }]}>
      <PageHeader
        eyebrow="Tuesday, 2 June 2026"
        title={session.role === "guest" ? "Guest access." : "Good evening, Tom."}
        description={
          session.role === "guest"
            ? "Read-only access to projects shared with your organisation."
            : "Four UX/UI programmes in flight. Two need your attention this week."
        }
        actions={
          session.canEdit ? (
          <Button nativeButton={false} render={<Link href="/projects/new" />}>
            <Plus />
            New project
          </Button>
          ) : null
        }
      />

      {/* Stat strip */}
      <div className="mb-9 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border ring-1 ring-foreground/10 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-4">
            <div className="text-[12px] text-muted-foreground">{s.label}</div>
            <div className="mt-1 font-serif text-[24px]">
              {s.value}
              {s.unit ? (
                <span className="ml-1 font-sans text-[13px] text-muted-foreground">
                  {s.unit}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Projects */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="eyebrow">UX/UI programmes</h2>
            <Link href="/projects" className="text-[12.5px] text-muted-foreground hover:text-foreground">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {visibleProjects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="block">
                <Card className="flex-row items-center gap-4 p-4 transition-shadow hover:ring-foreground/20">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-muted font-serif text-[14px]">
                    {p.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{p.name}</span>
                      <Badge variant={p.status === "complete" ? "default" : "secondary"}>
                        {p.status === "complete" ? "Contract signed" : p.stage}
                      </Badge>
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-muted-foreground">
                      Lead: {p.lead}
                    </div>
                    <Progress value={p.progress} className="mt-2.5 max-w-[260px]" />
                  </div>
                  <span className="text-[12px] text-muted-foreground">{p.updated}</span>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Activity + input */}
        <section>
          <h2 className="eyebrow mb-3">Recent activity</h2>
          <Card className="gap-0 py-0">
            {activity.map((a, i) => (
              <div key={i} className="border-b p-3.5 last:border-b-0">
                <div className="text-[13px]">
                  <span className="font-medium">{a.who}</span> {a.text}
                </div>
                <div className="mt-1 text-[12px] text-muted-foreground">{a.meta}</div>
              </div>
            ))}
          </Card>

          <h2 className="eyebrow mb-3 mt-7">Needs your input</h2>
          <Card className="gap-3 p-4">
            {remaining.map((r, i) => (
              <div key={i} className="flex items-start gap-3">
                <StatusDot status="active" className="mt-1.5" />
                <div>
                  <div className="text-[13px]">{r.text}</div>
                  <div className="text-[12px] text-muted-foreground">{r.sub}</div>
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
