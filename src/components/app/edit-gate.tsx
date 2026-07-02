"use client";

import type { ReactNode } from "react";

import { useDemoSession } from "@/lib/demo-session-client";

/**
 * Returns true when the active session is allowed to perform editing /
 * generating / mutating actions. Guests are view + comment only.
 */
export function useCanEdit(): boolean {
  return useDemoSession().canEdit;
}

/**
 * Renders children only when the active session can edit. Use this to hide
 * every non-view, non-comment interaction (generate, new, save, edit, delete,
 * upload, etc.) from guest users.
 *
 * The wrapper carries `data-edit-only`, which a paint-time CSS rule
 * (see globals.css) hides for guests before React hydrates — so there is no
 * flash of edit UI if a stale (non-guest) payload is shown first.
 */
export function EditOnly({ children }: { children: ReactNode }) {
  if (!useCanEdit()) return null;
  return (
    <div data-edit-only className="contents">
      {children}
    </div>
  );
}
