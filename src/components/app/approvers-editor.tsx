"use client";

import { Plus, X } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  APPROVAL_AREAS,
  APPROVAL_AREA_LABELS,
  type ApprovalArea,
  type ApprovalPolicy,
  type MembershipRole,
  type ProjectApprover,
} from "@/lib/data";
import { getAvatarSrc } from "@/lib/avatars";
import { cn } from "@/lib/utils";

export interface ApproverOption {
  name: string;
  initials: string;
  role: MembershipRole;
}

/** Names assigned per approval area. */
export type AreaAssignments = Record<ApprovalArea, string[]>;

export const EMPTY_ASSIGNMENTS: AreaAssignments = {
  design: [],
  framing: [],
  behaviour: [],
  structure: [],
};

export function assignmentsFromApprovers(approvers: ProjectApprover[]): AreaAssignments {
  const assignments: AreaAssignments = {
    design: [],
    framing: [],
    behaviour: [],
    structure: [],
  };
  for (const approver of approvers) {
    for (const area of approver.areas) {
      assignments[area].push(approver.name);
    }
  }
  return assignments;
}

export function approversFromAssignments(
  assignments: AreaAssignments,
  people: ApproverOption[]
): ProjectApprover[] {
  const areasByName = new Map<string, ApprovalArea[]>();
  for (const area of APPROVAL_AREAS) {
    for (const name of assignments[area]) {
      areasByName.set(name, [...(areasByName.get(name) ?? []), area]);
    }
  }
  return Array.from(areasByName.entries()).flatMap(([name, areas]) => {
    const person = people.find((option) => option.name === name);
    return person ? [{ name, initials: person.initials, role: person.role, areas }] : [];
  });
}

export function hasApproverPerArea(assignments: AreaAssignments): boolean {
  return APPROVAL_AREAS.every((area) => assignments[area].length > 0);
}

const POLICY_OPTIONS: { value: ApprovalPolicy; label: string; description: string }[] = [
  {
    value: "any",
    label: "One approval advances",
    description: "A version moves forward as soon as any approver of the area signs off.",
  },
  {
    value: "all",
    label: "All approvers must approve",
    description: "Every approver assigned to the area signs off before a version advances.",
  },
];

export function ApproversEditor({
  people,
  assignments,
  onAssignmentsChange,
  policy,
  onPolicyChange,
}: {
  people: ApproverOption[];
  assignments: AreaAssignments;
  onAssignmentsChange: (assignments: AreaAssignments) => void;
  policy: ApprovalPolicy;
  onPolicyChange: (policy: ApprovalPolicy) => void;
}) {
  const add = (area: ApprovalArea, name: string) =>
    onAssignmentsChange({ ...assignments, [area]: [...assignments[area], name] });

  const remove = (area: ApprovalArea, name: string) =>
    onAssignmentsChange({
      ...assignments,
      [area]: assignments[area].filter((item) => item !== name),
    });

  return (
    <div className="space-y-4">
      <div className="divide-y overflow-hidden rounded-lg border">
        {APPROVAL_AREAS.map((area) => {
          const assigned = assignments[area];
          const available = people.filter((person) => !assigned.includes(person.name));

          return (
            <div key={area} className="space-y-2 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium">{APPROVAL_AREA_LABELS[area]}</span>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    disabled={available.length === 0}
                    className="flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-40"
                  >
                    <Plus className="size-3" />
                    Add approver
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {available.map((person) => (
                      <DropdownMenuItem key={person.name} onClick={() => add(area, person.name)}>
                        <Avatar size="sm" className="size-5">
                          <AvatarImage src={getAvatarSrc(person.name)} alt={person.name} />
                          <AvatarFallback className="text-[9px] font-medium">
                            {person.initials}
                          </AvatarFallback>
                        </Avatar>
                        {person.name}
                        <span className="ml-auto pl-3 text-[11px] text-muted-foreground">
                          {person.role}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {assigned.length === 0 ? (
                <p className="text-[12px] text-destructive">
                  At least one approver is required.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {assigned.map((name) => {
                    const person = people.find((option) => option.name === name);
                    return (
                      <span
                        key={name}
                        className="flex items-center gap-1.5 rounded-full border bg-muted/40 py-0.5 pl-1 pr-1.5 text-[12px]"
                      >
                        <Avatar size="sm" className="size-5">
                          <AvatarImage src={getAvatarSrc(name)} alt={name} />
                          <AvatarFallback className="text-[9px] font-medium">
                            {person?.initials ?? name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {name}
                        <button
                          type="button"
                          aria-label={`Remove ${name} from ${APPROVAL_AREA_LABELS[area]}`}
                          onClick={() => remove(area, name)}
                          className="cursor-pointer rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <div className="grid gap-2">
          {POLICY_OPTIONS.map((option) => {
            const selected = policy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onPolicyChange(option.value)}
                className={cn(
                  "cursor-pointer rounded-lg border p-3 text-left transition-colors",
                  selected ? "border-foreground/25 bg-muted/40" : "hover:bg-muted/25"
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-3.5 items-center justify-center rounded-full border",
                      selected ? "border-primary" : "border-muted-foreground/40"
                    )}
                  >
                    {selected ? <span className="size-1.5 rounded-full bg-primary" /> : null}
                  </span>
                  <span className="text-[13px] font-medium">{option.label}</span>
                </span>
                <p className="mt-1 pl-[22px] text-[12px] leading-relaxed text-muted-foreground">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-[12px] text-muted-foreground">
          The policy applies whenever an area has two or more approvers.
        </p>
      </div>
    </div>
  );
}
