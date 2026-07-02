import type { Metadata } from "next";
import { Plus } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusDot } from "@/components/app/status-dot";
import { getProject } from "@/lib/data";
import { getDemoSession } from "@/lib/demo-session-server";

const QUESTIONS = [
  { n: "Q1", q: "How do you place most of your orders today?", type: "Single choice", options: ["Phone", "Email / fax", "Account manager", "Existing portal"] },
  { n: "Q2", q: "What stops you from ordering online?", type: "Text", hint: "Long-text response" },
  { n: "Q3", q: "How important is seeing your account pricing online?", type: "Rating", hint: "Scale 1–5" },
];

const BREAKDOWN = [
  { label: "Phone", pct: 48 },
  { label: "Account manager", pct: 31 },
  { label: "Existing portal", pct: 14 },
  { label: "Email / fax", pct: 7 },
];

export const metadata: Metadata = {
  title: "Surveys",
};

export default async function SurveysPage({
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
      crumbs={[{ label: project.name, href: `/projects/${id}` }, { label: "Surveys" }]}
    >
      <PageHeader
        eyebrow="Built by TBN, on the client's behalf"
        title="Surveys"
        description="Create surveys and send them to the client's own customers. Replaces Google Forms."
        actions={
          session.canEdit ? (
            <Button>
              <Plus />
              New survey
            </Button>
          ) : null
        }
      />

      <div className="grid gap-7 lg:grid-cols-[1fr_300px]">
        {/* Builder */}
        <div>
          <Card className="mb-4 gap-1 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-serif text-[19px]">Northwind Trade Customer Survey</div>
              <Badge>
                <StatusDot status="active" className="mr-1" />
                Live
              </Badge>
            </div>
            <p className="text-[12.5px] text-muted-foreground">
              Understanding how trade accounts order today and what would move them online.
            </p>
          </Card>

          <div className="space-y-2.5">
            {QUESTIONS.map((q) => (
              <Card key={q.n} className="gap-0 p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-[12px] text-muted-foreground">{q.n}</span>
                  <div className="flex-1">
                    <div className="text-[13.5px] font-medium">{q.q}</div>
                    {q.options ? (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {q.options.map((o) => (
                          <Badge key={o} variant="secondary">
                            {o}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-1 text-[12.5px] text-muted-foreground">{q.hint}</div>
                    )}
                  </div>
                  <Badge variant="outline">{q.type}</Badge>
                </div>
              </Card>
            ))}
            {session.canEdit ? (
              <button className="flex w-full items-center justify-center rounded-lg border border-dashed py-2.5 text-[13px] text-muted-foreground hover:text-foreground">
                + Add question
              </button>
            ) : null}
          </div>
        </div>

        {/* Responses */}
        <aside>
          <h2 className="eyebrow mb-3">Responses</h2>
          <Card className="mb-3 gap-2 p-4">
            <div className="font-serif text-[26px]">
              42<span className="ml-1 font-sans text-[14px] text-muted-foreground">/ ~120 invited</span>
            </div>
            <Progress value={35} />
            <p className="text-[12px] text-muted-foreground">35% response rate · closes 14 June</p>
          </Card>
          <Card className="gap-2 p-4">
            <div className="eyebrow mb-1">Q1 · ordering today</div>
            <div className="space-y-2 text-[12.5px]">
              {BREAKDOWN.map((b) => (
                <div key={b.label}>
                  <div className="mb-1 flex justify-between">
                    <span>{b.label}</span>
                    <span className="text-muted-foreground">{b.pct}%</span>
                  </div>
                  <Progress value={b.pct} />
                </div>
              ))}
            </div>
          </Card>
          {session.canEdit ? (
            <Button variant="outline" className="mt-3 w-full">
              Send reminders
            </Button>
          ) : null}
        </aside>
      </div>
    </AppShell>
  );
}
