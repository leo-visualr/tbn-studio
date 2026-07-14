import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { FoundationArtifacts } from "@/components/app/foundation-artifacts";
import { getProject } from "@/lib/data";
import { getV2FoundationArtifacts } from "@/lib/project-v2";

export const metadata: Metadata = {
  title: "Foundation",
};

export default async function ProjectFoundationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const mappedLabels = getV2FoundationArtifacts(id).map(
    (artifact) => artifact.label
  );

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Foundation" },
      ]}
    >
      <FoundationArtifacts projectId={id} mappedLabels={mappedLabels} />
    </AppShell>
  );
}
