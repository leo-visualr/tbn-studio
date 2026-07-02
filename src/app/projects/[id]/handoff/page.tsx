import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { PhaseActivityGrid } from "@/components/app/phase-activity-grid";
import { getProject, UXUI_PHASES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Build handoff",
};

export default async function ContractsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const phase = UXUI_PHASES.find((item) => item.phase === "Phase 4");

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Build handoff" },
      ]}
    >
      <PageHeader
        eyebrow="Phase 4"
        title="Build handoff"
        description="Developer handoff pack, Statement of Work and final handoff review with the client."
      />
      {phase ? <PhaseActivityGrid projectId={id} phase={phase} /> : null}
    </AppShell>
  );
}
