import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { ComponentInventory } from "@/components/app/component-inventory";
import { buildInventoryWithUsage } from "@/lib/component-usage";

export const metadata: Metadata = {
  title: "Components",
};

export default function ComponentsPage() {
  const { entries, usage, pages } = buildInventoryWithUsage();

  return (
    <AppShell context="app" crumbs={[{ label: "Components" }]}>
      <PageHeader
        eyebrow="Design system"
        title="Components"
        description="Every reusable part of TBN Studio, classified by atomic design level. Reuse before you build — see _agents/atomic-design-agent-guide.md."
      />
      <ComponentInventory entries={entries} usage={usage} pages={pages} />
    </AppShell>
  );
}
