import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PhaseActivityGrid } from "@/components/app/phase-activity-grid";
import { getProject, UXUI_PHASES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Definition and prioritisation",
};

export default async function RoadmapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const phase = UXUI_PHASES.find((item) => item.phase === "Phase 2");

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[{ label: project.name, href: `/projects/${id}` }, { label: "Definition and prioritisation" }]}
    >
      <div className="mb-7">
        <div className="eyebrow mb-2">Phase 2</div>
        <h1 className="title-serif text-[28px] leading-tight">Definition and prioritisation</h1>
        <p className="mt-1.5 max-w-prose text-[15px] text-muted-foreground">
          A generated summary of the active definition inputs, prioritised decisions and
          remaining optional planning work.
        </p>
      </div>

      {phase ? <PhaseActivityGrid projectId={id} phase={phase} /> : null}
    </AppShell>
  );
}
