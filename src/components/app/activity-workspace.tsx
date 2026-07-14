"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  Pencil,
  Copy,
  Check,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChangeLogTimeline,
  CHANGE_LOG,
} from "@/components/app/change-log-timeline";
import {
  onGenerateVersion,
  setContextSheetsVersion,
  useContextSheetsVersion,
} from "@/components/app/context-sheets-version-store";
import { useDemoSession } from "@/lib/demo-session-client";
import type {
  ActivityDocumentVersion,
  TbnosActivityModel,
} from "@/lib/data";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type ExampleFile = { id: string; name: string; size: number; type: string };

// A markdown-instruction editor framed as a config file: a monospace filename
// header strip with a live word/char readout and copy action, then the editor
// surface below. Reads as "prompt source", not a generic textarea.
function PromptEditor({
  id,
  fileName,
  hint,
  value,
  onChange,
  readOnly,
  expanded,
  onToggleExpand,
}: {
  id: string;
  fileName: string;
  hint: string;
  value: string;
  onChange: (next: string) => void;
  readOnly: boolean;
  expanded?: boolean;
  onToggleExpand?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [savedValue, setSavedValue] = useState(value);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const lines = value ? value.split("\n").length : 0;
  const dirty = value !== savedValue;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${fileName} copied`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  const save = () => {
    setSavedValue(value);
    toast.success(`${fileName} saved`);
  };

  return (
    <div className="space-y-2">
    <div className="overflow-hidden rounded-xl ring-[0.5px] ring-[#E4E4E7]">
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <span className="font-mono text-[11.5px] font-medium text-foreground">
          {fileName}
        </span>
        <span className="truncate text-[11px] text-muted-foreground">{hint}</span>
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {copied ? (
              <Check className="size-3 text-[#008052]" />
            ) : (
              <Copy className="size-3" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
          {onToggleExpand ? (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-pressed={expanded}
              title={expanded ? "Collapse panel" : "Expand panel"}
              aria-label={expanded ? "Collapse panel" : "Expand panel"}
              className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {expanded ? (
                <Minimize2 className="size-3" />
              ) : (
                <Maximize2 className="size-3" />
              )}
            </button>
          ) : null}
        </div>
      </div>
      <Label htmlFor={id} className="sr-only">
        {fileName}
      </Label>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        readOnly={readOnly}
        spellCheck={false}
        className="min-h-[440px] w-full resize-y rounded-none border-0 bg-card p-4 font-mono text-[12px] leading-relaxed shadow-none ring-0 focus-visible:ring-0"
      />
      <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
        <span>{readOnly ? "Read only" : "Editing"}</span>
        <span className="tabular-nums">
          {lines} {lines === 1 ? "line" : "lines"} · {words}{" "}
          {words === 1 ? "word" : "words"} · {value.length} chars
        </span>
      </div>
    </div>
    {!readOnly ? (
      <div className="flex items-center justify-end gap-3">
        {dirty ? (
          <span className="text-[11.5px] text-muted-foreground">
            Unsaved changes
          </span>
        ) : null}
        <Button type="button" size="sm" onClick={save} disabled={!dirty}>
          Save {fileName}
        </Button>
      </div>
    ) : null}
    </div>
  );
}

export function ModelTabs({
  model,
  expanded,
  onToggleExpand,
}: {
  model: TbnosActivityModel;
  /** Whether the host drawer is widened. Enables the expand toggle. */
  expanded?: boolean;
  onToggleExpand?: () => void;
}) {
  const session = useDemoSession();
  const [skillMd, setSkillMd] = useState(model.skillMd);
  const [agentMd, setAgentMd] = useState(model.agentMd);
  const [exampleFiles, setExampleFiles] = useState<ExampleFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = (fileList: FileList | null) => {
    if (!session.canEdit) return;
    if (!fileList || fileList.length === 0) return;
    const newFiles: ExampleFile[] = Array.from(fileList).map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      size: file.size,
      type: file.type || "file",
    }));
    setExampleFiles((current) => [...current, ...newFiles]);
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const removeFile = (id: string) =>
    setExampleFiles((current) => current.filter((file) => file.id !== id));

  return (
    <Tabs defaultValue="skill-md" className="gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b">
        <TabsList variant="line" className="justify-start">
          <TabsTrigger value="skill-md">Skill MD</TabsTrigger>
          <TabsTrigger value="agent-md">Agent MD</TabsTrigger>
          <TabsTrigger value="examples">
            Examples
            {exampleFiles.length > 0 ? (
              <Badge
                variant="secondary"
                className="ml-1.5 px-1.5 py-0 text-[10px]"
              >
                {exampleFiles.length}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="skill-md">
        <PromptEditor
          id="skill-md"
          fileName="SKILL.md"
          hint="What this skill does and how it behaves"
          value={skillMd}
          onChange={setSkillMd}
          readOnly={!session.canEdit}
          expanded={expanded}
          onToggleExpand={onToggleExpand}
        />
      </TabsContent>

      <TabsContent value="agent-md">
        <PromptEditor
          id="agent-md"
          fileName="AGENT.md"
          hint="How the agent runs the skill"
          value={agentMd}
          onChange={setAgentMd}
          readOnly={!session.canEdit}
          expanded={expanded}
          onToggleExpand={onToggleExpand}
        />
      </TabsContent>

      <TabsContent value="examples">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileInput}
        />

        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            if (session.canEdit) fileInputRef.current?.click();
          }}
          onKeyDown={(event) => {
            if (!session.canEdit) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/15 px-6 py-10 text-center transition-colors",
            session.canEdit
              ? "cursor-pointer hover:border-primary/50 hover:bg-muted/25"
              : "cursor-default",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="size-5" />
          </span>
          <span className="text-[13px] font-medium">
            Upload example output files
          </span>
          <span className="max-w-[420px] text-[12px] text-muted-foreground">
            Drag and drop files here, or click to browse. Add real examples of
            what this model should produce so reviewers know what good output
            looks like.
          </span>
          {session.canEdit ? (
            <Button type="button" variant="outline" size="sm" className="mt-1">
              <Plus />
              Add files
            </Button>
          ) : null}
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <Label className="text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
              Example files
            </Label>
            <span className="text-[11.5px] text-muted-foreground">
              {exampleFiles.length}{" "}
              {exampleFiles.length === 1 ? "file" : "files"}
            </span>
          </div>

          {exampleFiles.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-[12.5px] text-muted-foreground">
              No example files yet. Uploaded examples will appear here.
            </div>
          ) : (
            <ul className="divide-y overflow-hidden rounded-xl border">
              {exampleFiles.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center gap-3 bg-card px-4 py-3 transition-colors hover:bg-muted/20"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/40 text-muted-foreground">
                    <FileText className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">
                      {file.name}
                    </span>
                    <span className="block text-[11.5px] text-muted-foreground">
                      {formatFileSize(file.size)}
                      {file.type && file.type !== "file"
                        ? ` · ${file.type}`
                        : ""}
                    </span>
                  </span>
                  {session.canEdit ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => removeFile(file.id)}
                      aria-label={`Remove ${file.name}`}
                    >
                      <Trash2 />
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}

type VersionEntry = {
  version: string;
  label: string;
  title: string;
  summary: string;
  author: string;
  time: string;
  status: string;
};

// Approval is carried by the version data itself: done versions hold the
// sign-offs already granted, the active draft is still collecting them.
function statusLabelForVersion(version: ActivityDocumentVersion): string {
  return version.status === "active" ? "Waiting approval" : "Approved";
}

// Status hue per version state, shown as a small leading dot rather than a
// filled badge so a dense version list stays calm.
const VERSION_STATUS_DOT: Record<string, string> = {
  Approved: "#008052",
  "Waiting approval": "#E0B341",
};

export function HistoryCard({
  versions,
}: {
  versions: ActivityDocumentVersion[];
}) {
  const session = useDemoSession();
  const [entries, setEntries] = useState<VersionEntry[]>(() =>
    versions.map((v) => ({
      version: v.version,
      label: v.label,
      title: v.title,
      summary: v.summary,
      author: v.author,
      time: v.updated,
      status: statusLabelForVersion(v),
    })),
  );
  const sharedVersion = useContextSheetsVersion();
  const selected = entries.some((entry) => entry.version === sharedVersion)
    ? sharedVersion
    : (entries[0]?.version ?? "");
  const setSelected = (version: string) => setContextSheetsVersion(version);
  const [editingVersion, setEditingVersion] = useState<string | null>(null);
  const [draftSummary, setDraftSummary] = useState("");

  const nextVersionLabel = (current: VersionEntry[]) => {
    const highest = current.reduce((max, v) => {
      const n = Number(v.version.replace(/^v/i, ""));
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);
    return `v${highest + 1}`;
  };

  useEffect(() => {
    return onGenerateVersion(() => {
      setEntries((current) => {
        const label = nextVersionLabel(current);
        const generated: VersionEntry = {
          version: label,
          label: "Generated update",
          title: current[0]?.title ?? "Generated version",
          summary:
            "Generated from prerequisite answers — refreshed activity output.",
          author: "TBN Studio",
          time: "Just now",
          status: "Waiting approval",
        };
        return [generated, ...current];
      });
    });
  }, []);

  const duplicate = (version: string) => {
    setEntries((current) => {
      const index = current.findIndex((v) => v.version === version);
      if (index === -1) return current;
      const source = current[index];
      const copy: VersionEntry = {
        ...source,
        version: nextVersionLabel(current),
        label: `Copy of ${source.version}`,
        time: "Just now",
        summary: `Copy of ${source.version}. ${source.summary}`,
      };
      const next = [...current];
      next.splice(index, 0, copy);
      return next;
    });
  };

  const remove = (version: string) =>
    setEntries((current) =>
      current.length <= 1
        ? current
        : current.filter((v) => v.version !== version),
    );

  const startEdit = (v: VersionEntry) => {
    setEditingVersion(v.version);
    setDraftSummary(v.summary);
  };

  const saveEdit = () => {
    setEntries((current) =>
      current.map((v) =>
        v.version === editingVersion
          ? { ...v, summary: draftSummary.trim() || v.summary }
          : v,
      ),
    );
    setEditingVersion(null);
  };

  return (
    <Tabs defaultValue="versions" className="gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b">
        <TabsList variant="line" className="justify-start">
          <TabsTrigger value="versions">
            Versions
            <Badge
              variant="secondary"
              className="ml-1.5 px-1.5 py-0 text-[10px]"
            >
              {entries.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="changelog">
            Change log
            <Badge
              variant="secondary"
              className="ml-1.5 px-1.5 py-0 text-[10px]"
            >
              {CHANGE_LOG.length}
            </Badge>
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="versions">
        <ul className="space-y-1.5">
          {entries.map((v, entryIndex) => {
            const active = v.version === selected;
            const isEditing = editingVersion === v.version;
            return (
              <li
                key={`${entryIndex}-${v.version}`}
                className={cn(
                  "group rounded-lg p-3 ring-[0.5px] transition-colors",
                  active
                    ? "bg-card ring-border"
                    : "ring-border hover:bg-muted/30",
                )}
              >
                <div className="flex items-baseline gap-2">
                  <button
                    type="button"
                    onClick={
                      isEditing ? undefined : () => setSelected(v.version)
                    }
                    disabled={isEditing}
                    className={cn(
                      "min-w-0 flex-1 text-left",
                      !isEditing && "cursor-pointer",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className="shrink-0 font-mono text-[11px] font-medium tracking-tight text-muted-foreground">
                        {v.version}
                      </span>
                      <span className="truncate text-[13px] font-medium text-foreground">
                        {v.label}
                      </span>
                    </span>
                  </button>
                  <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          VERSION_STATUS_DOT[v.status] ?? "#C9C9CC",
                      }}
                    />
                    {active ? "Viewing" : v.status}
                  </span>
                </div>

                {isEditing ? (
                  <div className="mt-2 space-y-2">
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
                  <>
                    <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">
                      {v.summary}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-muted-foreground">
                        {v.author} · {v.time}
                      </span>
                      {session.canEdit ? (
                        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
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
                            disabled={entries.length <= 1}
                            onClick={() => remove(v.version)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </TabsContent>

      <TabsContent value="changelog">
        <ChangeLogTimeline />
      </TabsContent>
    </Tabs>
  );
}

export function ActivityWorkspace({
  artifacts,
  versions,
  preview,
}: {
  artifacts: string[];
  versions: ActivityDocumentVersion[];
  /** Optional custom preview that replaces the default artifact card grid. */
  preview?: ReactNode;
}) {
  const latest = versions[0];

  if (preview) return <>{preview}</>;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {artifacts.map((artifact, artifactIndex) => (
        <Card key={`${artifactIndex}-${artifact}`} className="gap-3 p-2">
          <div className="space-y-1.5 rounded-lg bg-muted/50 p-4">
            <h3 className="truncate font-serif text-[15px] leading-tight">
              {artifact}
            </h3>
            <p className="line-clamp-1 text-[12.5px] leading-snug text-muted-foreground">
              {latest
                ? `From ${latest.version} · ${latest.updated}`
                : "Not generated yet"}
            </p>
          </div>
          <ul className="mb-2 min-h-[64px] space-y-1 px-6 py-0">
            <li className="flex gap-1.5 text-[12px] leading-snug text-foreground/80">
              <span className="mt-[3px] size-1 shrink-0 rounded-full bg-muted-foreground/50" />
              <span>
                {latest?.summary ?? "Awaiting generation from the workflow."}
              </span>
            </li>
          </ul>
        </Card>
      ))}
    </div>
  );
}
