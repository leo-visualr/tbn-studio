"use client";

import { SidebarNav } from "@/components/app/sidebar-nav";
import { CommentOverlay } from "@/components/app/comment-overlay";
import { useDemoSession } from "@/lib/demo-session-client";
import { useSidebarCollapsed } from "@/lib/sidebar-collapsed-client";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function AppShell({
  context,
  projectId,
  children,
  mainClassName,
  contentClassName,
}: {
  context: "app" | "project";
  projectId?: string;
  /** Retained for call-site compatibility; no longer rendered. */
  crumbs?: Crumb[];
  children: React.ReactNode;
  mainClassName?: string;
  contentClassName?: string;
}) {
  const session = useDemoSession();
  const { collapsed } = useSidebarCollapsed();
  const isGuest = session.role === "guest";
  const showSidebar = !isGuest || context === "project";

  return (
    <div
      className={cn(
        "grid min-h-screen grid-cols-1",
        showSidebar &&
          (collapsed ? "md:grid-cols-[64px_1fr]" : "md:grid-cols-[240px_1fr]")
      )}
    >
      {showSidebar ? (
        <aside className="sticky top-0 hidden h-screen overflow-y-auto bg-sidebar md:block">
          <SidebarNav context={context} projectId={projectId} />
        </aside>
      ) : null}
      <div className="min-w-0 bg-sidebar p-4">
        <main
          className={cn(
            "min-h-[calc(100vh-2rem)] w-full rounded-xl border bg-card p-6",
            mainClassName
          )}
        >
          <div className={cn("animate-fade-up", contentClassName)}>{children}</div>
        </main>
      </div>
      <CommentOverlay />
    </div>
  );
}
