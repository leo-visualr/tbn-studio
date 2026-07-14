import type { Metadata } from "next";
import Link from "next/link";

import { AppShell } from "@/components/app/app-shell";
import { NewProjectApproversFields } from "@/components/app/new-project-approvers-fields";
import { NewProjectIdentityFields } from "@/components/app/new-project-identity-fields";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TBNOS_WORKFLOWS, getUxUiActivity } from "@/lib/data";

function workflowPreview(workflowId: string) {
  const workflow = TBNOS_WORKFLOWS.find((item) => item.id === workflowId) ?? TBNOS_WORKFLOWS[0];

  return workflow.steps.slice(0, 6).map((step) => (
    <Badge key={`${step.phaseSlug}-${step.activitySlug}`} variant="outline">
      {getUxUiActivity(step.phaseSlug, step.activitySlug)?.activity.label ?? step.activitySlug}
    </Badge>
  ));
}

export const metadata: Metadata = {
  title: "New Project",
};

export default function NewProjectPage() {
  const defaultWorkflow = TBNOS_WORKFLOWS.find((workflow) => workflow.id === "standard-uxui") ?? TBNOS_WORKFLOWS[0];

  return (
    <AppShell context="app" crumbs={[{ label: "Projects", href: "/projects" }, { label: "New project" }]}>
      <PageHeader
        eyebrow="Create project"
        title="New project"
        description="Choose a workflow template to define which Models and activity sequence the project will follow."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="gap-5 p-6">
          <div>
            <div className="eyebrow mb-1">Project details</div>
            <h2 className="font-serif text-[20px] leading-tight">Client and workspace</h2>
          </div>

          <NewProjectIdentityFields />

          <div className="space-y-1.5">
            <Label>Workflow template</Label>
            <Select defaultValue={defaultWorkflow.id}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose workflow" />
              </SelectTrigger>
              <SelectContent>
                {TBNOS_WORKFLOWS.map((workflow) => (
                  <SelectItem key={workflow.id} value={workflow.id}>
                    {workflow.name} · {workflow.complexity}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[12.5px] text-muted-foreground">
              The selected workflow becomes the project template. Admins can later customise
              activity models for this project without changing the shared workflow.
            </p>
          </div>

          <div className="space-y-3 border-t pt-5">
            <div>
              <div className="eyebrow mb-1">Approvals</div>
              <h2 className="font-serif text-[20px] leading-tight">Project approvers</h2>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                Assign at least one approver per area. They sign document versions off before
                the project can advance.
              </p>
            </div>
            <NewProjectApproversFields />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" nativeButton={false} render={<Link href="/projects" />}>
              Cancel
            </Button>
            <Button nativeButton={false} render={<Link href="/projects/northwind" />}>
              Create project
            </Button>
          </div>
        </Card>

        <aside className="space-y-4">
          <Card className="gap-3 p-4">
            <div className="eyebrow">Default template preview</div>
            <h3 className="font-serif text-[18px] leading-tight">{defaultWorkflow.name}</h3>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              {defaultWorkflow.description}
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border p-2">
                <div className="text-[11px] text-muted-foreground">Effort</div>
                <div className="font-serif text-[16px]">{defaultWorkflow.effort.points} pts</div>
              </div>
              <div className="rounded-lg border p-2">
                <div className="text-[11px] text-muted-foreground">Estimate</div>
                <div className="font-serif text-[16px]">{defaultWorkflow.effort.estimatedDays}</div>
              </div>
              <div className="rounded-lg border p-2">
                <div className="text-[11px] text-muted-foreground">Tier</div>
                <div className="font-serif text-[16px]">{defaultWorkflow.effort.pricingTier}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {workflowPreview(defaultWorkflow.id)}
              {defaultWorkflow.steps.length > 6 ? (
                <Badge variant="secondary">+{defaultWorkflow.steps.length - 6} more</Badge>
              ) : null}
            </div>
          </Card>

          <Card className="gap-3 p-4">
            <div className="eyebrow">How templates work</div>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Workflows connect Models in an admin-defined sequence. A basic workflow can
              include a handful of required models, while a complex discovery process can
              include optional research, design and handoff models.
            </p>
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
