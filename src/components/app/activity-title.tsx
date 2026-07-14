"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function ActivityTitle({
  title,
  description,
  count,
  countLabel,
}: {
  title: string;
  description: string;
  count?: number;
  countLabel?: string;
}) {
  const heading = <h1 className="title-serif text-[28px] leading-tight">{title}</h1>;

  return (
    <div className="flex items-center gap-2">
      {description ? (
        <Tooltip>
          <TooltipTrigger render={<span className="inline-flex cursor-default" />}>
            {heading}
          </TooltipTrigger>
          <TooltipContent className="max-w-sm text-left leading-relaxed">
            {description}
          </TooltipContent>
        </Tooltip>
      ) : (
        heading
      )}
      {typeof count === "number" ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <span className="inline-flex h-5 min-w-5 shrink-0 cursor-default items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-medium leading-none text-muted-foreground" />
            }
          >
            {count}
          </TooltipTrigger>
          <TooltipContent>
            {count} {countLabel ?? (count === 1 ? "item" : "items")}
          </TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}
