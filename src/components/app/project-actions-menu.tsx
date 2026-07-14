"use client";

import Link from "next/link";
import { MoreVertical, Copy, Settings, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDemoSession } from "@/lib/demo-session-client";

/**
 * Overflow menu of secondary actions on the project overview, mirroring the
 * artifact actions menu used on activity pages. Prototype: destructive and
 * duplicate actions only fire toasts.
 */
export function ProjectActionsMenu({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  const session = useDemoSession();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="rounded-[8px]"
            aria-label="Project actions"
          />
        }
      >
        <MoreVertical />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem render={<Link href={`/projects/${projectId}/settings`} />}>
          <Settings />
          Configuration
        </DropdownMenuItem>
        {session.canEdit ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => toast.success(`Duplicated ${projectName}`)}>
              <Copy />
              Duplicate project
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => toast.success(`${projectName} deleted`)}
            >
              <Trash2 />
              Delete project
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
