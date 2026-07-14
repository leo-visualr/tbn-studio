"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import { cn } from "@/lib/utils";
import { removeComment, useComments } from "@/components/app/comment-mode-store";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

export function CommentPins({ interactive }: { interactive: boolean }) {
  const allComments = useComments();
  const pathname = usePathname();
  const [openId, setOpenId] = useState<string | null>(null);

  // Only show pins that were placed on the current page.
  const comments = allComments.filter((c) => c.path === pathname);

  if (comments.length === 0) return null;

  return (
    <div
      className="absolute top-0 left-0 z-[90] h-0 w-0"
      aria-hidden={!interactive}
    >
      {comments.map((c) => {
        const open = openId === c.id;
        return (
          <div
            key={c.id}
            className={cn(
              "group/pin absolute",
              interactive ? "pointer-events-auto" : "pointer-events-none"
            )}
            style={{ left: c.x, top: c.y }}
            onMouseEnter={() => setOpenId(c.id)}
            onMouseLeave={() =>
              setOpenId((prev) => (prev === c.id ? null : prev))
            }
          >
            {/* Pin marker */}
            <button
              type="button"
              onClick={() => setOpenId((prev) => (prev === c.id ? null : c.id))}
              className={cn(
                "flex size-7 -translate-x-1 -translate-y-1 items-center justify-center rounded-full rounded-tl-none bg-primary text-primary-foreground shadow-md ring-2 ring-background transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50",
                open && "scale-110"
              )}
              aria-label={`Comment by ${c.author}`}
            >
              <MessageSquare className="size-3.5" />
            </button>

            {/* Expanded card on hover / click */}
            {open ? (
              <div className="animate-fade-up absolute left-4 top-0 w-64 rounded-xl bg-popover p-3 text-sm text-popover-foreground shadow-xl ring-1 ring-foreground/10">
                <div className="mb-2 flex items-start gap-2">
                  <Avatar size="sm">
                    <AvatarImage src={getAvatarSrc(c.author)} alt={c.author} />
                    <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">
                      {c.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium text-foreground">
                      {c.author}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {timeAgo(c.createdAt)}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="-mr-1 -mt-1 shrink-0 text-muted-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeComment(c.id);
                      setOpenId(null);
                    }}
                  >
                    <X />
                    <span className="sr-only">Delete comment</span>
                  </Button>
                </div>
                <p className="mb-1.5 text-[11px] text-muted-foreground">
                  On{" "}
                  <span className="font-medium text-foreground">{c.target}</span>
                </p>
                <p className="whitespace-pre-wrap text-[13px] leading-snug text-foreground">
                  {c.body}
                </p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
