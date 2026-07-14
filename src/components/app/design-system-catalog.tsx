"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Bell, ChevronDown, Copy, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { getAvatarSrc } from "@/lib/avatars";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CHANGE_LOG, ChangeLogTimeline } from "@/components/app/change-log-timeline";
import { GenerationDocumentsPanel } from "@/components/app/generation-documents-panel";
import { LogoMark } from "@/components/app/logo";
import { PageHeader } from "@/components/app/page-header";
import { PhaseProgressCard } from "@/components/app/phase-overview-card";
import { ProjectSummaryCard } from "@/components/app/project-summary-card";
import { ProjectTasksCard } from "@/components/app/project-tasks-card";
import { SourceArtifacts } from "@/components/app/source-artifacts";
import { StatusDot } from "@/components/app/status-dot";
import { ThemePreviewFrame } from "@/components/app/theme-preview-frame";
import { ThemeSelector } from "@/components/app/theme-selector";
import { VersionApprovalControl } from "@/components/app/version-approval-control";
import { SOURCE_ARTIFACTS, UXUI_PHASES } from "@/lib/data";

type ComponentDefinition = {
  name: string;
  category: string;
  path: string;
  preview: ReactNode;
};

type ComponentVersionEntry = {
  version: string;
  status: "Current" | "Draft" | "Archived";
  summary: string;
  author: string;
  time: string;
};

type VersionableComponent = {
  name: string;
  path: string;
  layer: string;
};

type BespokeComponentDefinition = {
  name: string;
  path: string;
  preview?: ReactNode;
  previewNote?: string;
};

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
  {
    id: "research",
    title: "Research synthesis",
    type: "Research",
    description: "Themes, risks, and opportunity areas from discovery.",
    defaultIncluded: true,
  },
];

const EMBEDDED_SURFACE_NOTE =
  "This is a real component in the codebase, but it owns a routed page, app shell, overlay, or document workflow, so the catalog documents it instead of mounting a second copy inside the design-system page.";

function createInitialVersions(component: VersionableComponent): ComponentVersionEntry[] {
  return [
    {
      version: "v1",
      status: "Current",
      summary: `${component.name} baseline captured from the current ${component.layer.toLowerCase()} implementation.`,
      author: "TBN Studio",
      time: "Current build",
    },
  ];
}

function nextVersionLabel(versions: ComponentVersionEntry[]) {
  const highest = versions.reduce((max, entry) => {
    const value = Number(entry.version.replace(/^v/i, ""));
    return Number.isNaN(value) ? max : Math.max(max, value);
  }, 0);

  return `v${highest + 1}`;
}

