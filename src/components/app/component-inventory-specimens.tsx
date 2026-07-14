"use client";

// Isolated specimens for the /components registry: each app component is
// mounted on its own with dummy props from src/lib data, so the preview shows
// only the component — never the page around it. Components that own a routed
// page, overlay, or canvas workflow have no entry here and fall back to a
// documented placeholder in the registry.

import { Suspense, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ActivityTitle } from "@/components/app/activity-title";
import { BriefingDocument } from "@/components/app/briefing-document";
import { CustomerUsersManager } from "@/components/app/customer-users-manager";
import { DataExplorer } from "@/components/app/data-list";
import { DesignSystemCatalog } from "@/components/app/design-system-catalog";
import { FoundationArtifacts } from "@/components/app/foundation-artifacts";
import { InvoiceDownloadButton } from "@/components/app/invoice-download-button";
import { NewUseCaseForm } from "@/components/app/new-use-case-form";
import { ProjectsTable, type ProjectsTableWorkspace } from "@/components/app/projects-table";
import { SendSowDialog } from "@/components/app/send-sow-dialog";
import { ShareDialog } from "@/components/app/share-dialog";
import { SurfaceRegenShader } from "@/components/app/surface-regen-shader";
import { CHANGE_LOG, ChangeLogTimeline } from "@/components/app/change-log-timeline";
import { CommentsListSheet } from "@/components/app/comments-list-sheet";
import { ContextSheets } from "@/components/app/context-sheets";
import { FeatureToggles } from "@/components/app/feature-toggles";
import { FoundationArtifactPreview } from "@/components/app/foundation-artifact-preview";
import { GenerateVersionButton } from "@/components/app/generate-version-button";
import { GenerateWithAgentButton } from "@/components/app/generate-with-agent-button";
import { GenerationDocumentsPanel } from "@/components/app/generation-documents-panel";
import { GenerationModelFiles } from "@/components/app/generation-model-files";
import { HistoryCard, type HistoryVersionEntry } from "@/components/app/history-card";
import { InformationArchitectureDocument } from "@/components/app/information-architecture-document";
import { LlmProviders } from "@/components/app/llm-providers";
import { MeridianDesignSystemCatalog } from "@/components/app/meridian-design-system-catalog";
import { NewDataWorkspace } from "@/components/app/new-data-workspace";
import { NewProjectDialog } from "@/components/app/new-project-dialog";
import { NewProjectIdentityFields } from "@/components/app/new-project-identity-fields";
import { PersonasDocument } from "@/components/app/personas-document";
import { PhaseActivityGrid } from "@/components/app/phase-activity-grid";
import { PhaseProgressCard } from "@/components/app/phase-overview-card";
import { ProjectSummaryCard } from "@/components/app/project-summary-card";
import { ProjectTasksCard } from "@/components/app/project-tasks-card";
import { RoadmapBoard } from "@/components/app/roadmap-board";
import { SitemapDocument } from "@/components/app/sitemap-document";
import { SourceArtifacts } from "@/components/app/source-artifacts";
import { StatementOfWorkDocument } from "@/components/app/statement-of-work-document";
import { StudioThemeSelector } from "@/components/app/studio-theme-selector";
import { SurfaceGitButton } from "@/components/app/surface-git-button";
import { SurfaceUpdateButton } from "@/components/app/surface-update-button";
import { TailwindDesignTokensContent } from "@/components/app/tailwind-design-tokens-content";
import { TailwindStandardsExplorer } from "@/components/app/tailwind-standards-explorer";
import { ThemePreviewFrame } from "@/components/app/theme-preview-frame";
import { ThemeSelector } from "@/components/app/theme-selector";
import { TriageList } from "@/components/app/triage-list";
import { UseCasesDocument } from "@/components/app/use-cases-document";
import { UserJourneysDocument } from "@/components/app/user-journeys-document";
import { VersionApprovalControl } from "@/components/app/version-approval-control";
import {
  ApproversEditor,
  assignmentsFromApprovers,
  type AreaAssignments,
} from "@/components/app/approvers-editor";
import { NewProjectApproversFields } from "@/components/app/new-project-approvers-fields";
import { ProjectApproversCard } from "@/components/app/project-approvers-card";
import { WireframesDocument } from "@/components/app/wireframes-document";
import { WorkflowArtifacts } from "@/components/app/workflow-artifacts";
import {
  PEOPLE,
  PROJECTS,
  SOURCE_ARTIFACTS,
  TBNOS_WORKFLOWS,
  UXUI_PHASES,
  getOrganization,
  getProjectApprovers,
  getOrganizationMemberships,
  getOrganizationProjects,
  getOrganizationTransactions,
  getProjectDataItems,
} from "@/lib/data";
import {
  FOUNDATION_MAPPING,
  getV2DataEvidence,
  getV2FoundationArtifacts,
} from "@/lib/project-v2";

