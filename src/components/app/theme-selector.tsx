"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeValue = (typeof THEMES)[number]["value"];

function applyDocumentTheme(value: ThemeValue) {
  const prefersDark =
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  const useDark = value === "dark" || (value === "system" && prefersDark);

  document.documentElement.dataset.theme = useDark ? "dark" : "light";
  document.documentElement.classList.toggle("dark", useDark);
  document.body.classList.toggle("dark", useDark);
  document.documentElement.style.colorScheme = useDark ? "dark" : "light";
  document.body.style.colorScheme = useDark ? "dark" : "light";
}

function readSavedTheme(): ThemeValue {
  if (typeof window === "undefined") return "system";
  const savedTheme = localStorage.getItem("tbn-theme") ?? localStorage.getItem("theme");
  if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
    return savedTheme;
  }
  return "system";
}

export function ThemeSelector() {
  const [selectedTheme, setSelectedTheme] = useState<ThemeValue>(readSavedTheme);

  // Apply the resolved theme to the document on mount (external side effect).
  useEffect(() => {
    applyDocumentTheme(selectedTheme);
    // Only on mount — subsequent changes are applied in handleThemeChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const syncSystemTheme = () => {
      if (localStorage.getItem("tbn-theme") === "system") {
        applyDocumentTheme("system");
      }
    };

    media?.addEventListener("change", syncSystemTheme);
    return () => media?.removeEventListener("change", syncSystemTheme);
  }, []);

  function handleThemeChange(value: ThemeValue) {
    localStorage.setItem("tbn-theme", value);
    localStorage.setItem("theme", value);
    setSelectedTheme(value);
    applyDocumentTheme(value);
  }

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {THEMES.map((item) => {
        const Icon = item.icon;
        const selected = selectedTheme === item.value;

        return (
          <button
            key={item.value}
            type="button"
            className={`inline-flex h-auto items-center justify-start gap-3 rounded-lg border p-3 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-muted"
            }`}
            onClick={() => handleThemeChange(item.value)}
          >
            <span className="flex size-8 items-center justify-center rounded-lg border bg-background/60">
              <Icon className="size-4" />
            </span>
            <span className="text-left">
              <span className="block text-[13px] font-medium">{item.label}</span>
              <span className="block text-[11.5px] opacity-70">
                {item.value === "system" ? "Follow device" : `${item.label} interface`}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
