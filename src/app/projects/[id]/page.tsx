import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Database, Layers3, Smartphone } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { ProjectActionsMenu } from "@/components/app/project-actions-menu";
import { ProjectApproversWidget } from "@/components/app/project-approvers-widget";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getProject,
  getProjectApprovers,
  getProjectDataItems,
  getProjectSummary,
} from "@/lib/data";
import {
  PROJECT_LEVELS,
  getProjectSurfaceGroups,
  getV2FoundationArtifacts,
} from "@/lib/project-v2";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = getProject(id);
  return { title: project.name };
}

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const summary = getProjectSummary(id);
  const foundationArtifacts = getV2FoundationArtifacts(id);
  const dataItems = getProjectDataItems(id);
  const surfaceGroups = getProjectSurfaceGroups(id);

  const icons = {
    foundation: Layers3,
    data: Database,
    surfaces: Smartphone,
  };

  const levelStats = {
    foundation: `${foundationArtifacts.length} mapped decisions`,
    data: `${dataItems.length} evidence items`,
    surfaces: `${surfaceGroups.length} surface groups`,
  };

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[{ label: project.name, href: `/projects/${id}` }, { label: "Dashboard" }]}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href="/projects"
                  aria-label="Return to Projects"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <ArrowLeft className="size-4 shrink-0 opacity-70" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Return to Projects</TooltipContent>
          </Tooltip>
          <h1 className="title-serif text-[30px] leading-tight">{project.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <ProjectApproversWidget
            projectId={id}
            approvers={getProjectApprovers(id)}
            policy={project.approvalPolicy}
          />
          <ProjectActionsMenu projectId={id} projectName={project.name} />
        </div>
      </div>

      <Card className="mb-6 gap-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="title-serif text-[22px] leading-tight">{summary.headline}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              {summary.narrative}
            </p>
          </div>
          <Badge variant="outline">Concept to MVP</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {summary.highlights.map((highlight) => (
            <div key={highlight.label} className="rounded-lg border bg-muted/30 p-3">
              <div className="eyebrow mb-1">{highlight.label}</div>
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                {highlight.text}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {PROJECT_LEVELS.map((level) => {
          const Icon = icons[level.href];
          return (
            <Card key={level.href} className="gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg border bg-background">
                  <Icon className="size-4" />
                </span>
                <Badge variant={level.href === "surfaces" ? "default" : "secondary"}>
                  {levelStats[level.href]}
                </Badge>
              </div>
              <div>
                <h2 className="title-serif text-[20px] leading-tight">{level.label}</h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                  {level.summary}
                </p>
              </div>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href={`/projects/${id}/${level.href}`} />}
                className="mt-auto w-fit"
              >
                Open {level.label}
                <ArrowRight />
              </Button>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
