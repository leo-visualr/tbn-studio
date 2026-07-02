import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MessageSquare } from "lucide-react";

import { ActivityActionsMenu } from "@/components/app/activity-actions-menu";
import { ActivityAgentPanel } from "@/components/app/activity-agent-panel";
import { ActivityStatusControls } from "@/components/app/activity-status-controls";
import { ActivityTitle } from "@/components/app/activity-title";
import { AppShell } from "@/components/app/app-shell";
import { CommentsListSheet } from "@/components/app/comments-list-sheet";
import { MeridianDesignSystemCatalog } from "@/components/app/meridian-design-system-catalog";
import { GenerateWithAgentButton } from "@/components/app/generate-with-agent-button";
import { PageHeader } from "@/components/app/page-header";
import { SitemapDocument, SITEMAP_ROUTE_COUNT } from "@/components/app/sitemap-document";
import { TailwindDesignTokensContent } from "@/components/app/tailwind-design-tokens-content";
import { UseCasesDocument, USE_CASE_COUNT } from "@/components/app/use-cases-document";
import { UserJourneysDocument } from "@/components/app/user-journeys-document";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getActivityDocumentVersions,
  getProject,
  getSourceArtifacts,
  getTbnosActivityModel,
} from "@/lib/data";
import { FOUNDATION_PAGES, getFoundationPage } from "@/lib/project-v2";

export function generateStaticParams() {
  return FOUNDATION_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getFoundationPage(slug);
  return { title: page ? page.label : "Foundation" };
}

