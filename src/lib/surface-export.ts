import {
  SURFACE_FILTERS,
  surfaceGroupSlug,
  type SurfaceGroup,
} from "@/lib/project-v2";

export type SurfaceExportScope = "page" | "group" | "all";

export interface SurfaceExportTarget {
  // The surface group being exported.
  surface: SurfaceGroup;
  // For a single-page export, the specific variant/breakpoint to scope to.
  variantLabel?: string;
  breakpoint?: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STATUS_COLORS: Record<string, string> = {
  Approved: "#006D37",
  Published: "#005029",
  "Ready for review": "#46464A",
  "In build": "#8E897C",
  Exploring: "#A7A7A8",
};

function statusColor(status: string) {
  return STATUS_COLORS[status] ?? "#A7A7A8";
}

const HTML_HEAD = `<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    color: #18181b;
    margin: 0;
    padding: 48px;
    background: #fafafa;
  }
  .sheet { max-width: 880px; margin: 0 auto; }
  header { margin-bottom: 40px; border-bottom: 1px solid #e4e4e7; padding-bottom: 24px; }
  .brand { font-size: 13px; font-weight: 600; letter-spacing: 0.02em; }
  .eyebrow { text-transform: uppercase; letter-spacing: 0.12em; font-size: 11px; color: #71717a; margin-bottom: 6px; }
  h1 { font-size: 30px; margin: 8px 0 4px; }
  .muted { color: #71717a; }
  .surface-card { background: #fff; border: 1px solid #e4e4e7; border-radius: 16px; padding: 24px 28px; margin-bottom: 20px; }
  .surface-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .surface-head h2 { font-size: 20px; margin: 0; }
  .route { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; color: #52525b; }
  .status { display: inline-block; padding: 3px 12px; border-radius: 999px; font-size: 12px; font-weight: 500; color: #fff; }
  .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-top: 20px; }
  .chip { display: inline-block; padding: 3px 10px; border-radius: 8px; background: #f4f4f5; font-size: 12px; margin: 0 6px 6px 0; }
  .note { margin-top: 16px; font-size: 14px; line-height: 1.5; color: #3f3f46; border-left: 3px solid #e4e4e7; padding-left: 14px; }
  .frames { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; margin-top: 16px; }
  .frame { border: 1px solid #e4e4e7; border-radius: 10px; padding: 12px; background: #fcfcfc; }
  .frame .bp { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #71717a; }
  .frame .lbl { font-size: 13px; font-weight: 500; margin-top: 4px; }
  footer { margin-top: 40px; font-size: 12px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 16px; }
  @media print { body { padding: 0; background: #fff; } .surface-card { break-inside: avoid; } }
</style>`;

function variantLabels(surface: SurfaceGroup, count: number) {
  return Array.from({ length: count }).map((_, index) => {
    const variant = surface.variants[index % surface.variants.length];
    return index < surface.variants.length ? variant : `${variant} ${index + 1}`;
  });
}

function renderSurfaceCard(target: SurfaceExportTarget) {
  const { surface } = target;
  const breakpoints = target.breakpoint
    ? [target.breakpoint]
    : [...SURFACE_FILTERS.breakpoints];
  const labels = target.variantLabel
    ? [target.variantLabel]
    : variantLabels(surface, surface.coverage);

  const frames = labels
    .flatMap((label) =>
      breakpoints.map(
        (bp) => `<div class="frame">
          <div class="bp">${escapeHtml(bp)}</div>
          <div class="lbl">${escapeHtml(label)}</div>
        </div>`
      )
    )
    .join("\n");

  return `<section class="surface-card">
    <div class="surface-head">
      <div>
        <h2>${escapeHtml(surface.name)}</h2>
        <div class="route">${escapeHtml(surface.route)}</div>
      </div>
      <span class="status" style="background:${statusColor(surface.status)};">${escapeHtml(surface.status)}</span>
    </div>
    <div class="meta-grid">
      <div>
        <div class="eyebrow">Variants</div>
        <div>${surface.variants.map((v) => `<span class="chip">${escapeHtml(v)}</span>`).join("")}</div>
      </div>
      <div>
        <div class="eyebrow">Evidence</div>
        <div>${surface.evidence.map((e) => `<span class="chip">${escapeHtml(e)}</span>`).join("")}</div>
      </div>
    </div>
    ${surface.note ? `<p class="note">${escapeHtml(surface.note)}</p>` : ""}
    <div class="eyebrow" style="margin-top:20px;">Frames (${labels.length} ${labels.length === 1 ? "page" : "pages"} × ${breakpoints.length} ${breakpoints.length === 1 ? "breakpoint" : "breakpoints"})</div>
    <div class="frames">${frames}</div>
  </section>`;
}

export function buildSurfaceExportHtml({
  projectName,
  scope,
  targets,
  title,
}: {
  projectName: string;
  scope: SurfaceExportScope;
  targets: SurfaceExportTarget[];
  title: string;
}) {
  const generatedAt = new Date().toLocaleString();
  const scopeLabel =
    scope === "page"
      ? "Single page"
      : scope === "group"
        ? "Surface group"
        : "All surfaces";

  return `<!doctype html>
<html lang="en">
<head>
${HTML_HEAD}
<title>${escapeHtml(title)}</title>
</head>
<body>
  <div class="sheet">
    <header>
      <div class="brand">TBN Studio</div>
      <div class="eyebrow" style="margin-top:16px;">${escapeHtml(scopeLabel)} export</div>
      <h1>${escapeHtml(title)}</h1>
      <div class="muted" style="font-size:13px;">${escapeHtml(projectName)} · Generated ${escapeHtml(generatedAt)}</div>
    </header>
    ${targets.map(renderSurfaceCard).join("\n")}
    <footer>
      System-generated surface export for ${escapeHtml(projectName)}. Contains ${targets.length} surface ${targets.length === 1 ? "entry" : "entries"}.
    </footer>
  </div>
</body>
</html>`;
}

// Triggers a client-side download of the given HTML content.
export function downloadHtml(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

// High-level helper that builds and downloads a surface export in one call.
export function downloadSurfaceExport({
  projectName,
  scope,
  targets,
}: {
  projectName: string;
  scope: SurfaceExportScope;
  targets: SurfaceExportTarget[];
}) {
  const title =
    scope === "all"
      ? `${projectName} — All surfaces`
      : scope === "group"
        ? targets[0]?.surface.name ?? "Surface"
        : `${targets[0]?.surface.name ?? "Surface"} — ${targets[0]?.variantLabel ?? "Page"}`;

  const slugBase =
    scope === "all"
      ? `${surfaceGroupSlug(projectName)}-surfaces`
      : scope === "group"
        ? surfaceGroupSlug(targets[0]?.surface.name ?? "surface")
        : `${surfaceGroupSlug(targets[0]?.surface.name ?? "surface")}-${surfaceGroupSlug(
            targets[0]?.variantLabel ?? "page"
          )}`;

  const html = buildSurfaceExportHtml({ projectName, scope, targets, title });
  downloadHtml(`${slugBase}.html`, html);
}
