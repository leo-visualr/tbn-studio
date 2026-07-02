import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AppShell } from "@/components/app/app-shell";
import { ActivityTitle } from "@/components/app/activity-title";
import { NewUseCaseForm } from "@/components/app/new-use-case-form";
import { getProject } from "@/lib/data";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const metadata: Metadata = {
  title: "New use case",
};

export default async function NewUseCasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const backHref = `/projects/${id}/foundation/use-cases-and-task-flows`;

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Foundation", href: `/projects/${id}/foundation` },
        { label: "Use cases and task flows", href: backHref },
        { label: "New use case" },
      ]}
    >
      <div className="mb-7 flex items-start gap-2.5">
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href={backHref}
                aria-label="Return to use cases and task flows"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            }
          >
            <ArrowLeft className="size-4 shrink-0 opacity-70" />
          </TooltipTrigger>
          <TooltipContent side="bottom">Back to use cases</TooltipContent>
        </Tooltip>
        <ActivityTitle
          title="New use case"
          description="Write the Brief — the human source of truth for what this feature does, who it serves, and the rules that govern it. The technical Build Spec is derived from it later, so keep the intent and the rules unambiguous."
        />
      </div>

      <NewUseCaseForm projectId={id} />
    </AppShell>
  );
}
