import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { PhaseActivityGrid } from "@/components/app/phase-activity-grid";
import { getProject, UXUI_PHASES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Framing",
};

export default async function ContextSheetsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const phase = UXUI_PHASES.find((item) => item.slug === "discovery-and-research");

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Framing" },
      ]}
    >
      <PageHeader
        title="Framing"
        description="Reading Briefing, Pre kickoff stakeholder survey, Project kickoff and 6 more as the evidence base — used to understand business context, current performance, catalogue complexity and the proposed site structure."
      />
      {phase ? <PhaseActivityGrid projectId={id} phase={phase} /> : null}
    </AppShell>
  );
}
