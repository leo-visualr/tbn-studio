export interface GitConfig {
  // Remote repository URL, e.g. git@github.com:org/repo.git
  remoteUrl: string;
  // Default branch surfaces are pushed to / pulled from.
  branch: string;
  // Directory within the repo where exported surfaces are written.
  path: string;
  // Display label for the access token (the token itself is not stored here in
  // this prototype — only whether one was provided).
  tokenHint: string;
}

export const DEFAULT_GIT_CONFIG: GitConfig = {
  remoteUrl: "",
  branch: "main",
  path: "surfaces/",
  tokenHint: "",
};

function gitConfigKey(projectId: string) {
  return `tbnos:git-config:${projectId}`;
}

export function loadGitConfig(projectId: string): GitConfig {
  if (typeof window === "undefined") return { ...DEFAULT_GIT_CONFIG };
  try {
    const raw = window.localStorage.getItem(gitConfigKey(projectId));
    if (!raw) return { ...DEFAULT_GIT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<GitConfig>;
    return { ...DEFAULT_GIT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_GIT_CONFIG };
  }
}

export function saveGitConfig(projectId: string, config: GitConfig) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(gitConfigKey(projectId), JSON.stringify(config));
}

export function isGitConfigured(config: GitConfig) {
  return config.remoteUrl.trim().length > 0;
}

export type GitOp = "pull" | "push";

export interface GitOpResult {
  ok: boolean;
  message: string;
}

// Simulates a pull/push against the configured remote. In this front-end
// prototype there is no real backend, so we resolve after a short delay with a
// realistic-sounding result derived from the config.
export function runGitOp(
  config: GitConfig,
  op: GitOp,
  scopeLabel: string
): Promise<GitOpResult> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      if (!isGitConfigured(config)) {
        resolve({
          ok: false,
          message: "No Git remote configured. Add one in project configuration.",
        });
        return;
      }

      const repo = shortRepoName(config.remoteUrl);
      if (op === "pull") {
        resolve({
          ok: true,
          message: `Pulled ${scopeLabel} from ${repo} (${config.branch})`,
        });
      } else {
        resolve({
          ok: true,
          message: `Pushed ${scopeLabel} to ${repo} (${config.branch})`,
        });
      }
    }, 1100);
  });
}

export function shortRepoName(remoteUrl: string) {
  const trimmed = remoteUrl.trim().replace(/\.git$/, "");
  const parts = trimmed.split(/[\/:]/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
  }
  return parts[parts.length - 1] ?? remoteUrl;
}
