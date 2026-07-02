"use client";

import { useState } from "react";
import { Copy, FileText, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ChangeLogTimeline,
  type ChangeEntry,
} from "@/components/app/change-log-timeline";
import { cn } from "@/lib/utils";

export type HistoryVersionEntry = {
  version: string;
  title: string;
  summary: string;
  author: string;
  time: string;
  status: string;
  current?: boolean;
};

export function HistoryCard({
  itemName,
  versions,
  setVersions,
  selectedVersion,
  onSelectVersion,
  changeLog,
}: {
  itemName: string;
  versions: HistoryVersionEntry[];
  setVersions: React.Dispatch<React.SetStateAction<HistoryVersionEntry[]>>;
  selectedVersion: string;
  onSelectVersion: (version: string) => void;
  changeLog: ChangeEntry[];
}) {
  const [editingVersion, setEditingVersion] = useState<string | null>(null);
  const [draftSummary, setDraftSummary] = useState("");

  const nextVersionLabel = (current: HistoryVersionEntry[]) => {
    const highest = current.reduce((max, v) => {
      const n = Number(v.version.replace(/^v/i, ""));
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);
    return `v${highest + 1}`;
  };

  const duplicate = (version: string) => {
    setVersions((current) => {
      const index = current.findIndex((v) => v.version === version);
      if (index === -1) return current;
      const source = current[index];
      const copy: HistoryVersionEntry = {
        ...source,
        version: nextVersionLabel(current),
        current: false,
        time: "Just now",
        summary: `Copy of ${source.version}. ${source.summary}`,
      };
      const next = [...current];
      next.splice(index, 0, copy);
      return next;
    });
  };

  const remove = (version: string) => {
    if (versions.length <= 1) return;
    const next = versions.filter((v) => v.version !== version);
    setVersions(next);
    if (version === selectedVersion && next[0]) {
      onSelectVersion(next[0].version);
    }
  };

  const startEdit = (v: HistoryVersionEntry) => {
    setEditingVersion(v.version);
    setDraftSummary(v.summary);
  };

  const saveEdit = () => {
    setVersions((current) =>
      current.map((v) =>
        v.version === editingVersion ? { ...v, summary: draftSummary.trim() || v.summary } : v
      )
    );
    setEditingVersion(null);
  };

  return (
    <Card className="gap-4 p-5">
      <div className="eyebrow">History</div>
      <Tabs defaultValue="versions" className="gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b">
          <TabsList variant="line" className="justify-start">
            <TabsTrigger value="versions">
              Versions
              <Badge variant="secondary" className="ml-1.5 px-1.5 py-0 text-[10px]">
                {versions.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="changelog">
              Change log
              <Badge variant="secondary" className="ml-1.5 px-1.5 py-0 text-[10px]">
                {changeLog.length}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="changelog">
          <ChangeLogTimeline entries={changeLog} />
        </TabsContent>

        <TabsContent value="versions">
          <ul className="space-y-2">
            {versions.map((v) => {
              const active = v.version === selectedVersion;
              const isEditing = editingVersion === v.version;
              return (
                <li
                  key={v.version}
                  className={cn(
                    "group flex items-start gap-3 rounded-lg border p-3 transition-colors",
                    active
                      ? "border-foreground/30 bg-muted/50"
                      : "hover:border-foreground/20 hover:bg-muted/30"
                  )}
                >
                  <div
                    role={isEditing ? undefined : "button"}
                    tabIndex={isEditing ? undefined : 0}
                    onClick={isEditing ? undefined : () => onSelectVersion(v.version)}
                    onKeyDown={
                      isEditing
                        ? undefined
                        : (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onSelectVersion(v.version);
                            }
                          }
                    }
                    className={cn(
                      "flex min-w-0 flex-1 items-start gap-3 text-left",
                      !isEditing && "cursor-pointer"
                    )}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-medium">{itemName}</span>
                        <Badge variant="outline" className="px-1.5 py-0 text-[10.5px]">
                          {v.version}
                        </Badge>
                        <span className="text-[11.5px] text-muted-foreground">{v.time}</span>
                        <Badge
                          variant={v.status === "Approved" ? "default" : "secondary"}
                          className="px-1.5 py-0 text-[10.5px]"
                        >
                          {v.status}
                        </Badge>
                        {active ? (
                          <Badge variant="outline" className="ml-auto px-1.5 py-0 text-[10.5px]">
                            Viewing
                          </Badge>
                        ) : null}
                      </div>
                      {isEditing ? (
                        <div className="mt-1.5 space-y-2">
                          <Textarea
                            rows={2}
                            value={draftSummary}
                            onChange={(e) => setDraftSummary(e.target.value)}
                            className="text-[12.5px] leading-snug"
                          />
                          <div className="flex gap-2">
                            <Button type="button" size="sm" onClick={saveEdit}>
                              Save
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingVersion(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">
                          {v.summary}
                        </p>
                      )}
                      <div className="mt-1 text-[11.5px] text-muted-foreground">{v.author}</div>
                    </div>
                  </div>

                  {isEditing ? null : (
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Edit description"
                        aria-label={`Edit ${v.version}`}
                        onClick={() => startEdit(v)}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Duplicate version"
                        aria-label={`Duplicate ${v.version}`}
                        onClick={() => duplicate(v.version)}
                      >
                        <Copy className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Delete version"
                        aria-label={`Delete ${v.version}`}
                        disabled={versions.length <= 1}
                        onClick={() => remove(v.version)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
