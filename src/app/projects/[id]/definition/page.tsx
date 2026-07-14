import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PhaseActivityGrid } from "@/components/app/phase-activity-grid";
import { getProject, UXUI_PHASES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Behaviour",
};

export default async function RoadmapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const phase = UXUI_PHASES.find((item) => item.slug === "definition-and-prioritisation");

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[{ label: project.name, href: `/projects/${id}` }, { label: "Behaviour" }]}
    >
      <div className="mb-7">
        <h1 className="title-serif text-[28px] leading-tight">Behaviour</h1>
        <p className="mt-1.5 max-w-prose text-[15px] text-muted-foreground">
          A generated summary of the active definition inputs, prioritised decisions and
          remaining optional planning work.
        </p>
      </div>

      {phase ? <PhaseActivityGrid projectId={id} phase={phase} /> : null}
    </AppShell>
  );
}
