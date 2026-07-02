"use client";

import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  filterToggleGroupClass,
  filterTogglePillClass,
} from "@/components/app/surface-canvas";
import {
  useContextSheetsVersion,
  setContextSheetsVersion,
} from "@/components/app/context-sheets-version-store";
import { useDemoSession } from "@/lib/demo-session-client";
import type { ActivityStatus, ApprovalStatus } from "@/lib/data";

const workflowLabels: Record<ActivityStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  done: "Done",
  "not-available": "Not available",
};

const approvalLabels: Record<ApprovalStatus, string> = {
  "waiting-approval": "Waiting approval",
  "not-approved": "Not approved",
  approved: "Approved",
  "adjustments-requested": "Adjustments requested",
};

// Colour per workflow status, shown as a small circle beside the label in the
// dropdown options.
const workflowDotColor: Record<ActivityStatus, string> = {
  "not-started": "#E0B341",
  "in-progress": "#2F6FED",
  done: "#008052",
  "not-available": "#C9C9CC",
};

// Colour per approval status, shown as a small circle beside the label.
const approvalDotColor: Record<ApprovalStatus, string> = {
  "waiting-approval": "#E0B341",
  "not-approved": "#C9C9CC",
  approved: "#008052",
  "adjustments-requested": "#D2502E",
};

const workflowDescriptions: Record<ActivityStatus, string> = {
  "not-started": "Work on this activity hasn't begun yet.",
  "in-progress": "This activity is actively being worked on.",
  done: "This activity is complete.",
  "not-available": "This activity isn't available for this project.",
};

const approvalDescriptions: Record<ApprovalStatus, string> = {
  "waiting-approval": "Submitted and awaiting client approval.",
  "not-approved": "Not yet submitted for approval.",
  approved: "Approved by the client.",
  "adjustments-requested": "The client requested changes before approval.",
};

const statusDotMarker = (color: string) => (
  <span
    aria-hidden
    className="inline-block size-[9px] shrink-0 rounded-full"
    style={{ backgroundColor: color }}
  />
);

export type VersionStatus = {
  version: string;
  workflowStatus: ActivityStatus;
  approvalStatus: ApprovalStatus;
};

// Interactive variant of the surface filter pill: same visual spec as the
// segmented control options, plus a pointer cursor for the dropdown triggers.
const pillTriggerClass = `${filterTogglePillClass} cursor-pointer`;

export function ActivityStatusControls({
  initialWorkflowStatus,
  initialApprovalStatus,
  versions,
}: {
  initialWorkflowStatus: ActivityStatus;
  initialApprovalStatus: ApprovalStatus;
  versions?: VersionStatus[];
}) {
  const session = useDemoSession();
  const hasVersions = Boolean(versions && versions.length > 0);

  const [statusByVersion, setStatusByVersion] = useState<
    Record<string, { workflowStatus: ActivityStatus; approvalStatus: ApprovalStatus }>
  >(() => {
    const map = Object.fromEntries(
      (versions ?? []).map((v) => [
        v.version,
        { workflowStatus: v.workflowStatus, approvalStatus: v.approvalStatus },
      ])
    );
    if (!hasVersions) {
      map.__default = {
        workflowStatus: initialWorkflowStatus,
        approvalStatus: initialApprovalStatus,
      };
    }
    return map;
  });
  const sharedVersion = useContextSheetsVersion();
  const version = hasVersions ? sharedVersion : "__default";
  const setVersion = (next: string) => setContextSheetsVersion(next);

  const current =
    statusByVersion[version] ?? {
      workflowStatus: initialWorkflowStatus,
      approvalStatus: initialApprovalStatus,
    };
  const workflowStatus = current.workflowStatus;
  const approvalStatus = current.approvalStatus;

  const setWorkflowStatus = (value: ActivityStatus) =>
    setStatusByVersion((prev) => ({
      ...prev,
      [version]: { ...current, workflowStatus: value },
    }));

  const setApprovalStatus = (value: ApprovalStatus) =>
    setStatusByVersion((prev) => ({
      ...prev,
      [version]: { ...current, approvalStatus: value },
    }));

  const workflowSegment = session.canEdit ? (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              nativeButton={false}
              render={<span data-checked className={pillTriggerClass} />}
            />
          }
        >
          {statusDotMarker(workflowDotColor[workflowStatus])}
          {workflowLabels[workflowStatus]}
          <ChevronDown className="size-3 opacity-70" />
        </TooltipTrigger>
        <TooltipContent>{workflowDescriptions[workflowStatus]}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={workflowStatus}
          onValueChange={(value) => setWorkflowStatus(value as ActivityStatus)}
        >
          {(Object.keys(workflowLabels) as ActivityStatus[]).map((key) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {statusDotMarker(workflowDotColor[key])}
              {workflowLabels[key]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <Tooltip>
      <TooltipTrigger render={<span data-checked className={filterTogglePillClass} />}>
        {statusDotMarker(workflowDotColor[workflowStatus])}
        {workflowLabels[workflowStatus]}
      </TooltipTrigger>
      <TooltipContent>{workflowDescriptions[workflowStatus]}</TooltipContent>
    </Tooltip>
  );

  const versionSegment = hasVersions ? (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              nativeButton={false}
              render={<span data-checked className={pillTriggerClass} />}
            />
          }
        >
          <FileText className="size-3 opacity-70" />
          {version}
          <ChevronDown className="size-3 opacity-70" />
        </TooltipTrigger>
        <TooltipContent>Document version — switch between saved versions.</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup value={version} onValueChange={setVersion}>
          {versions!.map((v) => (
            <DropdownMenuRadioItem key={v.version} value={v.version}>
              {v.version}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null;

  const approvalSegment = session.canEdit ? (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              nativeButton={false}
              render={<span data-checked className={pillTriggerClass} />}
            />
          }
        >
          {statusDotMarker(approvalDotColor[approvalStatus])}
          {approvalLabels[approvalStatus]}
          <ChevronDown className="size-3 opacity-70" />
        </TooltipTrigger>
        <TooltipContent>{approvalDescriptions[approvalStatus]}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup
          value={approvalStatus}
          onValueChange={(value) => setApprovalStatus(value as ApprovalStatus)}
        >
          {(Object.keys(approvalLabels) as ApprovalStatus[]).map((key) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {statusDotMarker(approvalDotColor[key])}
              {approvalLabels[key]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <Tooltip>
      <TooltipTrigger render={<span data-checked className={filterTogglePillClass} />}>
        {statusDotMarker(approvalDotColor[approvalStatus])}
        {approvalLabels[approvalStatus]}
      </TooltipTrigger>
      <TooltipContent>{approvalDescriptions[approvalStatus]}</TooltipContent>
    </Tooltip>
  );

  // All three controls live inside one shared segmented block so they read as a
  // single status group rather than three separate boxes.
  return (
    <TooltipProvider>
      <div className={filterToggleGroupClass}>
        {workflowSegment}
        {versionSegment}
        {approvalSegment}
      </div>
    </TooltipProvider>
  );
}
