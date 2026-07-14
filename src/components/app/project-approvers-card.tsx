"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ApproversEditor,
  approversFromAssignments,
  type AreaAssignments,
} from "@/components/app/approvers-editor";
import { getAvatarSrc } from "@/lib/avatars";
import { useDemoSession } from "@/lib/demo-session-client";
import {
  APPROVAL_AREAS,
  APPROVAL_AREA_LABELS,
  PEOPLE,
  type ApprovalPolicy,
} from "@/lib/data";

const PEOPLE_OPTIONS = PEOPLE.map((person) => ({
  name: person.name,
  initials: person.initials,
  role: person.role,
}));

const POLICY_BADGES: Record<ApprovalPolicy, string> = {
  any: "One approval advances",
  all: "All approvers required",
};

/**
 * Configuration section for the project approvers. Editors get the live
 * editor straight away (changes commit through the page-level Save);
 * viewers get the read-only per-area breakdown.
 */
export function ProjectApproversCard({
  assignments,
  onAssignmentsChange,
  policy,
  onPolicyChange,
}: {
  assignments: AreaAssignments;
  onAssignmentsChange: (assignments: AreaAssignments) => void;
  policy: ApprovalPolicy;
  onPolicyChange: (policy: ApprovalPolicy) => void;
}) {
  const session = useDemoSession();
  const approvers = approversFromAssignments(assignments, PEOPLE_OPTIONS);

  return (
    <Card className="mb-6 grid gap-0 p-0 lg:grid-cols-[300px_1fr]">
      <div className="flex flex-col gap-2.5 border-b border-border bg-muted/40 px-6 py-6 lg:border-b-0 lg:border-r">
        <h2 className="font-serif text-[18px] leading-tight">Approvers</h2>
        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
          Who signs document versions off in each area before the project advances.
        </p>
        {!session.canEdit ? (
          <div className="mt-1">
            <Badge variant="outline">{POLICY_BADGES[policy]}</Badge>
          </div>
        ) : null}
      </div>

      <div className="min-w-0 px-6 py-6">
        {session.canEdit ? (
          <ApproversEditor
            people={PEOPLE_OPTIONS}
            assignments={assignments}
            onAssignmentsChange={onAssignmentsChange}
            policy={policy}
            onPolicyChange={onPolicyChange}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {APPROVAL_AREAS.map((area) => {
              const areaApprovers = approvers.filter((approver) =>
                approver.areas.includes(area)
              );
              return (
                <div key={area} className="rounded-lg border bg-muted/30 p-3">
                  <div className="eyebrow mb-2">{APPROVAL_AREA_LABELS[area]}</div>
                  <ul className="space-y-1.5">
                    {areaApprovers.map((approver) => (
                      <li key={approver.name} className="flex items-center gap-2">
                        <Avatar size="sm" className="size-6">
                          <AvatarImage
                            src={getAvatarSrc(approver.name)}
                            alt={approver.name}
                          />
                          <AvatarFallback className="text-[10px] font-medium">
                            {approver.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] leading-tight">
                            {approver.name}
                          </span>
                          <span className="block text-[11px] leading-tight text-muted-foreground">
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
        )}
      </div>
    </Card>
  );
}
