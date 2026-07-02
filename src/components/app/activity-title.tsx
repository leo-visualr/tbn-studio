"use client";

import { Info } from "lucide-react";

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
  return (
    <div className="flex items-center gap-2">
      <h1 className="title-serif text-[28px] leading-tight">{title}</h1>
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
      {description ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label={`About ${title}`}
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            }
          >
            <Info className="size-4" />
          </TooltipTrigger>
          <TooltipContent className="max-w-sm text-left leading-relaxed">
            {description}
          </TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}
