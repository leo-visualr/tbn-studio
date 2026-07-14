"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ReactElement } from "react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useComments, type PlacedComment } from "@/components/app/comment-mode-store";
import { getAvatarSrc } from "@/lib/avatars";

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

/** Turn a pathname into a short readable page label. */
function pageLabel(path: string): string {
  if (!path || path === "/") return "Home";
  const segments = path.split("/").filter(Boolean);
  return segments
    .map((s) => s.replace(/-/g, " "))
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" / ");
}

export function CommentsListSheet({ trigger }: { trigger?: ReactElement } = {}) {
  const comments = useComments();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const groups = useMemo(() => {
    const byPath = new Map<string, PlacedComment[]>();
    for (const c of comments) {
      const list = byPath.get(c.path);
      if (list) list.push(c);
      else byPath.set(c.path, [c]);
    }
    return Array.from(byPath.entries()).map(([path, items]) => ({
      path,
      items: [...items].sort((a, b) => b.createdAt - a.createdAt),
    }));
  }, [comments]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {trigger ? (
        <SheetTrigger render={trigger} />
      ) : (
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative text-muted-foreground"
            />
          }
        >
          <MessageSquare />
          {comments.length > 0 ? (
            <span className="absolute right-0.5 top-0.5 min-w-3.5 rounded-full bg-primary px-1 text-center text-[9px] leading-[14px] text-primary-foreground">
              {comments.length}
            </span>
          ) : null}
          <span className="sr-only">Comments</span>
        </SheetTrigger>
      )}

      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Comments</SheetTitle>
          <SheetDescription>
            {comments.length === 0
              ? "No comments yet."
              : `${comments.length} comment${comments.length === 1 ? "" : "s"} across ${groups.length} page${groups.length === 1 ? "" : "s"}.`}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {comments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
              <MessageSquare className="size-5 text-muted-foreground" />
              <p className="max-w-xs text-[12.5px] text-muted-foreground">
                Press{" "}
                <kbd className="rounded border bg-muted px-1 font-mono text-[10px]">
                  C
                </kbd>{" "}
                or use the add-comment button, then click anywhere on a page to
                leave a comment.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {groups.map((group) => (
                <div key={group.path} className="px-4 py-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {pageLabel(group.path)}
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {group.items.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {group.items.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          if (window.location.pathname !== c.path) {
                            router.push(c.path);
                          }
                        }}
                        className="block w-full rounded-lg border bg-card p-3 text-left transition-colors hover:bg-muted/50"
                      >
                        <div className="mb-1.5 flex items-center gap-2">
                          <Avatar size="sm">
                            <AvatarImage src={getAvatarSrc(c.author)} alt={c.author} />
                            <AvatarFallback className="bg-primary text-[10px] text-primary-foreground">
                              {c.initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-[12.5px] font-medium">{c.author}</span>
                          <span className="ml-auto text-[11px] text-muted-foreground">
                            {timeAgo(c.createdAt)}
                          </span>
                        </div>
                        <p className="mb-1 text-[11px] text-muted-foreground">
                          On <span className="text-foreground">{c.target}</span>
                        </p>
                        <p className="line-clamp-3 text-[12.5px] leading-snug text-foreground">
                          {c.body}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
