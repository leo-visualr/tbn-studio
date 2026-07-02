"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUpRight, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAutomaticAcronym, type Project } from "@/lib/data";

export interface ProjectsTableWorkspace {
  name: string;
  primaryDomain: string;
}

export interface ProjectsTableWorkflowOption {
  id: string;
  name: string;
  complexity: string;
}

const ACRONYM_MIN = 2;
const ACRONYM_MAX = 3;

function sanitizeAcronym(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, ACRONYM_MAX);
}

type Draft = {
  name: string;
  client: string;
  acronym: string;
  lead: string;
  stage: string;
  status: Project["status"];
  progress: number;
  workflowId: string;
  /** Whether the acronym has been manually overridden in this session. */
  acronymEdited: boolean;
};

function toDraft(project: Project): Draft {
  return {
    name: project.name,
    client: project.client,
    acronym: project.acronym,
    lead: project.lead,
    stage: project.stage,
    status: project.status,
    progress: project.progress,
    workflowId: project.workflowId,
    acronymEdited: true,
  };
}

export function ProjectsTable({
  projects,
  workspaces,
  workflows,
  canEdit,
}: {
  projects: Project[];
  /** Organisation lookup keyed by organizationId. */
  workspaces: Record<string, ProjectsTableWorkspace>;
  workflows: ProjectsTableWorkflowOption[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<Project[]>(projects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  const editingProject = useMemo(
    () => rows.find((project) => project.id === editingId) ?? null,
    [rows, editingId]
  );

  const workflowName = useMemo(() => {
    const map = new Map<string, ProjectsTableWorkflowOption>();
    workflows.forEach((workflow) => map.set(workflow.id, workflow));
    return map;
  }, [workflows]);

  function openProject(project: Project) {
    router.push(`/projects/${project.id}`);
  }

  function openEdit(project: Project) {
    if (!canEdit) return;
    setEditingId(project.id);
    setDraft(toDraft(project));
  }

  function handleDelete(project: Project) {
    if (!canEdit) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete "${project.name}"? This can't be undone.`)
    ) {
      return;
    }
    setRows((prev) => prev.filter((row) => row.id !== project.id));
    if (editingId === project.id) closeDrawer();
    toast.success(`${project.name} deleted`);
  }

  function closeDrawer() {
    setEditingId(null);
    setDraft(null);
  }

  function patchDraft(patch: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }

  const displayedAcronym = draft
    ? draft.acronymEdited
      ? draft.acronym
      : getAutomaticAcronym(draft.name.trim() || draft.client.trim())
    : "";

  const acronymTooShort =
    !!draft &&
    draft.acronymEdited &&
    draft.acronym.length > 0 &&
    draft.acronym.length < ACRONYM_MIN;

  function handleSave() {
    if (!draft || !editingId) return;

    const resolvedAcronym = displayedAcronym;
    if (resolvedAcronym.length < ACRONYM_MIN) {
      toast.error(`Acronym needs ${ACRONYM_MIN}–${ACRONYM_MAX} characters.`);
      return;
    }

    setRows((prev) =>
      prev.map((project) =>
        project.id === editingId
          ? {
              ...project,
              name: draft.name.trim() || project.name,
              client: draft.client.trim() || project.client,
              acronym: resolvedAcronym,
              lead: draft.lead.trim(),
              stage: draft.stage.trim() || project.stage,
              status: draft.status,
              progress: Math.min(100, Math.max(0, Math.round(draft.progress))),
              workflowId: draft.workflowId,
            }
          : project
      )
    );
    toast.success(`${draft.name.trim() || "Project"} updated`);
    closeDrawer();
  }

  return (
    <>
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 text-[12px] text-muted-foreground">
                Client / Project
              </TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Acronym</TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Workspace</TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Stage</TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Workflow</TableHead>
              <TableHead className="w-[180px] text-[12px] text-muted-foreground">
                Progress
              </TableHead>
              <TableHead className="text-[12px] text-muted-foreground">Lead</TableHead>
              <TableHead className="text-[12px] text-muted-foreground">
                Updated
              </TableHead>
              <TableHead className="pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((project) => {
              const workflow = workflowName.get(project.workflowId);
              const workspace = workspaces[project.organizationId];
              return (
                <TableRow
                  key={project.id}
                  onClick={() => openProject(project)}
                  className="group/row cursor-pointer"
                >
                  <TableCell className="py-3 pl-4">
                    <div className="font-medium">{project.name}</div>
                    <div className="text-[12px] text-muted-foreground">{project.client}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono tracking-wider">
                      {project.acronym}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{workspace?.name ?? "—"}</div>
                    <div className="text-[12px] text-muted-foreground">
                      {workspace?.primaryDomain ?? ""}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={project.status === "complete" ? "default" : "secondary"}>
                      {project.status === "complete" ? "Complete" : project.stage}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {workflow ? (
                      <div>
                        <div className="font-medium">{workflow.name}</div>
                        <div className="text-[12px] text-muted-foreground">
                          {workflow.complexity}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Progress value={project.progress} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{project.lead}</TableCell>
                  <TableCell className="text-muted-foreground">{project.updated}</TableCell>
                  <TableCell className="pr-4 text-right">
                    {canEdit ? (
                      <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 group-focus-within/row:opacity-100">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          aria-label={`Edit ${project.name}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            openEdit(project);
                          }}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          aria-label={`Delete ${project.name}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDelete(project);
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    ) : null}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <Sheet
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) closeDrawer();
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {draft && editingProject ? (
            <>
              <SheetHeader>
                <SheetTitle>Edit project</SheetTitle>
                <SheetDescription>
                  Update the project details, acronym and workflow template.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-5 px-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-client">Client name</Label>
                  <Input
                    id="edit-client"
                    value={draft.client}
                    placeholder="e.g. Northwind Traders Pty Ltd"
                    onChange={(event) => patchDraft({ client: event.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-name">Project name</Label>
                  <Input
                    id="edit-name"
                    value={draft.name}
                    placeholder="Project name"
                    onChange={(event) => patchDraft({ name: event.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-acronym">Project acronym</Label>
                  <Input
                    id="edit-acronym"
                    value={displayedAcronym}
                    placeholder="Auto"
                    maxLength={ACRONYM_MAX}
                    aria-invalid={acronymTooShort || undefined}
                    onChange={(event) =>
                      patchDraft({
                        acronym: sanitizeAcronym(event.target.value),
                        acronymEdited: true,
                      })
                    }
                    className="w-24 font-mono uppercase tracking-wider"
                  />
                  <p className="text-[12.5px] text-muted-foreground">
                    {acronymTooShort
                      ? `Use ${ACRONYM_MIN}–${ACRONYM_MAX} characters.`
                      : `Auto-generated from the name, ${ACRONYM_MIN}–${ACRONYM_MAX} characters. Edit to override.`}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-stage">Stage</Label>
                  <Input
                    id="edit-stage"
                    value={draft.stage}
                    placeholder="e.g. UX/UI Design"
                    onChange={(event) => patchDraft({ stage: event.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    value={draft.status}
                    onValueChange={(value) =>
                      patchDraft({ status: (value as Project["status"]) ?? draft.status })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="complete">Complete</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Workflow template</Label>
                  <Select
                    value={draft.workflowId}
                    onValueChange={(value) =>
                      patchDraft({ workflowId: value ?? draft.workflowId })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose workflow" />
                    </SelectTrigger>
                    <SelectContent>
                      {workflows.map((workflow) => (
                        <SelectItem key={workflow.id} value={workflow.id}>
                          {workflow.name} · {workflow.complexity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-progress">Progress ({draft.progress}%)</Label>
                  <Input
                    id="edit-progress"
                    type="number"
                    min={0}
                    max={100}
                    value={draft.progress}
                    onChange={(event) =>
                      patchDraft({ progress: Number(event.target.value) || 0 })
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-lead">TBN lead</Label>
                  <Input
                    id="edit-lead"
                    value={draft.lead}
                    placeholder="Vanessa P."
                    onChange={(event) => patchDraft({ lead: event.target.value })}
                  />
                </div>

                <div className="rounded-lg border border-dashed p-3">
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href={`/projects/${editingProject.id}`} />}
                  >
                    Open project
                    <ArrowUpRight />
                  </Button>
                </div>
              </div>

              <SheetFooter className="flex-row justify-end gap-2">
                <Button variant="outline" onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>Save changes</Button>
              </SheetFooter>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
