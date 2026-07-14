import { PlusCircle, Pencil, MinusCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { getAvatarSrc } from "@/lib/avatars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export type ChangeKind = "added" | "updated" | "removed";

export type ChangeEntry = {
  id: string;
  kind: ChangeKind;
  sheet: string;
  detail: string;
  author: string;
  initials: string;
  time: string;
};

export const CHANGE_LOG: ChangeEntry[] = [
  {
    id: "cl1",
    kind: "updated",
    sheet: "Business Context",
    detail: "Refined background & current state with discovery-call insights.",
    author: "Vanessa P.",
    initials: "VP",
    time: "2h ago",
  },
  {
    id: "cl2",
    kind: "added",
    sheet: "Business Context",
    detail: "Added context line “Compliance or regulatory requirements”.",
    author: "Vanessa P.",
    initials: "VP",
    time: "2h ago",
  },
  {
    id: "cl3",
    kind: "added",
    sheet: "Risks",
    detail: "Added context line “Regulatory hurdles”.",
    author: "Tom Sawyer",
    initials: "TS",
    time: "Yesterday",
  },
  {
    id: "cl4",
    kind: "updated",
    sheet: "Purpose & Goals",
    detail: "Reordered context lines to lead with the vision statement.",
    author: "Tom Sawyer",
    initials: "TS",
    time: "Yesterday",
  },
  {
    id: "cl5",
    kind: "removed",
    sheet: "Platform & Approach",
    detail: "Removed context line “Legacy portal migration”.",
    author: "TBN Studio",
    initials: "TS",
    time: "3d ago",
  },
  {
    id: "cl6",
    kind: "added",
    sheet: "Context Sheets",
    detail: "Generated first set of eight context sheets from briefing notes.",
    author: "TBN Studio",
    initials: "TS",
    time: "3d ago",
  },
];

const CHANGE_META: Record<
  ChangeKind,
  { label: string; icon: typeof PlusCircle; className: string }
> = {
  added: { label: "Added", icon: PlusCircle, className: "text-foreground" },
  updated: { label: "Updated", icon: Pencil, className: "text-muted-foreground" },
  removed: { label: "Removed", icon: MinusCircle, className: "text-muted-foreground" },
};

export function ChangeLogTimeline({ entries = CHANGE_LOG }: { entries?: ChangeEntry[] }) {
  return (
    <ol className="relative space-y-4 before:absolute before:left-[11px] before:top-1 before:bottom-1 before:w-px before:bg-border/70">
      {entries.map((entry) => {
        const meta = CHANGE_META[entry.kind];
        const Icon = meta.icon;
        return (
          <li key={entry.id} className="relative flex gap-3 pl-0">
            <span className="z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border bg-card">
              <Icon className={cn("size-3.5", meta.className)} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <Badge variant="outline" className="px-1.5 py-0 text-[10.5px]">
                  {meta.label}
                </Badge>
                <span className="text-[13px] font-medium">{entry.sheet}</span>
                <span className="ml-auto text-[11.5px] text-muted-foreground">
                  {entry.time}
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
                {entry.detail}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <Avatar className="size-4 shrink-0">
                  <AvatarImage src={getAvatarSrc(entry.author)} alt={entry.author} />
                  <AvatarFallback className="text-[9px] font-medium text-foreground">
                    {entry.initials}
                  </AvatarFallback>
                </Avatar>
                {entry.author}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
