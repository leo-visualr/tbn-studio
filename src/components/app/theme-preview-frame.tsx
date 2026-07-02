"use client";

import { useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";

type PreviewMode = "light" | "dark";

const PREVIEW_MODES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

/** Light/dark segmented toggle for the preview area. */
export function ThemePreviewToggle({
  mode,
  onModeChange,
}: {
  mode: PreviewMode;
  onModeChange: (mode: PreviewMode) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border bg-muted/40 p-1">
      {PREVIEW_MODES.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onModeChange(value)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors",
            mode === value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          aria-pressed={mode === value}
        >
          <Icon className="size-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}

export function ThemePreviewFrame({
  children,
  bare = false,
}: {
  /** Render prop receives the current mode and a toggle node to place inline. */
  children: (args: {
    mode: PreviewMode;
    toggle: ReactNode;
  }) => ReactNode;
  /**
   * When true, drops the bordered preview chrome so the children sit directly
   * in the page flow. The light/dark mode toggling still applies.
   */
  bare?: boolean;
}) {
  const [mode, setMode] = useState<PreviewMode>("light");

  return (
    <section
      className={cn(
        "text-foreground transition-colors",
        !bare && "rounded-2xl border bg-background p-3",
        mode === "dark" && "dark"
      )}
      data-theme={mode}
    >
      <div className="space-y-6">
        {children({
          mode,
          toggle: <ThemePreviewToggle mode={mode} onModeChange={setMode} />,
        })}
      </div>
    </section>
  );
}
