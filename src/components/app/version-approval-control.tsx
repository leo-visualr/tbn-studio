"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, FileText } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import type { DemoRole } from "@/lib/demo-session";
import {
  getVersionApprovalState,
  type ApprovalPolicy,
  type ProjectApprover,
  type VersionApproval,
} from "@/lib/data";
import { getAvatarSrc } from "@/lib/avatars";
import { cn } from "@/lib/utils";

/** The slice of a document version this control needs. */
export interface VersionApprovalOption {
  version: string;
  label: string;
  updated: string;
  approvals: VersionApproval[];
}

// Status hues shared with the version history list.
const APPROVED_DOT = "#008052";
const WAITING_DOT = "#E0B341";

// The demo session only carries a role, so approvals granted from the toolbar
// are attributed to the person that role represents in the dummy data.
const ROLE_IDENTITY: Record<DemoRole, { name: string; initials: string }> = {
  "system-admin": { name: "Tom Sawyer", initials: "TS" },
  "client-admin": { name: "Dana Keller", initials: "DK" },
  "client-user": { name: "Dana Keller", initials: "DK" },
  guest: { name: "Guest", initials: "G" },
};

const statusDot = (color: string) => (
  <span
    aria-hidden
    className="inline-block size-[9px] shrink-0 rounded-full transition-colors duration-300"
    style={{ backgroundColor: color }}
  />
);

/**
 * Animates its own width to match the content inside, so a pill whose label
 * changes length (version switch, "Awaiting 1 approval" → "Approved") resizes
 * smoothly instead of snapping. Width is measured, not `auto`, which keeps the
 * transition on a tiny bounded element rather than the page layout.
 */
function AnimatedWidth({ children }: { children: ReactNode }) {
  const innerRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => setWidth(el.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      className="inline-flex overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      style={width === undefined ? undefined : { width }}
    >
      <span ref={innerRef} className="inline-flex w-max items-center">
        {children}
      </span>
    </span>
  );
}

// Interactive variant of the surface filter pill: same visual spec as the
// segmented control options, plus a pointer cursor for the dropdown trigger.
const pillTriggerClass = `${filterTogglePillClass} cursor-pointer`;

