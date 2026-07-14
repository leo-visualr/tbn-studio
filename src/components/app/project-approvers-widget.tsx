import Link from "next/link";

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getAvatarSrc } from "@/lib/avatars";
import {
  APPROVAL_AREAS,
  APPROVAL_AREA_LABELS,
  type ApprovalPolicy,
  type ProjectApprover,
} from "@/lib/data";
import { cn } from "@/lib/utils";

const POLICY_BADGES: Record<ApprovalPolicy, string> = {
  any: "One approval advances",
  all: "All approvers required",
};

/**
 * One-line header version of the project approvers card: a compact pill with
 * the approver photos. Hover reveals the full per-area breakdown; clicking
 * opens the project configuration page, where approvers are edited.
 */
export function ProjectApproversWidget({
  projectId,
  approvers,
  policy,
}: {
  projectId: string;
  approvers: ProjectApprover[];
  policy: ApprovalPolicy;
}) {
  // One avatar per person, however many areas they cover.
  const uniqueApprovers = approvers.filter(
    (approver, index) => approvers.findIndex((a) => a.name === approver.name) === index
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/projects/${projectId}/settings`} />}
            aria-label="Project approvers"
            className="rounded-l-[16px] rounded-r-[8px] pl-1 pr-2.5"
          />
        }
      >
        <AvatarGroup>
          {uniqueApprovers.map((approver) => (
            <Avatar key={approver.name} size="sm" className="size-5">
              <AvatarImage src={getAvatarSrc(approver.name)} alt={approver.name} />
              <AvatarFallback className="text-[9px] font-medium">
                {approver.initials}
              </AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
        <span className="text-[12px] font-medium">Approvers</span>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        className={cn(
          // Light variant matching the approval status tooltip.
          "w-[340px] max-w-none border bg-popover p-3 text-popover-foreground shadow-md",
          "[&>*:last-child]:border-[0.5px] [&>*:last-child]:border-border [&>*:last-child]:bg-popover [&>*:last-child]:fill-popover"
        )}
      >
        <div className="w-full space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="eyebrow">Project approvers</span>
            <Badge className="bg-foreground text-background">{POLICY_BADGES[policy]}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {APPROVAL_AREAS.map((area) => {
              const areaApprovers = approvers.filter((approver) =>
                approver.areas.includes(area)
              );
              return (
                <div key={area} className="rounded-lg border bg-muted/30 p-2">
                  <div className="eyebrow mb-1.5">{APPROVAL_AREA_LABELS[area]}</div>
                  <ul className="space-y-1">
                    {areaApprovers.map((approver) => (
                      <li key={approver.name} className="flex items-center gap-1.5">
                        <Avatar size="sm" className="size-5 shrink-0">
                          <AvatarImage
                            src={getAvatarSrc(approver.name)}
                            alt={approver.name}
                          />
                          <AvatarFallback className="text-[9px] font-medium">
                            {approver.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0">
                          <span className="block truncate text-[12px] leading-tight">
                            {approver.name}
                          </span>
                          <span className="block text-[10.5px] leading-tight text-muted-foreground">
                            {approver.role}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
