"use client";

import { useState } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SectionId = "pipeline" | "groups" | "inventory" | "rules";

const TAILWIND_TOKEN_LAYERS = [
  {
    label: "1. Semantic source",
    description:
      "Define project meaning in CSS variables, with light and dark values kept together.",
    code: ":root {\n  --background: oklch(1 0 0);\n  --foreground: oklch(0.145 0 0);\n  --primary: oklch(0.205 0 0);\n}\n\n.dark {\n  --background: oklch(0.145 0 0);\n  --foreground: oklch(0.985 0 0);\n}",
  },
  {
    label: "2. Tailwind theme",
    description:
      "Expose semantic variables through Tailwind v4 `@theme inline` so utilities are generated.",
    code: "@theme inline {\n  --color-background: var(--background);\n  --color-foreground: var(--foreground);\n  --color-primary: var(--primary);\n  --radius-xl: calc(var(--radius) * 1.4);\n}",
  },
  {
    label: "3. Component usage",
    description: "Use generated utilities in components. Avoid raw colour values in JSX.",
    code: '<Card className="border-border bg-card text-card-foreground">\n  <h2 className="text-foreground">Design tokens</h2>\n  <p className="text-muted-foreground">Tailwind-native usage.</p>\n</Card>',
  },
] as const;

const TAILWIND_TOKEN_GROUPS = [
  {
    label: "Colour",
    description: "Semantic colour tokens mapped to Tailwind utilities.",
    tokens: [
      ["--color-background", "bg-background"],
      ["--color-foreground", "text-foreground"],
      ["--color-card", "bg-card"],
      ["--color-muted-foreground", "text-muted-foreground"],
      ["--color-border", "border-border"],
      ["--color-ring", "ring-ring"],
    ],
  },
  {
    label: "Typography",
    description: "Font tokens exposed as project utilities.",
    tokens: [
      ["--font-sans", "font-sans"],
      ["--font-serif", "font-serif"],
      ["--font-mono", "font-mono"],
      ["--font-heading", "font-heading"],
    ],
  },
  {
    label: "Shape",
    description: "Radius and spacing tokens derived from base layout values.",
    tokens: [
      ["--space-unit", "p-*, gap-*, space-*"],
      ["--radius", "rounded-lg"],
      ["--radius-sm", "rounded-sm"],
      ["--radius-md", "rounded-md"],
      ["--radius-lg", "rounded-lg"],
      ["--radius-xl", "rounded-xl"],
      ["--radius-2xl", "rounded-2xl"],
      ["--radius-3xl", "rounded-3xl"],
    ],
  },
  {
    label: "App surfaces",
    description: "Sidebar and chart tokens stay in theme space for consistent app chrome.",
    tokens: [
      ["--color-sidebar", "bg-sidebar"],
      ["--color-sidebar-foreground", "text-sidebar-foreground"],
      ["--color-sidebar-border", "border-sidebar-border"],
      ["--color-chart-1", "text-chart-1"],
      ["--color-chart-2", "text-chart-2"],
    ],
  },
] as const;

const ALL_THEME_TOKENS = [
  {
    label: "Color",
    tokens: [
      "--color-background",
      "--color-foreground",
      "--color-card",
      "--color-card-foreground",
      "--color-popover",
      "--color-popover-foreground",
      "--color-primary",
      "--color-primary-foreground",
      "--color-secondary",
      "--color-secondary-foreground",
      "--color-muted",
      "--color-muted-foreground",
      "--color-accent",
      "--color-accent-foreground",
      "--color-destructive",
      "--color-border",
      "--color-input",
      "--color-ring",
    ],
  },
  {
    label: "Sidebar",
    tokens: [
      "--color-sidebar",
      "--color-sidebar-foreground",
      "--color-sidebar-primary",
      "--color-sidebar-primary-foreground",
      "--color-sidebar-accent",
      "--color-sidebar-accent-foreground",
      "--color-sidebar-border",
      "--color-sidebar-ring",
    ],
  },
  {
    label: "Charts",
    tokens: [
      "--color-chart-1",
      "--color-chart-2",
      "--color-chart-3",
      "--color-chart-4",
      "--color-chart-5",
    ],
  },
  {
    label: "Typography",
    tokens: [
      "--studio-font-sans",
      "--studio-font-serif",
      "--studio-font-mono",
      "--font-sans",
      "--font-serif",
      "--font-mono",
      "--font-heading",
    ],
  },
  {
    label: "Spacing",
    tokens: ["--space-unit", "--spacing"],
  },
  {
    label: "Radius",
    tokens: [
      "--radius",
      "--radius-sm",
      "--radius-md",
      "--radius-lg",
      "--radius-xl",
      "--radius-2xl",
      "--radius-3xl",
      "--radius-4xl",
    ],
  },
] as const;

const AUTHORING_RULES = [
  "Use semantic utilities like `bg-background`, `text-foreground`, and `border-border` in components.",
  "Add new design decisions to CSS variables first, then expose them through `@theme inline`.",
  "Keep one light and one dark value for each semantic token before using it in generated surfaces.",
] as const;

