import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import {
  ProjectCommentsPageContent,
  type ProjectCommentItem,
} from "@/components/app/project-comments-page-content";
import {
  getActivityComments,
  getActivityDocumentVersions,
  getProject,
  getProjectPhaseActivities,
  UXUI_PHASES,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Comments",
};

export default async function ProjectCommentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProject(id);
  const comments: ProjectCommentItem[] = UXUI_PHASES.flatMap((phase) =>
    getProjectPhaseActivities(id, phase)
      .flatMap((activity) => {
        const versions = getActivityDocumentVersions(
          id,
          phase.slug,
          activity.slug,
          activity.label
        );
        const activityComments = getActivityComments(
          id,
          phase.slug,
          activity.slug,
          activity.label,
          versions
        );

        return activityComments.map((comment) => {
          const version = versions.find(
            (item) => item.version === comment.documentVersion
          );

          return {
            id: `${phase.slug}-${activity.slug}-${comment.documentVersion}-${comment.author}-${comment.createdAt}`,
            phase: phase.title,
            phaseTitle: phase.title,
            activityLabel: activity.label,
            activityHref: `/projects/${id}/workflow/${phase.slug}/${activity.slug}`,
            documentTitle: version?.title ?? `${activity.label} summary`,
            documentVersion: comment.documentVersion,
            workflow: version?.triggeredByWorkflow ?? "Manual activity regeneration",
            author: comment.author,
            initials: comment.initials,
            role: comment.role,
            createdAt: comment.createdAt,
            body: comment.body,
            resolved: Boolean(comment.resolved),
          };
        });
      })
  );

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Comments" },
      ]}
    >
      <PageHeader
        eyebrow="Project review"
        title="Comments"
        description="Review comments across every workflow activity, grouped by activity and document version."
      />

      <ProjectCommentsPageContent comments={comments} />
    </AppShell>
  );
}
