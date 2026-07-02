"use client";

import { useState } from "react";
import { MoreVertical, Copy, Trash2, Bot, History } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ModelTabs, HistoryCard } from "@/components/app/activity-workspace";
import { requestGenerateVersion } from "@/components/app/context-sheets-version-store";
import { useDemoSession } from "@/lib/demo-session-client";
import type {
  ActivityDocumentVersion,
  TbnosActivityModel,
} from "@/lib/data";

type ActiveDrawer = "instructions" | "history" | null;

export function ActivityActionsMenu({
  artifactLabel,
  model,
  versions,
}: {
  artifactLabel: string;
  model: TbnosActivityModel;
  versions: ActivityDocumentVersion[];
}) {
  const session = useDemoSession();
  const [drawer, setDrawer] = useState<ActiveDrawer>(null);
  const [instructionsExpanded, setInstructionsExpanded] = useState(false);

  const duplicate = () => {
    requestGenerateVersion();
    toast.success(`Duplicated ${artifactLabel}`);
  };

  const remove = () => {
    toast.success(`${artifactLabel} deleted`, {
      description: "The artifact has been removed from this activity.",
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              className="rounded-[8px]"
              aria-label="Artifact actions"
            />
          }
        >
          <MoreVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onClick={() => setDrawer("instructions")}>
            <Bot />
            Agent instructions
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setDrawer("history")}>
            <History />
            Artifact history
          </DropdownMenuItem>
          {session.canEdit ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={duplicate}>
                <Copy />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={remove}>
                <Trash2 />
                Delete artifact
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <Sheet
        open={drawer === "instructions"}
        onOpenChange={(open) => {
          setDrawer(open ? "instructions" : null);
          if (!open) setInstructionsExpanded(false);
        }}
      >
        <SheetContent
          className={
            instructionsExpanded
              ? "gap-0 transition-[max-width,width] duration-300 ease-out data-[side=right]:w-[66vw] data-[side=right]:sm:max-w-[66vw]"
              : "gap-0 transition-[max-width,width] duration-300 ease-out data-[side=right]:w-3/4 data-[side=right]:sm:max-w-xl"
          }
        >
          <SheetHeader className="border-b">
            <SheetTitle>Agent instructions</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <ModelTabs
              model={model}
              expanded={instructionsExpanded}
              onToggleExpand={() => setInstructionsExpanded((v) => !v)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet
        open={drawer === "history"}
        onOpenChange={(open) => setDrawer(open ? "history" : null)}
      >
        <SheetContent className="w-full gap-0 sm:max-w-xl">
          <SheetHeader className="border-b">
            <SheetTitle>Artifact history</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <HistoryCard versions={versions} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