export default async function ProjectFoundationDetailPage({
  params,
}: {
  params: Promise<{ id: string; slug: string }>;
}) {
  const { id, slug } = await params;
  const project = getProject(id);
  const page = getFoundationPage(slug);

  if (!page) {
    notFound();
  }

  const isDesignTokensPage = page.slug === "design-tokens";
  const isDesignSystemPage = page.slug === "design-system";
  const isUseCasesPage = page.slug === "use-cases-and-task-flows";
  const isUserJourneysPage = page.slug === "user-journeys";
  const isSitemapPage = page.slug === "sitemap";

  // The design tokens, design system, use-cases, user-journeys and sitemap
  // pages reuse the Briefing activity chrome (back-arrow title header,
  // status/controls bar, agent panel) with their own content as the body.
  // Source artifacts are borrowed from the briefing activity so the controls
  // bar feels populated.
  if (
    isDesignTokensPage ||
    isDesignSystemPage ||
    isUseCasesPage ||
    isUserJourneysPage ||
    isSitemapPage
  ) {
    const sourceArtifacts = getSourceArtifacts(id, "discovery-and-research", "briefing");
    const modelBundle = getTbnosActivityModel("discovery-and-research", "briefing", id);
    const documentVersions = getActivityDocumentVersions(
      id,
      "discovery-and-research",
      "briefing",
      page.label
    );

    return (
      <AppShell
        context="project"
        projectId={id}
        crumbs={[
          { label: project.name, href: `/projects/${id}` },
          { label: "Foundation", href: `/projects/${id}/foundation` },
          { label: page.label },
        ]}
      >
        <div className="mb-7 flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={`/projects/${id}/foundation`}
                    aria-label="Return to Foundation"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                }
              >
                <ArrowLeft className="size-4 shrink-0 opacity-70" />
              </TooltipTrigger>
              <TooltipContent side="bottom">Return to Foundation</TooltipContent>
            </Tooltip>
            <ActivityTitle
              title={page.label}
              description={page.description}
              count={
                isUseCasesPage
                  ? USE_CASE_COUNT
                  : isSitemapPage
                    ? SITEMAP_ROUTE_COUNT
                    : undefined
              }
              countLabel={
                isUseCasesPage
                  ? `use ${USE_CASE_COUNT === 1 ? "case" : "cases"}`
                  : isSitemapPage
                    ? `${SITEMAP_ROUTE_COUNT === 1 ? "route" : "routes"}`
                    : undefined
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <GenerateWithAgentButton />
            {modelBundle ? (
              <ActivityActionsMenu
                artifactLabel={page.label}
                model={modelBundle.resolved}
                versions={documentVersions}
              />
            ) : null}
          </div>
        </div>

        <div className="mb-7 flex flex-wrap items-center gap-3">
          <ActivityStatusControls
            initialWorkflowStatus="in-progress"
            initialApprovalStatus="waiting-approval"
            versions={
              documentVersions.length > 0
                ? documentVersions.map((v, index) => ({
                    version: v.version,
                    workflowStatus: v.status === "active" ? "in-progress" : "done",
                    approvalStatus:
                      v.status === "active"
                        ? "waiting-approval"
                        : index === 0
                          ? "approved"
                          : "not-approved",
                  }))
                : undefined
            }
          />
          <div className="ml-auto flex w-fit items-center gap-1 rounded-lg border bg-[#F9F9FA] p-0.5">
            <Tooltip>
              <CommentsListSheet
                trigger={
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        className="flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-background px-2 text-[12px] font-medium leading-none text-[#40412F] shadow-[0_0_0_1px_var(--color-border)] transition-colors [&_svg]:text-[#46464A]"
                      />
                    }
                  >
                    <MessageSquare className="size-3" />
                    Comments
                  </TooltipTrigger>
                }
              />
              <TooltipContent>View and add review comments</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="space-y-6">
          {isUseCasesPage ? (
            <UseCasesDocument projectId={id} />
          ) : isUserJourneysPage ? (
            <UserJourneysDocument projectId={id} />
          ) : isSitemapPage ? (
            <SitemapDocument />
          ) : isDesignSystemPage ? (
            <MeridianDesignSystemCatalog />
          ) : (
            <TailwindDesignTokensContent />
          )}
        </div>

        <ActivityAgentPanel
          projectId={id}
          activityLabel={page.label}
          prerequisites={[]}
          sourceArtifacts={sourceArtifacts}
          hideContext
          composerPlaceholder={
            isUseCasesPage
              ? "Tell the agent what to change in the use cases and task flows. For example: add a guest checkout flow, map the returns and credit path, split approval into single and multi-step variants, or document the substitution rules in more detail."
              : isUserJourneysPage
                ? "Tell the agent what to change in the user journeys. For example: add an onboarding journey for new accounts, map the returns and credit journey, expand the approval handoff, or add a churn-risk reactivation path."
                : isSitemapPage
                ? "Tell the agent what to change in the sitemap. For example: add a guest catalogue route, split checkout into separate delivery and pickup paths, promote quotes into the MVP scope, or add a saved-lists route under the account."
                : isDesignSystemPage
                ? "Tell the agent what to change in the design system. For example: add a new card variant, define loading and empty states for tables, tighten the form field spacing, or document a destructive button pattern."
                : "Tell the agent what to change in the design tokens. For example: shift the primary brand colour to a deeper green, add a warmer neutral scale, increase the base radius, or switch the body typeface to a serif."
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Foundation", href: `/projects/${id}/foundation` },
        { label: page.label },
      ]}
    >
      <PageHeader
        eyebrow={page.eyebrow}
        title={page.label}
        description={page.description}
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/projects/${id}/foundation`} />}
          >
            <ArrowLeft />
            Back to Foundation
          </Button>
        }
      />

      <div className="grid gap-3 lg:grid-cols-3">
        {page.sections.map((section) => (
          <Card key={section.label} className="gap-4 p-4">
            <div>
              <div className="eyebrow mb-1">Section</div>
              <h2 className="font-medium leading-tight">{section.label}</h2>
            </div>
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {section.description}
            </p>
            <div className="space-y-2">
              {section.items.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-[12.5px]"
                >
                  <CheckCircle2 className="size-3.5 text-muted-foreground" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
