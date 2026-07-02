import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { NewProjectDialog } from "@/components/app/new-project-dialog";
import {
  ProjectsTable,
  type ProjectsTableWorkspace,
} from "@/components/app/projects-table";
import { Input } from "@/components/ui/input";
import {
  PROJECTS,
  TBNOS_WORKFLOWS,
  getOrganization,
  getOrganizationProjects,
} from "@/lib/data";
import { getDemoSession } from "@/lib/demo-session-server";

export const metadata: Metadata = {
  title: "Projects",
};

export default async function ProjectsPage() {
  const session = await getDemoSession();
  const visibleProjects =
    session.role === "guest" ? getOrganizationProjects(session.organizationId) : PROJECTS;

  const workspaces: Record<string, ProjectsTableWorkspace> = {};
  for (const project of visibleProjects) {
    if (!workspaces[project.organizationId]) {
      const organization = getOrganization(project.organizationId);
      workspaces[project.organizationId] = {
        name: organization.name,
        primaryDomain: organization.primaryDomain,
      };
    }
  }

  const workflowOptions = TBNOS_WORKFLOWS.map((workflow) => ({
    id: workflow.id,
    name: workflow.name,
    complexity: workflow.complexity,
  }));

  return (
    <AppShell context="app" crumbs={[{ label: "Projects" }]}>
      <PageHeader
        title="Projects"
        description={
          session.role === "guest"
            ? "Read-only projects shared with your organisation."
            : "Tenant-scoped projects across company workspaces and subdomains."
        }
        actions={session.canEdit ? <NewProjectDialog /> : null}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-4 text-[13px]">
          <button className="border-b-2 border-foreground pb-1 font-medium">
            All <span className="text-muted-foreground">{visibleProjects.length}</span>
          </button>
          <button className="pb-1 text-muted-foreground hover:text-foreground">
            Active{" "}
            <span className="opacity-60">
              {visibleProjects.filter((project) => project.status === "active").length}
            </span>
          </button>
          <button className="pb-1 text-muted-foreground hover:text-foreground">
            Complete{" "}
            <span className="opacity-60">
              {visibleProjects.filter((project) => project.status === "complete").length}
            </span>
          </button>
        </div>
        <Input
          placeholder="Search projects…"
          className="ml-auto h-8 w-full max-w-[220px]"
        />
      </div>

      <ProjectsTable
        projects={visibleProjects}
        workspaces={workspaces}
        workflows={workflowOptions}
        canEdit={session.canEdit}
      />
    </AppShell>
  );
}
