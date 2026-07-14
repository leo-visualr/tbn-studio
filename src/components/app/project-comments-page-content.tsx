"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Search } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getAvatarSrc } from "@/lib/avatars";
import { useDemoSession } from "@/lib/demo-session-client";

export interface ProjectCommentItem {
  id: string;
  phase: string;
  phaseTitle: string;
  activityLabel: string;
  activityHref: string;
  documentTitle: string;
  documentVersion: string;
  workflow: string;
  author: string;
  initials: string;
  role: string;
  createdAt: string;
  body: string;
  resolved: boolean;
}

interface ActivityGroup {
  key: string;
  phase: string;
  phaseTitle: string;
  activityLabel: string;
  activityHref: string;
  comments: ProjectCommentItem[];
}

function groupByActivity(comments: ProjectCommentItem[]): ActivityGroup[] {
  const groups = new Map<string, ActivityGroup>();

  comments.forEach((comment) => {
    const key = `${comment.phase}-${comment.activityLabel}`;
    const group = groups.get(key);

    if (group) {
      group.comments.push(comment);
      return;
    }

    groups.set(key, {
      key,
      phase: comment.phase,
      phaseTitle: comment.phaseTitle,
      activityLabel: comment.activityLabel,
      activityHref: comment.activityHref,
      comments: [comment],
    });
  });

  return Array.from(groups.values());
}

function groupByVersion(comments: ProjectCommentItem[]): Record<string, ProjectCommentItem[]> {
  return comments.reduce<Record<string, ProjectCommentItem[]>>((groups, comment) => {
    groups[comment.documentVersion] = groups[comment.documentVersion] ?? [];
    groups[comment.documentVersion].push(comment);
    return groups;
  }, {});
}

export function ProjectCommentsPageContent({
  comments,
}: {
  comments: ProjectCommentItem[];
}) {
  const session = useDemoSession();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "open" | "resolved">("all");
  const [phase, setPhase] = useState("All");
  const phases = ["All", ...Array.from(new Set(comments.map((comment) => comment.phase)))];
  const filteredComments = comments.filter((comment) => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery =
      normalizedQuery.length === 0 ||
      `${comment.activityLabel} ${comment.documentTitle} ${comment.documentVersion} ${comment.author} ${comment.body}`
        .toLowerCase()
        .includes(normalizedQuery);
    const matchesStatus =
      status === "all" ||
      (status === "open" && !comment.resolved) ||
      (status === "resolved" && comment.resolved);
    const matchesPhase = phase === "All" || comment.phase === phase;

    return matchesQuery && matchesStatus && matchesPhase;
  });
  const grouped = groupByActivity(filteredComments);
  const openCount = comments.filter((comment) => !comment.resolved).length;
  const resolvedCount = comments.length - openCount;

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-4">
        <Card className="gap-4 p-4">
          <div>
            <div className="eyebrow mb-1">Filters</div>
            <h2 className="font-serif text-[19px] leading-tight">Review queue</h2>
          </div>

          <div className="space-y-2">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search comments..."
                className="pl-8 text-[12.5px]"
              />
            </label>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "All" },
                { id: "open", label: "Open" },
                { id: "resolved", label: "Resolved" },
              ].map((item) => (
                <Button
                  key={item.id}
                  variant={status === item.id ? "default" : "outline"}
                  size="sm"
                  className="h-7 px-2 text-[11.5px]"
                  onClick={() => setStatus(item.id as typeof status)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="eyebrow">Phase</div>
            <div className="flex flex-wrap gap-1.5">
              {phases.map((item) => (
                <Button
                  key={item}
                  variant={phase === item ? "default" : "outline"}
                  size="sm"
                  className="h-7 px-2 text-[11.5px]"
                  onClick={() => setPhase(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="gap-3 p-4">
          <div className="eyebrow">Summary</div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border p-2">
              <div className="font-serif text-[20px]">{comments.length}</div>
              <div className="text-[11px] text-muted-foreground">Total</div>
            </div>
            <div className="rounded-lg border p-2">
              <div className="font-serif text-[20px]">{openCount}</div>
              <div className="text-[11px] text-muted-foreground">Open</div>
            </div>
            <div className="rounded-lg border p-2">
              <div className="font-serif text-[20px]">{resolvedCount}</div>
              <div className="text-[11px] text-muted-foreground">Done</div>
            </div>
          </div>
        </Card>
      </aside>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="eyebrow">Comments by activity</h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Showing {filteredComments.length} of {comments.length} comments.
            </p>
          </div>
          {session.canEdit ? (
            <Button variant="outline" size="sm">
              Export thread
            </Button>
          ) : (
            <Badge variant="outline">View only</Badge>
          )}
        </div>

        {grouped.map((group) => (
          <Card key={group.key} className="gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="eyebrow mb-1">{group.phaseTitle}</div>
                <Link href={group.activityHref} className="font-serif text-[20px] underline-offset-4 hover:underline">
                  {group.activityLabel}
                </Link>
              </div>
              <Badge variant="secondary">
                {group.comments.length} comment{group.comments.length === 1 ? "" : "s"}
              </Badge>
            </div>

            <div className="space-y-3">
              {Object.entries(groupByVersion(group.comments)).map(([version, versionComments]) => (
                <div key={version} className="rounded-lg border bg-muted/25 p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[12.5px] font-medium">
                        {versionComments[0].documentTitle} · {version}
                      </div>
                      <div className="text-[11.5px] text-muted-foreground">
                        Workflow: {versionComments[0].workflow}
                      </div>
                    </div>
                    <Badge variant="outline">
                      {versionComments.length} note{versionComments.length === 1 ? "" : "s"}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    {versionComments.map((comment) => (
                      <div key={comment.id} className="rounded-lg border bg-card p-3">
                        <div className="mb-2 flex items-start gap-2">
                          <Avatar className="size-7 shrink-0">
                            <AvatarImage src={getAvatarSrc(comment.author)} alt={comment.author} />
                            <AvatarFallback className="text-[11px]">
                              {comment.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                              <span className="font-medium">{comment.author}</span>
                              <Badge variant={comment.resolved ? "secondary" : "outline"}>
                                {comment.resolved ? "Resolved" : "Open"}
                              </Badge>
                            </div>
                            <div className="text-[11.5px] text-muted-foreground">
                              {comment.role} · {comment.createdAt}
                            </div>
                          </div>
                        </div>
                        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                          {comment.body}
                        </p>
                        {session.canComment ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toast.info(`Replying to ${comment.author}.`)}
                            >
                              Reply
                            </Button>
                            {session.canEdit && !comment.resolved ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toast.success("Comment marked as resolved.")}
                              >
                                Resolve
                              </Button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}

        {grouped.length === 0 ? (
          <Card className="items-center gap-3 p-8 text-center">
            <MessageSquare className="size-5 text-muted-foreground" />
            <div className="font-medium">No comments match these filters</div>
            <p className="max-w-sm text-[12.5px] text-muted-foreground">
              Clear the search or switch status and phase filters to see more review notes.
            </p>
          </Card>
        ) : null}

        {session.canComment ? (
          <Card className="gap-3 p-5">
            <div>
              <div className="eyebrow mb-1">New global note</div>
              <h2 className="font-serif text-[20px] leading-tight">Add a project-level comment</h2>
            </div>
            <Textarea rows={3} placeholder="Leave a note for the project team..." />
            <Button className="self-start" onClick={() => toast.success("Project comment added.")}>
              Add comment
            </Button>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
