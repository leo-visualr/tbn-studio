"use client";

import { useState } from "react";

import {
  ApproversEditor,
  EMPTY_ASSIGNMENTS,
  hasApproverPerArea,
  type AreaAssignments,
} from "@/components/app/approvers-editor";
import { PEOPLE, type ApprovalPolicy } from "@/lib/data";

const PEOPLE_OPTIONS = PEOPLE.map((person) => ({
  name: person.name,
  initials: person.initials,
  role: person.role,
}));

export function NewProjectApproversFields() {
  const [assignments, setAssignments] = useState<AreaAssignments>(EMPTY_ASSIGNMENTS);
  const [policy, setPolicy] = useState<ApprovalPolicy>("any");
  const complete = hasApproverPerArea(assignments);

  return (
    <div className="space-y-2">
      <ApproversEditor
        people={PEOPLE_OPTIONS}
        assignments={assignments}
        onAssignmentsChange={setAssignments}
        policy={policy}
        onPolicyChange={setPolicy}
      />
      {complete ? (
        <p className="text-[12.5px] text-muted-foreground">
          Every area is covered. Approvers can be changed later from the project dashboard.
        </p>
      ) : null}
    </div>
  );
}