export function VersionApprovalControl({
  versions,
  approvers,
  policy,
}: {
  /** Newest first, matching `getActivityDocumentVersions`. */
  versions: VersionApprovalOption[];
  /** Project approvers responsible for this activity's area. */
  approvers: ProjectApprover[];
  policy: ApprovalPolicy;
}) {
  const session = useDemoSession();

  // Approvals granted from the toolbar in this session, merged on top of the
  // seeded data. Prototype-local: nothing persists.
  const [granted, setGranted] = useState<Record<string, VersionApproval[]>>({});

  // Suppress the change animations on first paint: the page entrance already
  // fades the toolbar in, so the flick should only play on real user changes.
  const mountedRef = useRef(false);
  useLayoutEffect(() => {
    mountedRef.current = true;
  }, []);
  const changeAnimation = (cls: string) => (mountedRef.current ? cls : undefined);

  const sharedVersion = useContextSheetsVersion();
  const selected = versions.some((v) => v.version === sharedVersion)
    ? sharedVersion
    : (versions[0]?.version ?? "");
  const current = versions.find((v) => v.version === selected) ?? versions[0];

  if (!current) return null;

  const approvalsFor = (option: VersionApprovalOption): VersionApproval[] => [
    ...option.approvals,
    ...(granted[option.version] ?? []),
  ];

  const approvals = approvalsFor(current);
  const approvedNames = new Set(approvals.map((approval) => approval.name));
  const state = getVersionApprovalState(approvals, approvers, policy);
  const waiting = state.state === "waiting";

  const approveNow = () => {
    const pending = approvers.filter((approver) => !approvedNames.has(approver.name));
    if (pending.length === 0) return;

    // Approve as the current demo user when they are one of the pending
    // approvers; otherwise act on behalf of the next pending approver.
    const identity = ROLE_IDENTITY[session.role];
    const actor = pending.find((approver) => approver.name === identity.name) ?? pending[0];

    setGranted((prev) => ({
      ...prev,
      [current.version]: [
        ...(prev[current.version] ?? []),
        { name: actor.name, initials: actor.initials, approvedAt: "Just now" },
      ],
    }));

    const nextRemaining = Math.max(state.remainingCount - 1, 0);
    toast.success(
      nextRemaining === 0
        ? `${actor.name} approved ${current.version} — ready to advance`
        : `${actor.name} approved ${current.version} — ${nextRemaining} more needed`
    );
  };

  const waitingText =
    policy === "all"
      ? `${state.approvedCount} of ${state.requiredCount} approvals`
      : `Awaiting ${state.remainingCount} approval${state.remainingCount === 1 ? "" : "s"}`;

  return (
    <TooltipProvider delay={400}>
      <div className={filterToggleGroupClass}>
        {/* Version selector — "v3 – Trade & branch context" */}
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  nativeButton={false}
                  render={<span data-checked className={cn(pillTriggerClass, "group")} />}
                />
              }
            >
              <FileText className="size-3 shrink-0 opacity-70" />
              <AnimatedWidth>
                <span
                  key={current.version}
                  className={cn("max-w-[220px] truncate", changeAnimation("animate-count-flip"))}
                >
                  {current.version} – {current.label}
                </span>
              </AnimatedWidth>
              <ChevronDown className="size-3 shrink-0 opacity-70 transition-transform duration-200 ease-out group-data-[popup-open]:rotate-180 motion-reduce:transition-none" />
            </TooltipTrigger>
            <TooltipContent>Document version — switch between saved versions.</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="start">
            <DropdownMenuRadioGroup value={selected} onValueChange={setContextSheetsVersion}>
              {versions.map((option) => {
                const optionState = getVersionApprovalState(
                  approvalsFor(option),
                  approvers,
                  policy
                );
                return (
                  <DropdownMenuRadioItem key={option.version} value={option.version}>
                    {statusDot(optionState.state === "approved" ? APPROVED_DOT : WAITING_DOT)}
                    <span className="truncate">
                      {option.version} – {option.label}
                    </span>
                  </DropdownMenuRadioItem>
                );
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Approval status — hover reveals the approver list with per-person state */}
        <Tooltip>
          <TooltipTrigger render={<span className={cn(filterTogglePillClass, "gap-1.5 whitespace-nowrap")} />}>
            <span
              key={`${selected}-${state.approvedCount}-${state.state}`}
              className={cn("inline-flex", changeAnimation("animate-status-icon-pop"))}
            >
              {statusDot(waiting ? WAITING_DOT : APPROVED_DOT)}
            </span>
            <AnimatedWidth>
              <span
                key={`${selected}-${state.approvedCount}-${state.state}`}
                className={cn("whitespace-nowrap", changeAnimation("animate-status-resolve"))}
              >
                {waiting ? waitingText : "Approved"}
              </span>
            </AnimatedWidth>
          </TooltipTrigger>
          <TooltipContent
            className={cn(
              // Light variant: popover surface instead of the default dark tooltip,
              // including the arrow (last child of the popup).
              "border bg-popover p-2 text-popover-foreground shadow-md",
              "[&>*:last-child]:border-[0.5px] [&>*:last-child]:border-border [&>*:last-child]:bg-popover [&>*:last-child]:fill-popover"
            )}
          >
            <div className="space-y-1.5">
              {approvers.map((approver) => {
                const approval = approvals.find((item) => item.name === approver.name);
                // Granted from this toolbar moments ago — pop the badge and
                // flick the status line so the change is felt in place.
                const justApproved = approval?.approvedAt === "Just now";
                return (
                  <div key={approver.name} className="flex items-center gap-2">
                    <Avatar
                      size="sm"
                      className={cn(
                        "size-5 shrink-0 transition-opacity duration-300",
                        !approval && "opacity-45"
                      )}
                    >
                      <AvatarImage src={getAvatarSrc(approver.name)} alt={approver.name} />
                      <AvatarFallback className="text-[9px] font-medium">
                        {approver.initials}
                      </AvatarFallback>
                      {approval ? (
                        <AvatarBadge className={justApproved ? "animate-status-icon-pop" : undefined} />
                      ) : null}
                    </Avatar>
                    <div className="min-w-0">
                      <div className="font-medium">{approver.name}</div>
                      <div
                        key={approval ? "approved" : "pending"}
                        className={cn(
                          "text-muted-foreground",
                          justApproved && "animate-status-resolve"
                        )}
                      >
                        {approval
                          ? `Approved · ${approval.approvedAt}`
                          : "Pending approval"}
                      </div>
                    </div>
                  </div>
                );
              })}
              {/* Approve now — the only way to change approval state */}
              {waiting && session.canEdit ? (
                <button
                  type="button"
                  onClick={approveNow}
                  className="mt-1 flex h-7 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-background px-2 text-[12px] font-medium leading-none text-primary shadow-[0_0_0_1px_var(--color-border)] transition-[background-color,color,transform] duration-150 ease-out hover:bg-primary hover:text-primary-foreground active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Check className="size-3" />
                  Approve now
                </button>
              ) : null}
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