const NAV_ITEMS: { id: SectionId; label: string; hint: string }[] = [
  { id: "pipeline", label: "Token pipeline", hint: "How values flow into utilities" },
  { id: "groups", label: "Token groups", hint: "Colour, type, shape, surfaces" },
  { id: "inventory", label: "Complete inventory", hint: "Every @theme inline token" },
  { id: "rules", label: "Authoring rules", hint: "Conventions to follow" },
] as const;

function renderInlineCode(text: string) {
  const parts = text.split("`");
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="rounded bg-muted px-1 py-0.5 text-[0.95em]">
        {part}
      </code>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}

export function TailwindStandardsExplorer() {
  const [active, setActive] = useState<SectionId>("pipeline");

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-col lg:grid lg:grid-cols-[256px_1fr]">
        <nav
          aria-label="Tailwind standards sections"
          className="border-b bg-muted/20 p-3 lg:border-b-0 lg:border-r"
        >
          <ul className="flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV_ITEMS.map((item) => {
              const selected = active === item.id;
              return (
                <li key={item.id} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    onClick={() => setActive(item.id)}
                    aria-current={selected ? "true" : undefined}
                    className={cn(
                      "w-full rounded-lg px-3 py-2 text-left transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "bg-background text-foreground shadow-[0_0_0_1px_var(--color-border)]"
                        : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                    )}
                  >
                    <span className="block text-[13px] font-medium leading-tight">
                      {item.label}
                    </span>
                    <span className="mt-0.5 hidden text-[11.5px] leading-tight text-muted-foreground lg:block">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 p-5">
          {active === "pipeline" ? <PipelinePanel /> : null}
          {active === "groups" ? <GroupsPanel /> : null}
          {active === "inventory" ? <InventoryPanel /> : null}
          {active === "rules" ? <RulesPanel /> : null}
        </div>
      </div>
    </Card>
  );
}

function PanelHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="title-serif text-[22px] leading-tight">{title}</h2>
      <p className="mt-1 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">
        {children}
      </p>
    </div>
  );
}

function PipelinePanel() {
  return (
    <div>
      <PanelHeading title="Token pipeline">
        Semantic CSS variables hold the actual values, {renderInlineCode("`@theme inline`")} maps
        them into Tailwind theme tokens, and components consume the generated utilities.
      </PanelHeading>
      <div className="grid gap-3 md:grid-cols-3">
        {TAILWIND_TOKEN_LAYERS.map((layer) => (
          <div key={layer.label} className="rounded-xl border bg-muted/30 p-3">
            <h3 className="font-medium leading-tight">{layer.label}</h3>
            <p className="mt-1 min-h-12 text-[12.5px] leading-relaxed text-muted-foreground">
              {renderInlineCode(layer.description)}
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg border bg-background p-3 text-[11.5px] leading-relaxed text-muted-foreground">
              <code>{layer.code}</code>
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}

function GroupsPanel() {
  return (
    <div>
      <PanelHeading title="Token groups">
        Each semantic group maps a CSS variable to the Tailwind utility components should reach for.
      </PanelHeading>
      <div className="grid gap-3 sm:grid-cols-2">
        {TAILWIND_TOKEN_GROUPS.map((group) => (
          <div key={group.label} className="rounded-xl border">
            <div className="border-b bg-muted/20 px-3 py-2.5">
              <h3 className="font-medium leading-tight">{group.label}</h3>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                {group.description}
              </p>
            </div>
            <div className="divide-y">
              {group.tokens.map(([token, utility]) => (
                <div
                  key={token}
                  className="grid gap-2 px-3 py-2 text-[12.5px] sm:grid-cols-2"
                >
                  <code className="text-muted-foreground">{token}</code>
                  <code className="font-medium">{utility}</code>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InventoryPanel() {
  return (
    <div>
      <PanelHeading title="All Tailwind theme tokens">
        This inventory mirrors the {renderInlineCode("`@theme inline`")} block in{" "}
        {renderInlineCode("`globals.css`")}.
      </PanelHeading>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_THEME_TOKENS.map((group) => (
          <div key={group.label} className="rounded-xl border bg-muted/20 p-3">
            <h3 className="mb-3 text-[13px] font-medium">{group.label}</h3>
            <div className="space-y-1.5">
              {group.tokens.map((token) => (
                <code
                  key={token}
                  className="block rounded-md bg-background px-2 py-1.5 text-[11.5px] text-muted-foreground"
                >
                  {token}
                </code>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RulesPanel() {
  return (
    <div>
      <PanelHeading title="Authoring rules">
        Follow these conventions when adding or consuming design tokens.
      </PanelHeading>
      <div className="grid gap-3 md:grid-cols-3">
        {AUTHORING_RULES.map((rule) => (
          <div
            key={rule}
            className="rounded-lg border bg-muted/30 p-3 text-[12.5px] leading-relaxed"
          >
            {renderInlineCode(rule)}
          </div>
        ))}
      </div>
    </div>
  );
}