const SAMPLE_PROJECT_ID = "northwind";

const SAMPLE_GENERATION_DOCUMENTS = [
  {
    id: "brief",
    title: "Discovery brief",
    type: "Brief",
    description: "Client goals, constraints, and current operating model.",
    required: true,
  },
  {
    id: "comments",
    title: "Stakeholder comments",
    type: "Comments",
    description: "Inline notes captured during the latest review.",
    defaultIncluded: true,
  },
];

const SAMPLE_HISTORY_VERSIONS: HistoryVersionEntry[] = [
  {
    version: "v2",
    title: "Refined after stakeholder review",
    summary: "Tightened the buying-path narrative and folded in survey findings.",
    author: "Bruna Junqueira",
    time: "2 days ago",
    status: "Current",
    current: true,
  },
  {
    version: "v1",
    title: "First generated draft",
    summary: "Initial synthesis from the briefing and context sheets.",
    author: "TBN Studio Agent",
    time: "Last week",
    status: "Archived",
  },
];

function DataExplorerSpecimen() {
  const items = getProjectDataItems("meridian");
  const mappedEvidence = getV2DataEvidence("meridian");
  const generated = items.filter((item) => item.generatedBy);
  const stats = [
    { key: "all" as const, label: "Pieces of data", value: items.length },
    { key: "mapped" as const, label: "Mapped evidence", value: mappedEvidence.length },
    { key: "generated" as const, label: "Generated documents", value: generated.length },
    { key: "uploaded" as const, label: "Uploaded inputs", value: items.length - generated.length },
  ];

  return (
    <Suspense fallback={null}>
      <DataExplorer
        projectId="meridian"
        items={items}
        stats={stats}
        mappedEvidenceIds={mappedEvidence.map((item) => item.id)}
      />
    </Suspense>
  );
}

function ProjectsTableSpecimen() {
  const projects = PROJECTS.slice(0, 4);
  const workspaces: Record<string, ProjectsTableWorkspace> = {};
  for (const project of projects) {
    if (!workspaces[project.organizationId]) {
      const organization = getOrganization(project.organizationId);
      workspaces[project.organizationId] = {
        name: organization.name,
        primaryDomain: organization.primaryDomain,
      };
    }
  }
  const workflows = TBNOS_WORKFLOWS.map((workflow) => ({
    id: workflow.id,
    name: workflow.name,
    complexity: workflow.complexity,
  }));

  return (
    <ProjectsTable
      projects={projects}
      workspaces={workspaces}
      workflows={workflows}
      canEdit={false}
    />
  );
}

function ApproversEditorSpecimen() {
  const [assignments, setAssignments] = useState<AreaAssignments>(() =>
    assignmentsFromApprovers(getProjectApprovers(SAMPLE_PROJECT_ID))
  );
  const [policy, setPolicy] = useState<"any" | "all">("all");

  return (
    <ApproversEditor
      people={PEOPLE.map((person) => ({
        name: person.name,
        initials: person.initials,
        role: person.role,
      }))}
      assignments={assignments}
      onAssignmentsChange={setAssignments}
      policy={policy}
      onPolicyChange={setPolicy}
    />
  );
}

function ProjectApproversCardSpecimen() {
  const [assignments, setAssignments] = useState<AreaAssignments>(() =>
    assignmentsFromApprovers(getProjectApprovers(SAMPLE_PROJECT_ID))
  );
  const [policy, setPolicy] = useState<"any" | "all">("all");

  return (
    <ProjectApproversCard
      assignments={assignments}
      onAssignmentsChange={setAssignments}
      policy={policy}
      onPolicyChange={setPolicy}
    />
  );
}

