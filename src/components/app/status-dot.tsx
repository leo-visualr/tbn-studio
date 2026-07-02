import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SectionStatus } from "@/lib/data";

export function StatusDot({
  status,
  className,
}: {
  status: SectionStatus;
  className?: string;
}) {
  if (status === "locked") {
    return <Lock className={cn("size-3 text-muted-foreground/50", className)} />;
  }
  return (
    <span
      className={cn(
        "inline-block size-[7px] rounded-full",
        status === "done" && "bg-foreground",
        status === "active" &&
          "bg-background shadow-[inset_0_0_0_2px_var(--color-foreground)]",
        className
      )}
    />
  );
}

export function statusLabel(status: SectionStatus) {
  return status === "done"
    ? "Done"
    : status === "active"
      ? "In progress"
      : "Locked";
}
