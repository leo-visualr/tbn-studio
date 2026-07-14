"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { ActivityTitle } from "@/components/app/activity-title";
import { AppShell } from "@/components/app/app-shell";
import { ProjectApproversCard } from "@/components/app/project-approvers-card";
import {
  assignmentsFromApprovers,
  hasApproverPerArea,
  type AreaAssignments,
} from "@/components/app/approvers-editor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getProject, getProjectApprovers, type ApprovalPolicy } from "@/lib/data";
import {
  DEFAULT_GIT_CONFIG,
  isGitConfigured,
  loadGitConfig,
  runGitOp,
  saveGitConfig,
  shortRepoName,
  type GitConfig,
  type GitOp,
} from "@/lib/surface-git";

export default function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const project = getProject(id);

  const [assignments, setAssignments] = useState<AreaAssignments>(() =>
    assignmentsFromApprovers(getProjectApprovers(id))
  );
  const [savedAssignments, setSavedAssignments] = useState(assignments);
  const [policy, setPolicy] = useState<ApprovalPolicy>(project.approvalPolicy);
  const [savedPolicy, setSavedPolicy] = useState<ApprovalPolicy>(project.approvalPolicy);

  const [config, setConfig] = useState<GitConfig>(DEFAULT_GIT_CONFIG);
  const [savedConfig, setSavedConfig] = useState<GitConfig>(DEFAULT_GIT_CONFIG);
  const [busy, setBusy] = useState<GitOp | null>(null);

  useEffect(() => {
    const loaded = loadGitConfig(id);
    setConfig(loaded);
    setSavedConfig(loaded);
  }, [id]);

  const approversDirty =
    JSON.stringify(assignments) !== JSON.stringify(savedAssignments) ||
    policy !== savedPolicy;
  const gitDirty = JSON.stringify(config) !== JSON.stringify(savedConfig);
  const dirty = approversDirty || gitDirty;

  const configured = isGitConfigured(savedConfig);
  const repo = configured ? shortRepoName(savedConfig.remoteUrl) : null;

  function update<K extends keyof GitConfig>(key: K, value: GitConfig[K]) {
    setConfig((current) => ({ ...current, [key]: value }));
  }

  function handleSave() {
    if (approversDirty && !hasApproverPerArea(assignments)) {
      toast.error("Every area needs at least one approver");
      return;
    }
    if (gitDirty && !config.remoteUrl.trim()) {
      toast.error("Add a remote repository URL");
      return;
    }
    if (approversDirty) {
      setSavedAssignments(assignments);
      setSavedPolicy(policy);
    }
    if (gitDirty) {
      saveGitConfig(id, config);
      setSavedConfig(config);
    }
    toast.success("Configuration saved");
  }

  function handleReset() {
    setAssignments(savedAssignments);
    setPolicy(savedPolicy);
    setConfig(savedConfig);
  }

  async function handleOp(op: GitOp) {
    if (!configured) {
      toast.error("Save a Git remote before syncing");
      return;
    }
    setBusy(op);
    const toastId = toast.loading(
      `${op === "pull" ? "Pulling" : "Pushing"} all surfaces…`
    );
    const result = await runGitOp(savedConfig, op, "all surfaces");
    setBusy(null);
    if (result.ok) {
      toast.success(result.message, { id: toastId });
    } else {
      toast.error(result.message, { id: toastId });
    }
  }

  return (
    <AppShell
      context="project"
      projectId={id}
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "Configuration" },
      ]}
    >
      <div className="mb-7 flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/projects/${id}`}
                  aria-label="Return to project"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <ArrowLeft className="size-4 shrink-0 opacity-70" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Return to project</TooltipContent>
          </Tooltip>
          <ActivityTitle
            title="Configuration"
            description="Manage the project's approvers and how its surfaces sync with version control."
          />
        </div>
        <div className="flex items-center gap-2">
          {dirty ? (
            <Button variant="ghost" size="sm" onClick={handleReset}>
              Discard
            </Button>
          ) : null}
          <Button size="sm" onClick={handleSave} disabled={!dirty}>
            Save changes
          </Button>
        </div>
      </div>

      <ProjectApproversCard
        assignments={assignments}
        onAssignmentsChange={setAssignments}
        policy={policy}
        onPolicyChange={setPolicy}
      />

      <Card className="grid gap-0 p-0 lg:grid-cols-[300px_1fr]">
        <div className="flex flex-col gap-2.5 border-b border-border bg-muted/40 px-6 py-6 lg:border-b-0 lg:border-r">
          <h2 className="font-serif text-[18px] leading-tight">Git repository</h2>
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">
            Connect a remote so surfaces can be pulled and pushed as code.
          </p>
          <div className="mt-1 flex items-center gap-2.5">
            <span
              className={`size-2 shrink-0 rounded-full ${
                repo ? "bg-primary" : "bg-muted-foreground/40"
              }`}
              aria-hidden
            />
            {repo ? (
              <p className="min-w-0 truncate text-[13px] text-foreground">
                <span className="font-medium">{repo}</span>
                <span className="text-muted-foreground"> · {savedConfig.branch}</span>
              </p>
            ) : (
              <p className="text-[13px] text-muted-foreground">
                No remote connected yet
              </p>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="space-y-5 px-6 py-6">
            <div className="space-y-1.5">
              <Label htmlFor="git-remote">Remote repository URL</Label>
              <Input
                id="git-remote"
                placeholder="git@github.com:org/repo.git"
                value={config.remoteUrl}
                onChange={(event) => update("remoteUrl", event.target.value)}
                className="font-mono text-[13px]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="git-branch">Branch</Label>
                <Input
                  id="git-branch"
                  placeholder="main"
                  value={config.branch}
                  onChange={(event) => update("branch", event.target.value)}
                  className="font-mono text-[13px]"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="git-path">Surfaces path</Label>
                <Input
                  id="git-path"
                  placeholder="surfaces/"
                  value={config.path}
                  onChange={(event) => update("path", event.target.value)}
                  className="font-mono text-[13px]"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="git-token">Access token</Label>
              <Input
                id="git-token"
                type="password"
                placeholder="••••••••••••"
                value={config.tokenHint}
                onChange={(event) => update("tokenHint", event.target.value)}
                className="font-mono text-[13px]"
              />
              <p className="text-[11.5px] leading-relaxed text-muted-foreground">
                Authenticates pull and push. Stored only for this prototype session.
              </p>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-6 py-4">
            <p className="text-[12px] text-muted-foreground">
              Sync the full surface set with the configured remote.
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOp("pull")}
                disabled={!configured || busy !== null}
              >
                {busy === "pull" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowDownToLine className="size-4" />
                )}
                Pull
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOp("push")}
                disabled={!configured || busy !== null}
              >
                {busy === "push" ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowUpFromLine className="size-4" />
                )}
                Push
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
