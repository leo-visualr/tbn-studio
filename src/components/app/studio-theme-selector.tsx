"use client";

import { useEffect, useState } from "react";
import { Lock, Monitor, Moon, Sun } from "lucide-react";

import { Card } from "@/components/ui/card";

type ThemeMode = "light" | "dark" | "system";

// The studio theme is locked for this project. Only the light/dark mode can be
// changed; the palette and typography are fixed so the look can never be
// accidentally switched to another theme.
const LOCKED_STUDIO_THEME = "legora";
const THEME_MODE_KEY = "tbn-theme";
const LEGACY_THEME_MODE_KEY = "theme";

const MODE_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

function readThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  const saved =
    window.localStorage.getItem(THEME_MODE_KEY) ??
    window.localStorage.getItem(LEGACY_THEME_MODE_KEY);
  return isThemeMode(saved) ? saved : "system";
}

function resolveThemeMode(mode: ThemeMode) {
  const prefersDark =
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  return mode === "dark" || (mode === "system" && prefersDark) ? "dark" : "light";
}

function applyTheme(mode: ThemeMode) {
  const resolvedMode = resolveThemeMode(mode);

  document.documentElement.dataset.theme = resolvedMode;
  document.documentElement.dataset.studioTheme = LOCKED_STUDIO_THEME;
  document.documentElement.classList.toggle("dark", resolvedMode === "dark");
  document.body?.classList.toggle("dark", resolvedMode === "dark");
  document.documentElement.style.colorScheme = resolvedMode;
  if (document.body) {
    document.body.style.colorScheme = resolvedMode;
  }
}

export function StudioThemeSelector() {
  const [mode, setMode] = useState<ThemeMode>(readThemeMode);

  useEffect(() => {
    applyTheme(mode);
  }, [mode]);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const syncSystemMode = () => {
      if (readThemeMode() === "system") {
        applyTheme("system");
      }
    };

    media?.addEventListener("change", syncSystemMode);
    return () => media?.removeEventListener("change", syncSystemMode);
  }, []);

  function handleModeChange(nextMode: ThemeMode) {
    window.localStorage.setItem(THEME_MODE_KEY, nextMode);
    window.localStorage.setItem(LEGACY_THEME_MODE_KEY, nextMode);
    setMode(nextMode);
  }

  return (
    <Card className="gap-5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow mb-1">Studio theme</div>
          <h2 className="title-serif text-[22px] leading-tight">Appearance</h2>
          <p className="mt-1 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">
            This project uses a fixed studio theme. You can switch between light and
            dark mode, but the palette and typography are locked for consistency.
          </p>
        </div>
        <div className="inline-flex rounded-lg border bg-muted/40 p-1">
          {MODE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = mode === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleModeChange(option.value)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  selected
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-pressed={selected}
              >
                <Icon className="size-3.5" />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border bg-muted/25 p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background">
          <Lock className="size-4 text-muted-foreground" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-medium">Theme locked</div>
          <p className="text-[12px] text-muted-foreground">
            The project palette and fonts are fixed and cannot be changed here.
          </p>
        </div>
      </div>
    </Card>
  );
}