function HistoryCardSpecimen() {
  const [versions, setVersions] = useState(SAMPLE_HISTORY_VERSIONS);
  const [selected, setSelected] = useState(SAMPLE_HISTORY_VERSIONS[0].version);

  return (
    <HistoryCard
      itemName="Briefing"
      versions={versions}
      setVersions={setVersions}
      selectedVersion={selected}
      onSelectVersion={setSelected}
      changeLog={CHANGE_LOG.slice(0, 3)}
    />
  );
}

const APP_SPECIMENS: Record<string, () => ReactNode> = {
  "version-approval-control": () => (
    <VersionApprovalControl
      versions={[
        {
          version: "v3",
          label: "Trade & branch context",
          updated: "2h ago",
          approvals: [{ name: "Tom Sawyer", initials: "TS", approvedAt: "1h ago" }],
        },
        {
          version: "v2",
          label: "Stakeholder notes merged",
          updated: "Yesterday",
          approvals: [
            { name: "Tom Sawyer", initials: "TS", approvedAt: "Yesterday" },
            { name: "Dana Keller", initials: "DK", approvedAt: "Yesterday" },
          ],
        },
      ]}
      approvers={[
        { name: "Tom Sawyer", initials: "TS", role: "TBN Admin", areas: ["framing", "behaviour"] },
        { name: "Dana Keller", initials: "DK", role: "Client Admin", areas: ["framing", "behaviour"] },
      ]}
      policy="all"
    />
  ),
  "project-approvers-card": () => <ProjectApproversCardSpecimen />,
  "approvers-editor": () => <ApproversEditorSpecimen />,
  "new-project-approvers-fields": () => <NewProjectApproversFields />,
  "activity-title": () => (
    <ActivityTitle
      title="Context Sheets"
      description="Reusable context about the business, operating model and constraints."
      count={8}
      countLabel="sheets"
    />
  ),
  "briefing-document": () => <BriefingDocument />,
  "change-log-timeline": () => <ChangeLogTimeline entries={CHANGE_LOG.slice(0, 3)} />,
  "comments-list-sheet": () => (
    <CommentsListSheet
      trigger={<Button variant="outline" type="button">Open comments</Button>}
    />
  ),
  "customer-users-manager": () => (
    <CustomerUsersManager
      organizationId="northwind"
      initialUsers={getOrganizationMemberships("northwind")}
      projects={getOrganizationProjects("northwind")}
    />
  ),
  "data-list": () => <DataExplorerSpecimen />,
  "design-system-catalog": () => <DesignSystemCatalog />,
  "document-viewer": () => <BriefingDocument />,
  "foundation-artifacts": () => (
    <FoundationArtifacts
      projectId="meridian"
      mappedLabels={getV2FoundationArtifacts("meridian").map(
        (artifact) => artifact.label
      )}
    />
  ),
  "context-sheets": () => <ContextSheets />,
  "feature-toggles": () => <FeatureToggles />,
  "foundation-artifact-preview": () => (
    <div className="max-w-sm">
      <FoundationArtifactPreview preview={FOUNDATION_MAPPING[0].preview} />
    </div>
  ),
  "generate-version-button": () => (
    <GenerateVersionButton
      prerequisites={[
        { label: "Briefing approved", done: true },
        { label: "Context sheets mapped", done: true },
      ]}
      sourceArtifacts={SOURCE_ARTIFACTS.slice(0, 2)}
    />
  ),
  "generate-with-agent-button": () => <GenerateWithAgentButton />,
  "generation-documents-panel": () => (
    <GenerationDocumentsPanel documents={SAMPLE_GENERATION_DOCUMENTS} />
  ),
  "generation-model-files": () => (
    <GenerationModelFiles
      skillMd={"# Skill\n\nGenerate a discovery brief from project context."}
      agentMd={"# Agent\n\nUses the project foundation and evidence set."}
      hasOverride={false}
    />
  ),
  "history-card": () => <HistoryCardSpecimen />,
  "information-architecture-document": () => <InformationArchitectureDocument />,
  "invoice-download-button": () => {
    const organization = getOrganization("northwind");
    const transaction = getOrganizationTransactions("northwind")[0];
    return transaction ? (
      <div className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
        <span className="font-mono">{transaction.invoiceId}</span>
        <InvoiceDownloadButton
          transaction={transaction}
          customerName={organization.name}
          customerDomain={organization.primaryDomain}
          billingOwner={organization.billingOwner}
        />
      </div>
    ) : null;
  },
  "llm-providers": () => <LlmProviders />,
  "meridian-design-system-catalog": () => <MeridianDesignSystemCatalog />,
  "new-data-workspace": () => <NewDataWorkspace projectId={SAMPLE_PROJECT_ID} />,
  "new-project-dialog": () => <NewProjectDialog />,
  "new-project-identity-fields": () => (
    <div className="w-full max-w-md">
      <NewProjectIdentityFields />
    </div>
  ),
  "new-use-case-form": () => <NewUseCaseForm projectId="meridian" />,
  "personas-document": () => <PersonasDocument />,
  "phase-activity-grid": () => (
    <PhaseActivityGrid projectId={SAMPLE_PROJECT_ID} phase={UXUI_PHASES[1]} />
  ),
  "phase-overview-card": () => (
    <PhaseProgressCard phase={UXUI_PHASES[1]} projectId={SAMPLE_PROJECT_ID} />
  ),
  "project-summary-card": () => (
    <ProjectSummaryCard projectId={SAMPLE_PROJECT_ID} className="w-full" />
  ),
  "project-tasks-card": () => (
    <ProjectTasksCard projectId={SAMPLE_PROJECT_ID} className="w-full" />
  ),
  "projects-table": () => <ProjectsTableSpecimen />,
  "roadmap-board": () => <RoadmapBoard />,
  "send-sow-dialog": () => (
    <div className="w-40">
      <SendSowDialog />
    </div>
  ),
  "share-dialog": () => (
    <ShareDialog
      trigger={<Button variant="outline" type="button">Share</Button>}
    />
  ),
  "sitemap-document": () => <SitemapDocument />,
  "source-artifacts": () => (
    <SourceArtifacts artifacts={SOURCE_ARTIFACTS.slice(0, 3)} className="w-full" />
  ),
  "statement-of-work-document": () => <StatementOfWorkDocument />,
  "studio-theme-selector": () => <StudioThemeSelector />,
  "surface-git-button": () => (
    <SurfaceGitButton projectId="meridian" scopeLabel="Home page" />
  ),
  "surface-regen-shader": () => (
    <div className="relative h-40 w-full overflow-hidden rounded-lg border">
      <SurfaceRegenShader className="absolute inset-0" />
    </div>
  ),
  "surface-update-button": () => (
    <SurfaceUpdateButton groupName="Home page" onUpdate={() => {}} />
  ),
  "tailwind-design-tokens-content": () => <TailwindDesignTokensContent />,
  "tailwind-standards-explorer": () => <TailwindStandardsExplorer />,
  "theme-preview-frame": () => (
    <ThemePreviewFrame>
      {({ toggle }) => (
        <div className="w-full space-y-3">
          <div className="flex justify-end">{toggle}</div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg border bg-background p-3 text-foreground">Background</div>
            <div className="rounded-lg bg-primary p-3 text-primary-foreground">Primary</div>
            <div className="rounded-lg bg-secondary p-3 text-secondary-foreground">Secondary</div>
          </div>
        </div>
      )}
    </ThemePreviewFrame>
  ),
  "theme-selector": () => <ThemeSelector />,
  "triage-list": () => <TriageList />,
  "use-cases-document": () => <UseCasesDocument projectId="meridian" />,
  "user-journeys-document": () => <UserJourneysDocument projectId="meridian" />,
  "wireframes-document": () => <WireframesDocument />,
  "workflow-artifacts": () => <WorkflowArtifacts projectId={SAMPLE_PROJECT_ID} />,
};

export function getAppSpecimen(id: string): ReactNode | null {
  const factory = APP_SPECIMENS[id];
  return factory ? factory() : null;
}
