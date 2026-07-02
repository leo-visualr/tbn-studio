"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

function EditableMarkdownFile({
  label,
  initialValue,
}: {
  label: string;
  initialValue: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initialValue);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="eyebrow">{label}</div>
        {editing ? (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDraft(initialValue);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditing(false);
                toast.success(`${label} changes saved for this generation run.`);
              }}
            >
              Save
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            Edit
          </Button>
        )}
      </div>

      {editing ? (
        <Textarea
          rows={14}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="font-mono text-[12px] leading-relaxed"
        />
      ) : (
        <pre className="max-h-[320px] overflow-auto whitespace-pre-wrap rounded-lg border bg-muted/30 p-4 font-sans text-[12.5px] leading-relaxed text-muted-foreground">
          {draft}
        </pre>
      )}
    </div>
  );
}

export function GenerationModelFiles({
  skillMd,
  agentMd,
  hasOverride,
}: {
  skillMd: string;
  agentMd: string;
  hasOverride: boolean;
}) {
  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="eyebrow mb-1">Files used by this run</div>
          <h2 className="font-serif text-[20px] leading-tight">Skill and agent instructions</h2>
        </div>
        {hasOverride ? <Badge variant="secondary">Project customisation applied</Badge> : null}
      </div>
      <p className="max-w-prose text-[12.5px] leading-relaxed text-muted-foreground">
        Edit these files for this generation run before launching the agent. Changes are local to
        the prototype flow.
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        <EditableMarkdownFile label="Skill MD" initialValue={skillMd} />
        <EditableMarkdownFile label="Agent MD" initialValue={agentMd} />
      </div>
    </Card>
  );
}
