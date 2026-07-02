import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  actionsAlign = "end",
  className,
  descriptionClassName,
  contentClassName,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  actionsAlign?: "start" | "center" | "end";
  className?: string;
  descriptionClassName?: string;
  contentClassName?: string;
}) {
  return (
    <div
      className={cn(
        "mb-7 flex flex-wrap justify-between gap-4",
        actionsAlign === "start"
          ? "items-start"
          : actionsAlign === "center"
            ? "items-center"
            : "items-end",
        className
      )}
    >
      <div className={cn("min-w-0 flex-1", contentClassName)}>
        {eyebrow ? <div className="eyebrow mb-2">{eyebrow}</div> : null}
        <h1 className="font-sans text-[22px] font-medium leading-[33px] text-foreground">{title}</h1>
        {description ? (
          <p
            className={cn(
              "mt-1.5 w-[70%] text-[15px] text-muted-foreground",
              descriptionClassName
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div
          className={cn(
            "flex items-center gap-2",
            actionsAlign === "start" && eyebrow ? "mt-6" : ""
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