const BESPOKE_COMPONENTS: {
  level: string;
  description: string;
  items: BespokeComponentDefinition[];
}[] = [
  {
    level: "Molecules",
    description: "Unique reusable TBN Studio pieces composed from shadcn primitives.",
    items: [
      {
        name: "VersionApprovalControl",
        path: "@/components/app/version-approval-control",
        preview: (
          <div className="flex flex-wrap items-center justify-center gap-3">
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
          </div>
        ),
      },
      { name: "ArtifactUpdates", path: "@/components/app/artifact-updates" },
      {
        name: "ChangeLogTimeline",
        path: "@/components/app/change-log-timeline",
        preview: <ChangeLogTimeline entries={CHANGE_LOG.slice(0, 3)} />,
      },
      { name: "CommentPins", path: "@/components/app/comment-pins" },
      { name: "GenerateVersionButton", path: "@/components/app/generate-version-button" },
      { name: "GenerationModelFiles", path: "@/components/app/generation-model-files" },
      { name: "HistoryCard", path: "@/components/app/history-card" },
      { name: "InvoiceDownloadButton", path: "@/components/app/invoice-download-button" },
      {
        name: "LogoMark",
        path: "@/components/app/logo",
        preview: (
          <div className="flex items-center justify-center gap-4">
            <LogoMark size={32} />
            <LogoMark size={48} />
            <LogoMark size={64} />
          </div>
        ),
      },
      {
        name: "PageHeader",
        path: "@/components/app/page-header",
        preview: (
          <PageHeader
            eyebrow="Foundation"
            title="Design system"
            description="A reusable header pattern for app pages."
            actions={<Button size="sm">Primary action</Button>}
            className="m-0 w-full"
          />
        ),
      },
      {
        name: "PhaseProgressCard",
        path: "@/components/app/phase-overview-card",
        preview: <PhaseProgressCard phase={UXUI_PHASES[1]} projectId={SAMPLE_PROJECT_ID} />,
      },
      {
        name: "ProjectSummaryCard",
        path: "@/components/app/project-summary-card",
        preview: <ProjectSummaryCard projectId={SAMPLE_PROJECT_ID} className="w-full" />,
      },
      {
        name: "ProjectTasksCard",
        path: "@/components/app/project-tasks-card",
        preview: <ProjectTasksCard projectId={SAMPLE_PROJECT_ID} className="max-h-[420px] w-full" />,
      },
      {
        name: "SourceArtifacts",
        path: "@/components/app/source-artifacts",
        preview: <SourceArtifacts artifacts={SOURCE_ARTIFACTS.slice(0, 3)} className="w-full" />,
      },
      {
        name: "StatusDot",
        path: "@/components/app/status-dot",
        preview: (
          <div className="flex items-center justify-center gap-6">
            <span className="flex items-center gap-2 text-[13px]">
              <StatusDot status="done" /> Done
            </span>
            <span className="flex items-center gap-2 text-[13px]">
              <StatusDot status="active" /> Active
            </span>
            <span className="flex items-center gap-2 text-[13px]">
              <StatusDot status="locked" /> Locked
            </span>
          </div>
        ),
      },
      {
        name: "ThemePreviewFrame",
        path: "@/components/app/theme-preview-frame",
        preview: (
          <ThemePreviewFrame>
            {({ toggle }) => (
              <div className="space-y-3">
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
      },
      {
        name: "ThemeSelector",
        path: "@/components/app/theme-selector",
        preview: <ThemeSelector />,
      },
    ],
  },
  {
    level: "Organisms",
    description: "Reusable product regions and project surfaces, excluding content-only page variants.",
    items: [
      { name: "ActivityWorkspace", path: "@/components/app/activity-workspace" },
      { name: "AppShell", path: "@/components/app/app-shell" },
      { name: "CommentOverlay", path: "@/components/app/comment-overlay" },
      { name: "CommentsListSheet", path: "@/components/app/comments-list-sheet" },
      { name: "ContextSheets", path: "@/components/app/context-sheets" },
      { name: "CustomerUsersManager", path: "@/components/app/customer-users-manager" },
      { name: "DataExplorer", path: "@/components/app/data-list" },
      { name: "DocumentViewer", path: "@/components/app/document-viewer" },
      { name: "FeatureToggles", path: "@/components/app/feature-toggles" },
      {
        name: "GenerationDocumentsPanel",
        path: "@/components/app/generation-documents-panel",
        preview: <GenerationDocumentsPanel documents={SAMPLE_GENERATION_DOCUMENTS} />,
      },
      { name: "LlmProviders", path: "@/components/app/llm-providers" },
      { name: "NewProjectDialog", path: "@/components/app/new-project-dialog" },
      { name: "PhaseActivityGrid", path: "@/components/app/phase-activity-grid" },
      { name: "ProjectCommentsPageContent", path: "@/components/app/project-comments-page-content" },
      { name: "ProjectCommentsSheet", path: "@/components/app/project-comments-sheet" },
      { name: "RoadmapBoard", path: "@/components/app/roadmap-board" },
      { name: "SendSowDialog", path: "@/components/app/send-sow-dialog" },
      { name: "ShareDialog", path: "@/components/app/share-dialog" },
      { name: "SidebarNav", path: "@/components/app/sidebar-nav" },
      { name: "StudioThemeSelector", path: "@/components/app/studio-theme-selector" },
      { name: "SurfaceAgentPanel", path: "@/components/app/surface-agent-panel" },
      { name: "SurfaceCanvas", path: "@/components/app/surface-canvas" },
      { name: "TriageList", path: "@/components/app/triage-list" },
      { name: "WorkflowArtifacts", path: "@/components/app/workflow-artifacts" },
    ],
  },
];

function PreviewShell({ component }: { component: ComponentDefinition }) {
  return (
    <Card className="gap-0 p-0">
      <CardHeader className="border-b p-4">
        <div>
          <CardTitle>{component.name}</CardTitle>
          <CardDescription>{component.path}</CardDescription>
        </div>
        <CardAction>
          <Badge variant="secondary">{component.category}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-dashed bg-muted/20 p-5">
          {component.preview}
        </div>
      </CardContent>
    </Card>
  );
}

function ComponentVersionPanel({
  component,
  versions,
  selectedVersion,
  onSelectVersion,
  onGenerateVersion,
}: {
  component: VersionableComponent;
  versions: ComponentVersionEntry[];
  selectedVersion: string;
  onSelectVersion: (version: string) => void;
  onGenerateVersion: () => void;
}) {
  return (
    <Card className="gap-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="eyebrow mb-1">Version control</div>
          <h3 className="text-[15px] font-medium leading-tight">{component.name}</h3>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Track generated component variants without leaving the design system catalog.
          </p>
        </div>
        <Button type="button" size="sm" onClick={onGenerateVersion}>
          <Sparkles className="size-3.5" />
          Generate new version
        </Button>
      </div>

      <div className="grid gap-2">
        {versions.map((entry) => {
          const selected = entry.version === selectedVersion;

          return (
            <button
              key={entry.version}
              type="button"
              onClick={() => onSelectVersion(entry.version)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                selected ? "border-primary bg-primary/5" : "hover:border-foreground/20 hover:bg-muted/30"
              }`}
              aria-pressed={selected}
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={entry.status === "Current" ? "default" : "secondary"}>
                  {entry.version}
                </Badge>
                <span className="text-[13px] font-medium">{entry.status}</span>
                <span className="text-[11.5px] text-muted-foreground">{entry.time}</span>
                {selected ? (
                  <Badge variant="outline" className="ml-auto px-1.5 py-0 text-[10.5px]">
                    Viewing
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {entry.summary}
              </p>
              <div className="mt-1 text-[11.5px] text-muted-foreground">{entry.author}</div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

export function DesignSystemCatalog() {
  const components: ComponentDefinition[] = [
    {
      name: "Avatar",
      category: "Identity",
      path: "@/components/ui/avatar",
      preview: (
        <AvatarGroup>
          <Avatar>
            <AvatarImage src={getAvatarSrc("Vanessa P.")} alt="Vanessa P." />
            <AvatarFallback>VP</AvatarFallback>
            <AvatarBadge />
          </Avatar>
          <Avatar>
            <AvatarImage src={getAvatarSrc("Daniel R.")} alt="Daniel R." />
            <AvatarFallback>DR</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>UX</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+4</AvatarGroupCount>
        </AvatarGroup>
      ),
    },
    {
      name: "Badge",
      category: "Status",
      path: "@/components/ui/badge",
      preview: (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge>Approved</Badge>
          <Badge variant="secondary">Draft</Badge>
          <Badge variant="outline">Optional</Badge>
          <Badge variant="destructive">Blocked</Badge>
          <Badge variant="ghost">Quiet</Badge>
        </div>
      ),
    },
    {
      name: "Breadcrumb",
      category: "Navigation",
      path: "@/components/ui/breadcrumb",
      preview: (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="#" />}>Projects</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Design system</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ),
    },
    {
      name: "Button",
      category: "Actions",
      path: "@/components/ui/button",
      preview: (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button size="icon-sm" aria-label="Settings">
            <Settings2 />
          </Button>
        </div>
      ),
    },
    {
      name: "Card",
      category: "Layout",
      path: "@/components/ui/card",
      preview: (
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Surface readiness</CardTitle>
            <CardDescription>Reusable panel shell with header, content, and footer.</CardDescription>
            <CardAction>
              <Badge variant="secondary">Live</Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            <p className="text-[13px] text-muted-foreground">
              Cards group decisions, evidence, previews, and controls.
            </p>
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="outline">
              Review
            </Button>
          </CardFooter>
        </Card>
      ),
    },
    {
      name: "Dialog",
      category: "Overlay",
      path: "@/components/ui/dialog",
      preview: (
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create surface variant</DialogTitle>
              <DialogDescription>
                Dialogs confirm focused decisions without leaving the page.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline">Cancel</Button>
              <Button>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ),
    },
    {
      name: "Dropdown Menu",
      category: "Overlay",
      path: "@/components/ui/dropdown-menu",
      preview: (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            Actions
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center">
            <DropdownMenuLabel>Surface actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Copy />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuCheckboxItem checked>Show comments</DropdownMenuCheckboxItem>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
    {
      name: "Input",
      category: "Forms",
      path: "@/components/ui/input",
      preview: (
        <div className="grid w-full max-w-sm gap-2">
          <Label htmlFor="catalog-input">Project name</Label>
          <Input id="catalog-input" defaultValue="Northwind B2B commerce" />
        </div>
      ),
    },
    {
      name: "Label",
      category: "Forms",
      path: "@/components/ui/label",
      preview: (
        <div className="grid w-full max-w-sm gap-2">
          <Label htmlFor="catalog-label">Evidence owner</Label>
          <Input id="catalog-label" placeholder="Design lead" />
        </div>
      ),
    },
    {
      name: "Progress",
      category: "Feedback",
      path: "@/components/ui/progress",
      preview: (
        <Progress value={68} className="w-full max-w-sm">
          <ProgressLabel>Foundation coverage</ProgressLabel>
          <ProgressValue />
        </Progress>
      ),
    },
    {
      name: "Scroll Area",
      category: "Layout",
      path: "@/components/ui/scroll-area",
      preview: (
        <ScrollArea className="h-36 w-full max-w-sm rounded-lg border bg-background p-3">
          <div className="space-y-2 pr-3">
            {["Briefing", "Personas", "Jobs-to-be-done", "Sitemap", "User journeys", "Roadmap"].map(
              (item) => (
                <div key={item} className="rounded-md border bg-muted/30 px-3 py-2 text-sm">
                  {item}
                </div>
              )
            )}
          </div>
        </ScrollArea>
      ),
    },
    {
      name: "Select",
      category: "Forms",
      path: "@/components/ui/select",
      preview: (
        <Select defaultValue="review">
          <SelectTrigger className="w-52 justify-between">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="review">Ready for review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
    {
      name: "Separator",
      category: "Layout",
      path: "@/components/ui/separator",
      preview: (
        <div className="w-full max-w-sm space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>Foundation</span>
            <Badge variant="secondary">12 artifacts</Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between text-sm">
            <span>Surfaces</span>
            <Badge variant="outline">6 groups</Badge>
          </div>
        </div>
      ),
    },
    {
      name: "Sheet",
      category: "Overlay",
      path: "@/components/ui/sheet",
      preview: (
        <Sheet>
          <SheetTrigger render={<Button variant="outline" />}>Open sheet</SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Surface details</SheetTitle>
              <SheetDescription>Sheets hold contextual editing and inspection flows.</SheetDescription>
            </SheetHeader>
            <div className="px-4 text-sm text-muted-foreground">
              Route, variants, source evidence, and state coverage.
            </div>
            <SheetFooter>
              <Button>Save</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ),
    },
    {
      name: "Skeleton",
      category: "Feedback",
      path: "@/components/ui/skeleton",
      preview: (
        <div className="w-full max-w-sm space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ),
    },
    {
      name: "Sonner",
      category: "Feedback",
      path: "@/components/ui/sonner",
      preview: (
        <Button
          variant="outline"
          onClick={() =>
            toast.success("Design system updated", {
              description: "The component preview toast uses the app Toaster.",
            })
          }
        >
          <Sparkles />
          Show toast
        </Button>
      ),
    },
    {
      name: "Switch",
      category: "Forms",
      path: "@/components/ui/switch",
      preview: (
        <div className="flex items-center gap-3">
          <Switch defaultChecked aria-label="Enable comments" />
          <span className="text-[13px] text-muted-foreground">Comments enabled</span>
        </div>
      ),
    },
    {
      name: "Table",
      category: "Data",
      path: "@/components/ui/table",
      preview: (
        <div className="w-full max-w-md rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Uses</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Button</TableCell>
                <TableCell>Stable</TableCell>
                <TableCell className="text-right">48</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Card</TableCell>
                <TableCell>Stable</TableCell>
                <TableCell className="text-right">72</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      ),
    },
    {
      name: "Tabs",
      category: "Navigation",
      path: "@/components/ui/tabs",
      preview: (
        <Tabs defaultValue="overview" className="w-full max-w-md">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="states">States</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="rounded-lg border bg-background p-3">
            Shared primitives for TBN Studio product screens.
          </TabsContent>
          <TabsContent value="tokens" className="rounded-lg border bg-background p-3">
            Components consume semantic Tailwind tokens.
          </TabsContent>
          <TabsContent value="states" className="rounded-lg border bg-background p-3">
            Default, hover, focus, disabled, empty, and loading states.
          </TabsContent>
        </Tabs>
      ),
    },
    {
      name: "Textarea",
      category: "Forms",
      path: "@/components/ui/textarea",
      preview: (
        <Textarea
          className="max-w-sm"
          defaultValue="Generate responsive variants for the cart and checkout surfaces."
        />
      ),
    },
    {
      name: "Tooltip",
      category: "Overlay",
      path: "@/components/ui/tooltip",
      preview: (
        <Tooltip>
          <TooltipTrigger render={<Button variant="ghost" size="icon-lg" />}>
            <Bell />
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>
      ),
    },
  ];

  const [selectedComponentName, setSelectedComponentName] = useState("Button");
  const [selectedBespokeName, setSelectedBespokeName] = useState("VersionApprovalControl");
  const [versionHistoryByComponent, setVersionHistoryByComponent] = useState<
    Record<string, ComponentVersionEntry[]>
  >({});
  const [selectedVersionByComponent, setSelectedVersionByComponent] = useState<Record<string, string>>({});
  const selectedComponent =
    components.find((component) => component.name === selectedComponentName) ?? components[0];
  const selectedBespoke =
    BESPOKE_COMPONENTS.flatMap((group) =>
      group.items.map((item) => ({
        ...item,
        level: group.level,
        description: group.description,
      }))
    ).find((item) => item.name === selectedBespokeName) ?? {
      ...BESPOKE_COMPONENTS[0].items[0],
      level: BESPOKE_COMPONENTS[0].level,
      description: BESPOKE_COMPONENTS[0].description,
    };
  const selectedPrimitiveTarget = {
    name: selectedComponent.name,
    path: selectedComponent.path,
    layer: selectedComponent.category,
  };
  const selectedBespokeTarget = {
    name: selectedBespoke.name,
    path: selectedBespoke.path,
    layer: selectedBespoke.level,
  };
  const primitiveVersions =
    versionHistoryByComponent[selectedPrimitiveTarget.path] ??
    createInitialVersions(selectedPrimitiveTarget);
  const bespokeVersions =
    versionHistoryByComponent[selectedBespokeTarget.path] ?? createInitialVersions(selectedBespokeTarget);
  const selectedPrimitiveVersion =
    selectedVersionByComponent[selectedPrimitiveTarget.path] ?? primitiveVersions[0].version;
  const selectedBespokeVersion =
    selectedVersionByComponent[selectedBespokeTarget.path] ?? bespokeVersions[0].version;

  const selectComponentVersion = (path: string, version: string) => {
    setSelectedVersionByComponent((current) => ({ ...current, [path]: version }));
  };

  const generateComponentVersion = (component: VersionableComponent) => {
    const existing = versionHistoryByComponent[component.path] ?? createInitialVersions(component);
    const nextVersion = nextVersionLabel(existing);
    const generated: ComponentVersionEntry = {
      version: nextVersion,
      status: "Draft",
      summary: `Generated candidate for ${component.name} using the current token set, preview contract, and ${component.layer.toLowerCase()} patterns.`,
      author: "TBN Studio Agent",
      time: "Just now",
    };

    setVersionHistoryByComponent((current) => ({
      ...current,
      [component.path]: [generated, ...(current[component.path] ?? createInitialVersions(component))],
    }));
    setSelectedVersionByComponent((current) => ({ ...current, [component.path]: nextVersion }));
    toast.success(`Generated ${nextVersion} for ${component.name}`);
  };
  const groupedComponents = components.reduce<Record<string, ComponentDefinition[]>>(
    (groups, component) => {
      groups[component.category] = [...(groups[component.category] || []), component];
      return groups;
    },
    {}
  );

  return (
    <div className="space-y-6">
      <Card className="gap-5 p-5">
        <div>
          <div className="eyebrow mb-1">shadcn component inventory</div>
          <h2 className="title-serif text-[24px] leading-tight">TBN Studio components</h2>
          <p className="mt-1 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">
            Select a primitive from the left to inspect its local wrapper, category, import path,
            and live preview.
          </p>
        </div>

        <div className="grid items-stretch gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="relative min-h-0">
          <Card className="inset-0 gap-0 overflow-hidden p-0 lg:absolute lg:flex lg:h-full lg:flex-col">
            <div className="border-b p-3">
              <div className="eyebrow mb-1">Components</div>
              <p className="text-[12px] text-muted-foreground">{components.length} primitives</p>
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="space-y-4 p-2">
                {Object.entries(groupedComponents).map(([category, categoryComponents]) => (
                  <div key={category} className="space-y-1">
                    <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {category}
                    </div>
                    {categoryComponents.map((component) => {
                      const selected = component.name === selectedComponent.name;

                      return (
                        <button
                          key={component.name}
                          type="button"
                          onClick={() => setSelectedComponentName(component.name)}
                          className={`flex w-full items-center rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-transparent hover:border-border hover:bg-muted/50"
                          }`}
                          aria-pressed={selected}
                        >
                          <span className="truncate text-[13px] font-medium">{component.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
          </div>

          <div className="min-w-0 space-y-4">
            <PreviewShell component={selectedComponent} />
            <ComponentVersionPanel
              component={selectedPrimitiveTarget}
              versions={primitiveVersions}
              selectedVersion={selectedPrimitiveVersion}
              onSelectVersion={(version) =>
                selectComponentVersion(selectedPrimitiveTarget.path, version)
              }
              onGenerateVersion={() => generateComponentVersion(selectedPrimitiveTarget)}
            />
            <Card className="gap-3 p-4">
              <div className="eyebrow">Usage path</div>
              <code className="rounded-lg border bg-muted/30 p-3 text-[12px] text-muted-foreground">
                import {"{ "}
                {selectedComponent.name.replace(/\s+/g, "")}
                {" }"} from &quot;{selectedComponent.path}&quot;;
              </code>
            </Card>
          </div>
        </div>
      </Card>

      <Card className="gap-5 p-5">
        <div>
          <div className="eyebrow mb-1">Project bespoke components</div>
          <h2 className="title-serif text-[22px] leading-tight">Molecules and organisms</h2>
          <p className="mt-1 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">
            Consolidated TBN-specific components built from the primitive layer. Content-only pages
            and repeated document variants are represented by their reusable parent component.
          </p>
        </div>
        <div className="grid items-stretch gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="relative min-h-0">
          <Card className="inset-0 gap-0 overflow-hidden p-0 lg:absolute lg:flex lg:h-full lg:flex-col">
            <div className="border-b p-3">
              <div className="eyebrow mb-1">Bespoke</div>
              <p className="text-[12px] text-muted-foreground">
                {BESPOKE_COMPONENTS.reduce((count, group) => count + group.items.length, 0)} components
              </p>
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="space-y-4 p-2">
                {BESPOKE_COMPONENTS.map((group) => (
                  <div key={group.level} className="space-y-1">
                    <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {group.level}
                    </div>
                    {group.items.map((item) => {
                      const selected = item.name === selectedBespoke.name;

                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => setSelectedBespokeName(item.name)}
                          className={`flex w-full items-center rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-transparent hover:border-border hover:bg-muted/50"
                          }`}
                          aria-pressed={selected}
                        >
                          <span className="truncate text-[13px] font-medium">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>
          </div>

          <div className="min-w-0 space-y-4">
            <Card className="gap-0 p-0">
              <CardHeader className="border-b p-4">
                <div>
                  <CardTitle>{selectedBespoke.name}</CardTitle>
                  <CardDescription>{selectedBespoke.path}</CardDescription>
                </div>
                <CardAction>
                  <Badge variant="secondary">{selectedBespoke.level}</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="p-4">
                <div className="flex min-h-[360px] items-center justify-center overflow-auto rounded-xl border border-dashed bg-muted/20 p-5">
                  {selectedBespoke.preview ? (
                    <div className="w-full">{selectedBespoke.preview}</div>
                  ) : (
                    <div className="w-full max-w-lg rounded-xl border bg-background p-5 shadow-sm">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="eyebrow mb-1">Documented component</div>
                          <h3 className="font-medium leading-tight">{selectedBespoke.name}</h3>
                        </div>
                        <Badge variant="outline">{selectedBespoke.level}</Badge>
                      </div>
                      <p className="text-[13px] leading-relaxed text-muted-foreground">
                        {selectedBespoke.previewNote ?? EMBEDDED_SURFACE_NOTE}
                      </p>
                      <div className="mt-4 rounded-lg border bg-muted/30 p-3">
                        <div className="eyebrow mb-1">Role</div>
                        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                          {selectedBespoke.description}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            <ComponentVersionPanel
              component={selectedBespokeTarget}
              versions={bespokeVersions}
              selectedVersion={selectedBespokeVersion}
              onSelectVersion={(version) =>
                selectComponentVersion(selectedBespokeTarget.path, version)
              }
              onGenerateVersion={() => generateComponentVersion(selectedBespokeTarget)}
            />
            <Card className="gap-3 p-4">
              <div className="eyebrow">Usage path</div>
              <code className="rounded-lg border bg-muted/30 p-3 text-[12px] text-muted-foreground">
                import {"{ "}
                {selectedBespoke.name}
                {" }"} from &quot;{selectedBespoke.path}&quot;;
              </code>
            </Card>
          </div>
        </div>
      </Card>

      <Card className="gap-4 p-5">
        <div>
          <div className="eyebrow mb-1">System standard</div>
          <h2 className="title-serif text-[22px] leading-tight">Component rules</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            "Use local `@/components/ui/*` wrappers instead of importing Base UI primitives directly.",
            "Style through semantic tokens: `bg-background`, `text-foreground`, `border-border`, `ring-ring`.",
            "Every product component should cover default, hover, focus, disabled, loading, empty, and error states.",
          ].map((rule) => (
            <div key={rule} className="rounded-lg border bg-muted/30 p-3 text-[12.5px] leading-relaxed">
              {rule}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
