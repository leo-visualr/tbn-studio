"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  GitBranch,
  Loader2,
  Settings2,
} from "lucide-react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  isGitConfigured,
  loadGitConfig,
  runGitOp,
  shortRepoName,
  type GitConfig,
  type GitOp,
} from "@/lib/surface-git";

function useGitConfig(projectId: string) {
  const [config, setConfig] = useState<GitConfig | null>(null);

  useEffect(() => {
    setConfig(loadGitConfig(projectId));

    const handleStorage = (event: StorageEvent) => {
      if (event.key === `tbnos:git-config:${projectId}`) {
        setConfig(loadGitConfig(projectId));
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [projectId]);

  return config;
}

// Standalone Git button with a dropdown to pull/push and jump to config.
export function SurfaceGitButton({
  projectId,
  scopeLabel,
  className,
}: {
  projectId: string;
  // Human label of what is being synced, e.g. "Home page" or "all surfaces".
  scopeLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const config = useGitConfig(projectId);
  const [busy, setBusy] = useState<GitOp | null>(null);

  const configured = config ? isGitConfigured(config) : false;
  const repo = config && configured ? shortRepoName(config.remoteUrl) : null;

  async function handleOp(op: GitOp) {
    if (!config) return;
    if (!configured) {
      toast.error("No Git remote configured", {
        action: {
          label: "Configure",
          onClick: () => router.push(`/projects/${projectId}/settings`),
        },
      });
      return;
    }
    setBusy(op);
    const toastId = toast.loading(
      `${op === "pull" ? "Pulling" : "Pushing"} ${scopeLabel}…`
    );
    const result = await runGitOp(config, op, scopeLabel);
    setBusy(null);
    if (result.ok) {
      toast.success(result.message, { id: toastId });
    } else {
      toast.error(result.message, { id: toastId });
    }
  }

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                className
              )}
              aria-label="Git sync"
              disabled={busy !== null}
            />
          }
        >
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <GitBranch className="size-4" />
          )}
        </TooltipTrigger>
        <TooltipContent>
          {repo ? `Git: ${repo} (${config?.branch})` : "Git sync"}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {repo ? `${repo} · ${config?.branch}` : "Git sync"}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuItem onClick={() => handleOp("pull")} disabled={busy !== null}>
          <ArrowDownToLine />
          Pull {scopeLabel}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleOp("push")} disabled={busy !== null}>
          <ArrowUpFromLine />
          Push {scopeLabel}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push(`/projects/${projectId}/settings`)}
        >
          <Settings2 />
          Git configuration
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// A submenu (Git ▸ Pull / Push) for embedding inside an existing actions menu.
export function SurfaceGitSubmenu({
  projectId,
  scopeLabel,
}: {
  projectId: string;
  scopeLabel: string;
}) {
  const router = useRouter();
  const config = useGitConfig(projectId);
  const configured = config ? isGitConfigured(config) : false;

  async function handleOp(op: GitOp) {
    if (!config) return;
    if (!configured) {
      toast.error("No Git remote configured", {
        action: {
          label: "Configure",
          onClick: () => router.push(`/projects/${projectId}/settings`),
        },
      });
      return;
    }
    const toastId = toast.loading(
      `${op === "pull" ? "Pulling" : "Pushing"} ${scopeLabel}…`
    );
    const result = await runGitOp(config, op, scopeLabel);
    if (result.ok) {
      toast.success(result.message, { id: toastId });
    } else {
      toast.error(result.message, { id: toastId });
    }
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <GitBranch />
        Git
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-44">
        <DropdownMenuItem onClick={() => handleOp("pull")}>
          <ArrowDownToLine />
          Pull {scopeLabel}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleOp("push")}>
          <ArrowUpFromLine />
          Push {scopeLabel}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push(`/projects/${projectId}/settings`)}
        >
          <Settings2 />
          Git configuration
        </DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
