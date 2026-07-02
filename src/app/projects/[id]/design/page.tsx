import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { PhaseActivityGrid } from "@/components/app/phase-activity-grid";
import { getProject, UXUI_PHASES } from "@/lib/data";

export const metadata: Metadata = {
  title: "UX/UI Design",
};

export default async function UxPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const phase = UXUI_PHASES.find((item) => item.phase === "Phase 3");

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "UX/UI Design" },
      ]}
    >
      <PageHeader
        eyebrow="Phase 3"
        title="UX/UI Design"
        description="Wireframes for priority journeys, brand refinement, high-fidelity UI, a design system and prototype testing — all aligned to the documented UX/UI workflow."
      />
      {phase ? <PhaseActivityGrid projectId={id} phase={phase} /> : null}
    </AppShell>
  );
}
