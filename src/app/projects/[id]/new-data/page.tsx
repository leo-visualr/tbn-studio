import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { NewDataWorkspace } from "@/components/app/new-data-workspace";
import { getProject } from "@/lib/data";

export const metadata: Metadata = {
  title: "Data",
};

export default async function NewDataPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "New Data" },
      ]}
    >
      <NewDataWorkspace projectId={id} />
    </AppShell>
  );
}
