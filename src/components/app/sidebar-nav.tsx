"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Boxes,
  BrainCircuit,
  Component,
  Workflow,
  Settings2,
  CircleUser,
  LogOut,
  ChevronsUpDown,
  Check,
  Smartphone,
  Layers3,
  Database,
  Building2,
  Tag,
  Receipt,
  MessageSquare,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useSidebarCollapsed } from "@/lib/sidebar-collapsed-client";
import { useComments } from "@/components/app/comment-mode-store";
import { CommentsListSheet } from "@/components/app/comments-list-sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CURRENT_USER,
  getOrganizationProjects,
  getProject,
  getProjectOrganization,
  PROJECTS,
} from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import { useDemoSession } from "@/lib/demo-session-client";
import { LogoMark } from "@/components/app/logo";

function NavLink({
  href,
  icon: Icon,
  label,
  active,
  locked,
  trailing,
  collapsed,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  active?: boolean;
  locked?: boolean;
  trailing?: React.ReactNode;
  collapsed?: boolean;
}) {
  const content = (
    <>
      <Icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-foreground" : "text-muted-foreground"
        )}
      />
      {collapsed ? null : (
        <>
          <span className="truncate">{label}</span>
          {trailing ? (
            <span className="ml-auto flex items-center">{trailing}</span>
          ) : null}
        </>
      )}
    </>
  );

  const base = cn(
    "flex w-full items-center rounded-lg text-[13.5px] transition-colors h-8",
    collapsed ? "justify-center px-0" : "gap-2.5 px-2.5"
  );

  let node: React.ReactNode;
  if (locked) {
    node = (
      <span
        className={cn(base, "cursor-default text-muted-foreground/60")}
        aria-disabled
      >
        {content}
      </span>
    );
  } else {
    node = (
      <Link
        href={href}
        aria-label={collapsed ? label : undefined}
        className={cn(
          base,
          active
            ? "bg-[#E9E9E9] text-[12px]/4 font-medium text-foreground dark:bg-muted"
            : "text-[12px]/4 font-normal text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        {content}
      </Link>
    );
  }

  if (!collapsed) return node;

  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger render={node as React.ReactElement} />
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function SidebarCommentsTrigger() {
  const comments = useComments();

  return (
    <TooltipProvider delay={1000}>
      <Tooltip>
        <CommentsListSheet
          trigger={
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Comments"
                >
                  <MessageSquare className="size-4 shrink-0 opacity-70" />
                  {comments.length > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-medium leading-[15px] text-primary-foreground">
                      {comments.length}
                    </span>
                  ) : null}
                </button>
              }
            />
          }
        />
        <TooltipContent side="right" className="max-w-60 text-left">
          <span className="flex flex-col gap-1">
            <span className="font-medium text-background">
              Comments{comments.length > 0 ? ` (${comments.length})` : ""}
            </span>
            <span className="text-background/80">
              Review feedback left on this workspace. Press{" "}
              <kbd className="rounded border border-background/30 bg-background/15 px-1 font-sans text-[10px] font-medium">
                C
              </kbd>{" "}
              to drop a new comment anywhere on the page.
            </span>
          </span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function resolveIsDark(value: string): boolean {
  if (value === "dark") return true;
  if (value === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function applyDocumentTheme(useDark: boolean) {
  document.documentElement.dataset.theme = useDark ? "dark" : "light";
  document.documentElement.classList.toggle("dark", useDark);
  document.body.classList.toggle("dark", useDark);
  document.documentElement.style.colorScheme = useDark ? "dark" : "light";
  document.body.style.colorScheme = useDark ? "dark" : "light";
}

function useDarkMode() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved =
      localStorage.getItem("tbn-theme") ?? localStorage.getItem("theme") ?? "system";
    setIsDark(resolveIsDark(saved));

    // Keep the toggle in sync with the OS preference while the saved choice is
    // "system" (the default), and with changes made elsewhere (e.g. the
    // account page or another tab) so the whole app stays on one theme.
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const sync = () => {
      const current =
        localStorage.getItem("tbn-theme") ?? localStorage.getItem("theme") ?? "system";
      const dark = resolveIsDark(current);
      applyDocumentTheme(dark);
      setIsDark(dark);
    };
    media?.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      media?.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle() {
    const next = !isDark;
    const value = next ? "dark" : "light";
    localStorage.setItem("tbn-theme", value);
    localStorage.setItem("theme", value);
    applyDocumentTheme(next);
    setIsDark(next);
  }

  return { isDark, toggle };
}

export function SidebarNav({
  context,
  projectId,
}: {
  context: "app" | "project";
  projectId?: string;
}) {
  const { isDark, toggle: toggleDarkMode } = useDarkMode();
  const { collapsed, toggle: toggleCollapsed } = useSidebarCollapsed();
  const pathname = usePathname();
  const router = useRouter();
  const session = useDemoSession();
  const project = projectId ? getProject(projectId) : null;
  const visibleProjects =
    session.role === "guest" ? getOrganizationProjects(session.organizationId) : PROJECTS;

  const collapseButton = (
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={toggleCollapsed}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={collapsed}
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4 shrink-0 opacity-70" />
              ) : (
                <PanelLeftClose className="size-4 shrink-0 opacity-70" />
              )}
            </button>
          }
        />
        <TooltipContent side="right">
          {collapsed ? "Expand sidebar" : "Collapse sidebar"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      {collapsed ? (
        <div className="flex flex-col items-center gap-2 px-2 pt-5 pb-4">
          <Link
            href={session.role === "guest" ? "/projects" : "/"}
            aria-label="TBN Studio home"
          >
            <LogoMark size={28} className="rounded-md" />
          </Link>
          {collapseButton}
          <SidebarCommentsTrigger />
          <div className="mt-1 h-px w-8 bg-sidebar-border" aria-hidden />
        </div>
      ) : (
        <div className="flex items-center gap-2 pl-6 pr-0 pt-5 pb-4">
          <Link
            href={session.role === "guest" ? "/projects" : "/"}
            className="flex min-w-0 items-center gap-2"
            aria-label="TBN Studio home"
          >
            <LogoMark size={28} className="rounded-md" />
            <span className="font-serif text-[17px] font-medium tracking-tight text-foreground">
              TBN Studio
            </span>
          </Link>
          <span className="ml-auto flex items-center">
            <SidebarCommentsTrigger />
            {collapseButton}
          </span>
        </div>
      )}

      <div className={cn("flex-1 overflow-y-auto", collapsed ? "px-2" : "pl-4")}>
        {context === "project" && project ? (
          <>
            {collapsed ? (
              <DropdownMenu>
                <TooltipProvider delay={300}>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <DropdownMenuTrigger
                          aria-label={`Project: ${project.name}. Switch project`}
                          className="mb-3 mt-1 flex w-full items-center justify-center rounded-lg border border-transparent [background:linear-gradient(var(--background),var(--background))_padding-box,linear-gradient(to_bottom,var(--sidebar-border),var(--sidebar-border))_border-box] p-2 transition-colors hover:[background:linear-gradient(color-mix(in_oklch,var(--muted)_40%,var(--background)),color-mix(in_oklch,var(--muted)_40%,var(--background)))_padding-box,linear-gradient(to_bottom,var(--sidebar-border),var(--sidebar-border))_border-box] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-medium">
                            {getProjectOrganization(project.id).initials}
                          </span>
                        </DropdownMenuTrigger>
                      }
                    />
                    <TooltipContent side="right">
                      {project.name}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <DropdownMenuContent className="w-64" align="start" side="right">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Switch project</DropdownMenuLabel>
                  </DropdownMenuGroup>
                  {visibleProjects.map((p) => {
                    const organization = getProjectOrganization(p.id);
                    return (
                      <DropdownMenuItem
                        key={p.id}
                        onClick={() => router.push(`/projects/${p.id}`)}
                        className="h-12 gap-2"
                      >
                        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-medium">
                          {organization.initials}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] leading-tight">
                            {p.name}
                          </span>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {organization.primaryDomain}
                          </span>
                        </span>
                        {p.id === project.id ? (
                          <Check className="size-4 shrink-0 opacity-70" />
                        ) : null}
                      </DropdownMenuItem>
                    );
                  })}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push("/projects")}
                    className="text-muted-foreground"
                  >
                    <Boxes className="size-4 opacity-70" />
                    All projects
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
            <DropdownMenu>
              <DropdownMenuTrigger className="mb-5 mt-1 flex w-full items-center gap-2 rounded-lg border border-transparent [background:linear-gradient(var(--background),var(--background))_padding-box,linear-gradient(to_bottom,var(--sidebar-border),var(--sidebar-border))_border-box] p-3 text-left transition-colors hover:[background:linear-gradient(color-mix(in_oklch,var(--muted)_40%,var(--background)),color-mix(in_oklch,var(--muted)_40%,var(--background)))_padding-box,linear-gradient(to_bottom,var(--sidebar-border),var(--sidebar-border))_border-box] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="min-w-0 flex-1">
                  <div className="eyebrow mb-1 text-[12px]/4 font-medium normal-case tracking-normal text-muted-foreground">Project</div>
                  <div className="truncate font-serif text-[15px] leading-tight">
                    {project.name}
                  </div>
                </div>
                <ChevronsUpDown className="size-4 shrink-0 opacity-60" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-(--anchor-width)" align="start">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Switch project</DropdownMenuLabel>
                </DropdownMenuGroup>
                {visibleProjects.map((p) => {
                  const organization = getProjectOrganization(p.id);
                  return (
                    <DropdownMenuItem
                      key={p.id}
                      onClick={() => router.push(`/projects/${p.id}`)}
                      className="h-12 gap-2"
                    >
                      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] font-medium">
                        {organization.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] leading-tight">
                          {p.name}
                        </span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {organization.primaryDomain}
                        </span>
                      </span>
                      {p.id === project.id ? (
                        <Check className="size-4 shrink-0 opacity-70" />
                      ) : null}
                    </DropdownMenuItem>
                  );
                })}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/projects")}
                  className="text-muted-foreground"
                >
                  <Boxes className="size-4 opacity-70" />
                  All projects
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            )}
            {collapsed ? null : (
              <div className="eyebrow px-2.5 pb-1">Project workspace</div>
            )}
            <nav className={cn("space-y-1", collapsed && "mt-2")}>
              <NavLink
                href={`/projects/${project.id}`}
                icon={Home}
                label="Dashboard"
                active={pathname === `/projects/${project.id}`}
                collapsed={collapsed}
              />
              <NavLink
                href={`/projects/${project.id}/foundation`}
                icon={Layers3}
                label="Foundation"
                active={pathname.startsWith(`/projects/${project.id}/foundation`)}
                collapsed={collapsed}
              />
              <NavLink
                href={`/projects/${project.id}/data`}
                icon={Database}
                label="Data"
                active={pathname === `/projects/${project.id}/data`}
                collapsed={collapsed}
              />
              <NavLink
                href={`/projects/${project.id}/surfaces`}
                icon={Smartphone}
                label="Surfaces"
                active={pathname.startsWith(`/projects/${project.id}/surfaces`)}
                collapsed={collapsed}
              />
            </nav>
          </>
        ) : session.role === "guest" ? (
          collapsed ? null : (
            <div className="px-2.5 pt-1">
              <div className="eyebrow pb-1 text-[12px]/4 font-medium normal-case tracking-normal text-muted-foreground">Guest access</div>
              <div className="rounded-lg border bg-background p-3 text-[12.5px] leading-relaxed text-muted-foreground">
                View shared projects and leave comments.
              </div>
            </div>
          )
        ) : (
          <>
            {collapsed ? null : (
              <div className="eyebrow px-2.5 pb-1 pt-1 text-[12px]/4 font-medium normal-case tracking-normal text-muted-foreground">Workspace</div>
            )}
            <nav className={cn("space-y-1", collapsed && "mt-2")}>
              <NavLink
                href="/"
                icon={Home}
                label="Dashboard"
                active={pathname === "/"}
                collapsed={collapsed}
              />
              {session.role === "system-admin" ? (
                <NavLink
                  href="/customers"
                  icon={Building2}
                  label="Customers"
                  active={pathname.startsWith("/customers")}
                  collapsed={collapsed}
                />
              ) : null}
              <NavLink
                href="/projects"
                icon={Boxes}
                label="Projects"
                active={pathname === "/projects"}
                collapsed={collapsed}
              />
              {session.role === "system-admin" ? (
                <>
                  <NavLink
                    href="/finances"
                    icon={Receipt}
                    label="Finances"
                    active={pathname.startsWith("/finances")}
                    collapsed={collapsed}
                  />
                  <NavLink
                    href="/pricing"
                    icon={Tag}
                    label="Pricing"
                    active={pathname.startsWith("/pricing")}
                    collapsed={collapsed}
                  />
                </>
              ) : null}
              <NavLink
                href="/models"
                icon={BrainCircuit}
                label="Models"
                active={pathname.startsWith("/models")}
                collapsed={collapsed}
              />
              <NavLink
                href="/workflows"
                icon={Workflow}
                label="Workflows"
                active={pathname.startsWith("/workflows")}
                collapsed={collapsed}
              />
              <NavLink
                href="/components"
                icon={Component}
                label="Components"
                active={pathname.startsWith("/components")}
                collapsed={collapsed}
              />
              <NavLink
                href="/admin"
                icon={Settings2}
                label="Admin"
                active={pathname.startsWith("/admin")}
                collapsed={collapsed}
              />
            </nav>
          </>
        )}
      </div>

      {/* Footer */}
      <div className={cn("mt-auto p-4", collapsed ? "px-2" : "pr-0")}>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={collapsed ? CURRENT_USER.name : undefined}
            className={cn(
              "flex w-full items-center rounded-lg border border-transparent [background:linear-gradient(var(--background),var(--background))_padding-box,linear-gradient(to_bottom,var(--sidebar-border),var(--sidebar-border))_border-box] text-left transition-colors hover:[background:linear-gradient(color-mix(in_oklch,var(--muted)_40%,var(--background)),color-mix(in_oklch,var(--muted)_40%,var(--background)))_padding-box,linear-gradient(to_bottom,var(--sidebar-border),var(--sidebar-border))_border-box] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              collapsed ? "justify-center p-2" : "gap-2 p-3"
            )}
          >
            <Avatar size="sm">
              <AvatarImage src={getAvatarSrc(CURRENT_USER.name)} alt={CURRENT_USER.name} />
              <AvatarFallback className="text-[10px] font-medium">
                {CURRENT_USER.initials}
              </AvatarFallback>
            </Avatar>
            {collapsed ? null : (
              <>
                <span className="min-w-0 flex-1 truncate text-[12px]/4 font-medium text-foreground">
                  {CURRENT_USER.name}
                </span>
                <ChevronsUpDown className="size-4 shrink-0 opacity-60" />
              </>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className={collapsed ? "min-w-44" : "w-(--anchor-width)"}
            align={collapsed ? "end" : "start"}
            side={collapsed ? "right" : "bottom"}
          >
            {session.role !== "guest" ? (
              <DropdownMenuItem onClick={() => router.push("/account")} className="gap-2">
                <CircleUser className="size-4 opacity-70" />
                My Account
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              onClick={(event) => {
                event.preventDefault();
                toggleDarkMode();
              }}
              className="gap-2"
            >
              {isDark ? (
                <Sun className="size-4 opacity-70" />
              ) : (
                <Moon className="size-4 opacity-70" />
              )}
              {isDark ? "Light mode" : "Dark mode"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/login")} className="gap-2">
              <LogOut className="size-4 opacity-70" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
