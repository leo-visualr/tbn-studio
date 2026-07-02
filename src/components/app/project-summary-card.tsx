import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getProjectSummary } from "@/lib/data";

export function ProjectSummaryCard({
  projectId,
  className,
}: {
  projectId: string;
  className?: string;
}) {
  const projectSummary = getProjectSummary(projectId);

  return (
    <Card className={cn("gap-5 p-5", className)}>
      <div>
        <div className="eyebrow mb-1">Project summary so far</div>
        <h2 className="font-serif text-[20px] leading-tight">
          {projectSummary.headline}
        </h2>
      </div>

      <p className="text-[13.5px] leading-relaxed text-muted-foreground">
        {projectSummary.narrative}
      </p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {projectSummary.highlights.map((item) => (
          <div key={item.label} className="rounded-lg border p-4">
            <div className="eyebrow mb-2">{item.label}</div>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
