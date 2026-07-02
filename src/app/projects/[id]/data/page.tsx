import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Database, Plus } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { DataExplorer } from "@/components/app/data-list";
import { Button } from "@/components/ui/button";
import { getProject, getProjectDataItems } from "@/lib/data";
import { getDemoSession } from "@/lib/demo-session-server";
import { getV2DataEvidence } from "@/lib/project-v2";

export const metadata: Metadata = {
  title: "Data",
};

export default async function ProjectDataPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getDemoSession();
  const project = getProject(id);
  const items = getProjectDataItems(id);
  const mappedEvidence = getV2DataEvidence(id);

  const generated = items.filter((item) => item.generatedBy);
  const uploaded = items.filter((item) => !item.generatedBy);
  const totalLinks = items.reduce(
    (sum, item) => sum + item.usedIn.length + (item.generatedBy ? 1 : 0),
    0
  );

  const stats = [
    { key: "all" as const, label: "Pieces of data", value: items.length },
    { key: "mapped" as const, label: "Mapped evidence", value: mappedEvidence.length },
    { key: "generated" as const, label: "Generated documents", value: generated.length },
    { key: "uploaded" as const, label: "Uploaded inputs", value: uploaded.length },
  ];

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[{ label: project.name, href: `/projects/${id}` }, { label: "Data" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="title-serif text-[30px] leading-tight">Data</h1>
          <span
            className="inline-flex h-5 min-w-5 shrink-0 cursor-default items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium leading-none text-muted-foreground"
            title={`${items.length} ${items.length === 1 ? "piece of data" : "pieces of data"}`}
          >
            {items.length}
          </span>
        </div>
        {session.canEdit ? (
          <Button
            nativeButton={false}
            render={<Link href={`/projects/${id}/new-data`} />}
            className="rounded-[8px] border-[0.5px] border-[#008052]"
          >
            <Plus />
            Add new data
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed py-14 text-center">
          <Database className="mx-auto mb-3 size-5 text-muted-foreground" />
          <p className="text-[13.5px] text-muted-foreground">
            No data has been added to this project yet.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <Suspense fallback={null}>
            <DataExplorer
              projectId={id}
              items={items}
              stats={stats}
              mappedEvidenceIds={mappedEvidence.map((item) => item.id)}
            />
          </Suspense>

          <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
            <ArrowRight className="size-3.5 shrink-0" />
            Generated documents flow forward into the next decision, surface, or prompt.
            <span className="tabular-nums">{totalLinks}</span> lineage links across this project.
          </p>
        </div>
      )}
    </AppShell>
  );
}
