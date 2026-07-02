import { Check, CircleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  isActivityInProject,
  type TbnosActivityModel,
  type ProjectActivityModelOverride,
  type UxUiActivity,
  type UxUiPhase,
} from "@/lib/data";

function MarkdownBlock({ value }: { value: string }) {
  return (
    <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-lg border bg-muted/30 p-4 font-sans text-[12.5px] leading-relaxed text-muted-foreground">
      {value}
    </pre>
  );
}

export function ActivitySkillsAgents({
  projectId,
  phase,
  activity,
  model,
  override,
}: {
  projectId: string;
  phase: UxUiPhase;
  activity: UxUiActivity;
  model: TbnosActivityModel;
  override?: ProjectActivityModelOverride;
}) {
  const prerequisiteActivities = model.prerequisites
    .map((slug) => phase.activities.find((item) => item.slug === slug))
    .filter((item): item is UxUiActivity => Boolean(item));
  const unmetPrerequisites = prerequisiteActivities.filter(
    (item) => item.workflowStatus !== "done"
  );
  const activityInProject = isActivityInProject(projectId, phase.slug, activity.slug);
  const canRunAgent = activityInProject && unmetPrerequisites.length === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Card className="gap-3 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="eyebrow mb-1">Inherited from TBN Studio Models</div>
              <h2 className="font-serif text-[20px] leading-tight">Skills and agents</h2>
            </div>
            {override ? <Badge variant="secondary">Project customisation applied</Badge> : null}
          </div>
          <p className="max-w-prose text-[13px] leading-relaxed text-muted-foreground">
            This activity inherits its skill, agent and artifact contract from the shared
            TBN Studio Models repository. Project-level customisations can override the inherited
            instructions without changing the main model.
          </p>
        </Card>

        <Card className="gap-3 p-5">
          <div className="eyebrow">Skill MD</div>
          <MarkdownBlock value={model.skillMd} />
        </Card>

        <Card className="gap-3 p-5">
          <div className="eyebrow">Agent MD</div>
          <MarkdownBlock value={model.agentMd} />
        </Card>
      </div>

      <aside className="space-y-4">
        <Card className="gap-3 p-4">
          <div className="eyebrow">Prerequisites</div>
          {prerequisiteActivities.length === 0 ? (
            <p className="text-[12.5px] text-muted-foreground">
              No prerequisites are required before this agent can run.
            </p>
          ) : (
            <div className="space-y-2">
              {prerequisiteActivities.map((item) => (
                <div key={item.slug} className="flex items-start gap-2 text-[12.5px]">
                  {item.workflowStatus === "done" ? (
                    <Check className="mt-0.5 size-3.5 shrink-0" />
                  ) : (
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  )}
                  <span className={item.workflowStatus === "done" ? "" : "text-muted-foreground"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="gap-3 p-4">
          <div className="eyebrow">Artifacts to generate</div>
          <div className="space-y-1.5">
            {model.artifacts.map((artifact) => (
              <Badge key={artifact} variant="outline" className="mr-1.5">
                {artifact}
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="gap-3 p-4">
          <div className="eyebrow">Ask agent to run</div>
          <Textarea
            rows={4}
            defaultValue={`Generate the ${activity.label} artifacts using inherited TBN Studio Models instructions and this project's overrides.`}
          />
          <Button disabled={!canRunAgent}>
            Generate activity artifacts
          </Button>
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            {canRunAgent
              ? "Ready to run. All prerequisites are satisfied."
              : activityInProject
                ? "Agent run is blocked until prerequisites are complete."
                : "Agent run is not available because this activity is not in this project's workflow."}
          </p>
        </Card>

        {override ? (
          <Card className="gap-2 p-4">
            <div className="eyebrow">Project customisation</div>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              {override.notes}
            </p>
          </Card>
        ) : null}
      </aside>
    </div>
  );
}
