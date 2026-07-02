import {
  Bot,
  User,
  Check,
  Clock,
  CircleDashed,
  Loader2,
  CalendarClock,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getProjectTasks, type ProjectTask, type TaskState } from "@/lib/data";

/** Parse a duration string like "4m 12s", "1h 25m", "45m" into seconds. */
function parseDuration(value: string): number {
  let seconds = 0;
  const hours = value.match(/(\d+)\s*h/);
  const minutes = value.match(/(\d+)\s*m/);
  const secs = value.match(/(\d+)\s*s/);
  if (hours) seconds += Number(hours[1]) * 3600;
  if (minutes) seconds += Number(minutes[1]) * 60;
  if (secs) seconds += Number(secs[1]);
  return seconds;
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (seconds && !hours) parts.push(`${seconds}s`);
  return parts.join(" ") || "0s";
}

const STATE_META: Record<
  TaskState,
  { label: string; icon: typeof Check; dot: string }
> = {
  done: { label: "Done", icon: Check, dot: "bg-foreground text-background" },
  "in-progress": {
    label: "In progress",
    icon: Loader2,
    dot: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  upcoming: {
    label: "Upcoming",
    icon: CircleDashed,
    dot: "bg-muted text-muted-foreground",
  },
};

function TaskRow({ task }: { task: ProjectTask }) {
  const meta = STATE_META[task.state];
  const StateIcon = meta.icon;
  const ActorIcon = task.actor === "agent" ? Bot : User;
  const upcoming = task.state === "upcoming";

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full",
          meta.dot
        )}
      >
        <StateIcon
          className={cn(
            "size-3.5",
            task.state === "in-progress" && "animate-spin"
          )}
        />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "truncate text-[13px] font-medium",
              upcoming && "text-muted-foreground"
            )}
          >
            {task.title}
          </span>
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {task.phase}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <CalendarClock className="size-3" />
            {task.timestamp}
          </span>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1">
            <ActorIcon className="size-3" />
            {task.actor === "agent" ? "Agent" : "Human"} · {task.actorName}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 text-[11.5px] text-muted-foreground">
        <Clock className="size-3" />
        {upcoming ? `est. ${task.duration}` : task.duration}
      </div>
    </li>
  );
}

export function ProjectTasksCard({
  projectId,
  className,
}: {
  projectId: string;
  className?: string;
}) {
  const tasks = getProjectTasks(projectId);
  const completed = tasks.filter((task) => task.state !== "upcoming");
  const upcoming = tasks.filter((task) => task.state === "upcoming");

  const agentSeconds = completed
    .filter((task) => task.actor === "agent" && task.state === "done")
    .reduce((total, task) => total + parseDuration(task.duration), 0);

  return (
    <Card className={cn("flex flex-col gap-0 overflow-hidden py-0", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
        <div>
          <div className="eyebrow">Task activity</div>
          <div className="mt-0.5 text-[12px] text-muted-foreground">
            {completed.length} completed · {upcoming.length} upcoming
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-2.5 py-1.5">
          <Bot className="size-4 text-muted-foreground" />
          <div className="leading-tight">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Agent time
            </div>
            <div className="text-[13px] font-medium tabular-nums">
              {formatDuration(agentSeconds)}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="px-4 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Completed
        </div>
        <ul className="divide-y">
          {completed.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>

        {upcoming.length > 0 ? (
          <>
            <div className="border-t px-4 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Upcoming
            </div>
            <ul className="divide-y">
              {upcoming.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </Card>
  );
}
