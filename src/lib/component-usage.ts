// Server-only helper: scans the source tree at render time to compute real
// usage statistics for the component inventory (/components). Never import
// this from a client component.

import { readdirSync, readFileSync } from "fs";
import path from "path";

import {
  COMPONENT_INVENTORY,
  type InventoryEntry,
} from "@/lib/component-inventory";

export interface ComponentUsage {
  /** Source files (relative to src/) importing this component. */
  consumers: string[];
  /** Total JSX occurrences of the primary export across those files. */
  instances: number;
}

export interface PageEntry {
  route: string;
  path: string;
  /** Inventory ids of components this page imports (directly). */
  uses: string[];
  /** Concrete, loadable URL with sample values for dynamic params. */
  previewUrl?: string;
}

// Sample values for dynamic route params so the registry can render real
// previews. All resolve against the hardcoded dummy data in src/lib.
const SAMPLE_PARAMS: [pattern: RegExp, replacement: string][] = [
  [/\/customers\/\[id\]/, "/customers/northwind"],
  [/\/projects\/\[id\]/, "/projects/meridian"],
  [/\[slug\]/, "briefing"],
  [/\[group\]/, "home-page"],
  [/\[phase\]/, "discovery-and-research"],
  [/\[activity\]/, "briefing"],
];

function resolvePreviewUrl(route: string): string | undefined {
  // Demo-login mutates the session cookie; never load it in a preview frame.
  if (route.startsWith("/demo-login")) return undefined;
  let url = route;
  for (const [pattern, replacement] of SAMPLE_PARAMS) {
    url = url.replace(pattern, replacement);
  }
  return url.includes("[") ? undefined : url;
}

export interface InventoryWithUsage {
  entries: InventoryEntry[];
  usage: Record<string, ComponentUsage>;
  pages: PageEntry[];
}

const SRC_ROOT = path.join(process.cwd(), "src");

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(tsx|ts)$/.test(item.name)) {
      out.push(full);
    }
  }
  return out;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildInventoryWithUsage(): InventoryWithUsage {
  const files = collectSourceFiles(SRC_ROOT).map((file) => ({
    rel: path.relative(SRC_ROOT, file),
    content: readFileSync(file, "utf8"),
  }));

  const usage: Record<string, ComponentUsage> = {};

  for (const entry of COMPONENT_INVENTORY) {
    if (!entry.importPath) continue;

    const importNeedle = `from "${entry.importPath}"`;
    const tagPattern = new RegExp(`<${escapeRegExp(entry.name)}[\\s/>]`, "g");
    const ownFile = entry.path.replace(/^src\//, "");

    const consumers: string[] = [];
    let instances = 0;

    for (const file of files) {
      if (file.rel === ownFile) continue;
      if (!file.content.includes(importNeedle)) continue;
      consumers.push(`src/${file.rel}`);
      instances += file.content.match(tagPattern)?.length ?? 0;
    }

    usage[entry.id] = { consumers: consumers.sort(), instances };
  }

  // Routable pages, derived from the app directory so the registry never
  // drifts from the real route table.
  const importPathToId = new Map(
    COMPONENT_INVENTORY.filter((entry) => entry.importPath).map((entry) => [
      entry.importPath as string,
      entry.id,
    ])
  );

  const pages: PageEntry[] = files
    .filter(
      (file) => file.rel.startsWith("app/") && file.rel.endsWith("page.tsx")
    )
    .map((file) => {
      const route =
        "/" +
        file.rel
          .replace(/^app\//, "")
          .replace(/\/?page\.tsx$/, "");
      const uses = [
        ...new Set(
          [...file.content.matchAll(/from "(@\/components\/[\w/-]+)"/g)]
            .map((match) => importPathToId.get(match[1]))
            .filter((id): id is string => Boolean(id))
        ),
      ];
      const normalizedRoute = route === "/" ? "/" : route.replace(/\/$/, "");
      return {
        route: normalizedRoute,
        path: `src/${file.rel}`,
        uses,
        previewUrl: resolvePreviewUrl(normalizedRoute),
      };
    })
    .sort((a, b) => a.route.localeCompare(b.route));

  return { entries: COMPONENT_INVENTORY, usage, pages };
}
