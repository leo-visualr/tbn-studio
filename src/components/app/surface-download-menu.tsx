"use client";

import { Download, File, FolderDown, Layers } from "lucide-react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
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
  downloadSurfaceExport,
  type SurfaceExportTarget,
} from "@/lib/surface-export";
import type { SurfaceGroup } from "@/lib/project-v2";

export interface SurfaceDownloadOptions {
  projectName: string;
  // The current surface group in context (for "this group"). Optional on the
  // top-level list where only "all" applies.
  surface?: SurfaceGroup;
  // A specific page/variant in context (for "this page").
  variantLabel?: string;
  breakpoint?: string;
  // All surface groups in the project (for "all surfaces").
  allSurfaces: SurfaceGroup[];
}

function downloadPage(
  projectName: string,
  surface: SurfaceGroup,
  variantLabel?: string,
  breakpoint?: string
) {
  const target: SurfaceExportTarget = { surface, variantLabel, breakpoint };
  downloadSurfaceExport({ projectName, scope: "page", targets: [target] });
  toast.success(
    `Downloading ${surface.name}${variantLabel ? ` — ${variantLabel}` : ""}`
  );
}

function downloadGroup(projectName: string, surface: SurfaceGroup) {
  downloadSurfaceExport({
    projectName,
    scope: "group",
    targets: [{ surface }],
  });
  toast.success(`Downloading ${surface.name} group`);
}

function downloadAll(projectName: string, allSurfaces: SurfaceGroup[]) {
  downloadSurfaceExport({
    projectName,
    scope: "all",
    targets: allSurfaces.map((surface) => ({ surface })),
  });
  toast.success(`Downloading all ${allSurfaces.length} surfaces`);
}

// The shared set of scope-aware menu items. Reused both as a standalone
// dropdown and embedded inside other action menus (as a submenu).
function ScopeItems({
  projectName,
  surface,
  variantLabel,
  breakpoint,
  allSurfaces,
}: SurfaceDownloadOptions) {
  return (
    <>
      {surface ? (
        <>
          <DropdownMenuItem
            onClick={() => downloadPage(projectName, surface, variantLabel, breakpoint)}
          >
            <File />
            This page{variantLabel ? `: ${variantLabel}` : ""}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => downloadGroup(projectName, surface)}>
            <FolderDown />
            This group
          </DropdownMenuItem>
        </>
      ) : null}
      <DropdownMenuItem onClick={() => downloadAll(projectName, allSurfaces)}>
        <Layers />
        All surfaces
      </DropdownMenuItem>
    </>
  );
}

// Standalone icon button that opens a dropdown with the download scopes.
export function SurfaceDownloadMenu({
  className,
  ...options
}: SurfaceDownloadOptions & { className?: string }) {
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
              aria-label="Download surfaces"
            />
          }
        >
          <Download className="size-4" />
        </TooltipTrigger>
        <TooltipContent>Download</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Download</DropdownMenuLabel>
        </DropdownMenuGroup>
        <ScopeItems {...options} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// A submenu (Download ▸ ...) for embedding inside an existing actions dropdown.
export function SurfaceDownloadSubmenu(options: SurfaceDownloadOptions) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Download />
        Download
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-48">
        <ScopeItems {...options} />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

export { downloadAll, downloadGroup, downloadPage };
