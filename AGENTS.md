<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# TBN Studio Prototype — Agent Guide

You are continuing work on **TBN Studio**: an internal platform
that consolidates TBN's strategic discovery phase into one AI-assisted workspace. This
`web/` app is the **front-end-only prototype** of that platform. Read this whole file
before writing code, then **match the existing patterns exactly** — do not introduce new
styling systems, component libraries, fonts, or colors.

> **Golden rule:** This is a cohesive, intentional design system. Consistency beats
> novelty. When in doubt, copy the closest existing page/component and adapt it.

> **Atomic design:** All UI work MUST follow `_agents/atomic-design-agent-guide.md`
> (Tokens → Atoms → Molecules → Organisms → Templates → Pages). Inventory first:
> check the component registry at `/components` (data in `src/lib/component-inventory.ts`)
> and reuse before creating anything. When you add or meaningfully change a component,
> add/update its entry there (classification, description, variants, version bump +
> history note). Usage statistics are computed automatically from the source tree.

---

## 1. Stack (do not change)

| Concern | Choice | Notes |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, Turbopack) | `params` are **async** (a `Promise`). |
| Language | **TypeScript** (strict) | No `any`. Type all props. |
| UI library | **shadcn/ui** `base-nova` style, built on **Base UI** (`@base-ui/react`) | NOT Radix. APIs differ — see §5. |
| Styling | **Tailwind CSS v4** (CSS-first, `@theme inline` in `globals.css`) | No `tailwind.config.js`. |
| Icons | **lucide-react** | Only icon library. |
| Toasts | **sonner** (`<Toaster/>` mounted in root layout) | `import { toast } from "sonner"`. |
| Fonts | **Inter** (sans/UI) + **Newsreader** (serif/editorial) via `next/font` | See §3. |
| State | React `useState` in client components | No Redux/Zustand. Prototype = local state only. |
| Data | Hardcoded dummy data in `src/lib/data.ts` | No backend, no fetching, no auth. |

Do **not** add: Supabase/DB calls, real auth, form libraries, CSS-in-JS, other component
kits, animation libraries, or extra fonts. Keep it static and portable.

### Commands

```bash
npm run dev      # dev server at http://localhost:3000
npm run build    # production build — MUST stay green before you finish
npm run lint     # eslint
npx tsc --noEmit # typecheck
```

Always run `npm run build` (or at least `tsc --noEmit`) before declaring work done.

---

## 2. Project structure

```
src/
  app/
    layout.tsx                     # fonts, <TooltipProvider>, <Toaster>, metadata. Don't restyle here.
    globals.css                    # design tokens + editorial utilities (see §3)
    page.tsx                       # / → Dashboard (context="app")
    login/page.tsx                 # /login → NO app shell (standalone)
    projects/page.tsx              # /projects → list (context="app")
    projects/[id]/
      page.tsx                     # workspace Overview (context="project")
      new-data/page.tsx            # ingestion + triage
      context-sheets/page.tsx
      roadmap/page.tsx
      surveys/page.tsx
      sitemap/page.tsx
      ux/page.tsx                  # ★ hero: Personas / User Flows / Prototype Builder
      contracts/page.tsx
    admin/page.tsx                 # /admin (context="app")
    account/page.tsx               # /account (context="app")
  components/
    ui/                            # shadcn/Base UI primitives — DO NOT hand-edit; use the CLI
    app/                           # our composed components (shell, page helpers, interactive bits)
  lib/
    data.ts                        # ALL dummy data + types (single source of truth)
    utils.ts                       # cn()
```

Add new shadcn primitives with the CLI, never by hand:

```bash
npx shadcn@latest add <component> -y
```

---

## 3. Design system — colors, fonts, tokens

The aesthetic is **minimal · editorial · boutique** (per the TBN Studio brief: "plain shadcn
styling, minimalist, clean and editorial, high-end boutique design-agency feel. No big
headings, dashboards, flashy gradients or SaaS clutter"). Honor this in everything.

### Color — use semantic tokens ONLY

The palette is a neutral **zinc/neutral** scale defined as CSS variables in
`src/app/globals.css` (`:root` and `.dark`). **Never hardcode hex/RGB colors and never use
Tailwind's named color classes** (no `bg-blue-500`, `text-gray-700`, etc.). Use the
semantic utilities that map to the tokens:

| Use for | Class examples |
| --- | --- |
| Page background | `bg-background` |
| Body text | `text-foreground` |
| Secondary/quiet text | `text-muted-foreground` |
| Subtle fills (avatars, chips, greybox) | `bg-muted` |
| Card surface | `bg-card` (cards already apply this) |
| Borders / dividers | `border`, `bg-border` |
| Primary actions / emphasis | `bg-primary text-primary-foreground` |
| Inverse/secondary chips | `bg-secondary text-secondary-foreground` |

There is **no brand accent color** — emphasis comes from `primary` (near-black), weight,
and whitespace, not hue. The only non-neutral color in the app is the multi-color Google
logo SVG on the login screen. Keep it that way unless a brand is formally introduced.

### Fonts

- **Inter** = `font-sans` (default body/UI). Loaded in `layout.tsx` as `--font-sans`.
- **Newsreader** = `font-serif` (editorial headings, page titles, numbers/stats, wordmark).
  Loaded as `--font-serif`. `font-heading` is mapped to the serif too.
- Never import another font. Use `font-serif` for titles, `font-sans` for everything else.

### Editorial utility classes (in `globals.css`)

| Class | Purpose |
| --- | --- |
| `.eyebrow` | Small uppercase tracked label above titles. Use on every page section. |
| `.title-serif` | Serif, medium weight, tight tracking — for page titles (usually `text-[28px]`). |
| `.measure` | Caps line length (~64ch) for readable paragraphs. |
| `.animate-fade-up` | Subtle entrance (respects `prefers-reduced-motion`). Applied by `AppShell`. |

### Type scale & spacing conventions (match these)

- Page title: `title-serif text-[28px] leading-tight` (via `PageHeader`).
- Section heading: `eyebrow` label, or `font-serif text-[18px]–[20px]`.
- Body: default 14px; quiet text `text-muted-foreground`; small meta `text-[12px]`.
- Cards: use the `Card` primitive (it already has `rounded-xl`, padding, and a hairline
  `ring-1 ring-foreground/10`). Prefer **rings/hairlines over heavy shadows**.
- Radius comes from `--radius` (0.625rem). Use `rounded-lg`/`rounded-xl`, not arbitrary.
- Keep generous whitespace. No dense SaaS dashboards, no gradients, no glow.

### Dark mode

Tokens for `.dark` already exist. Don't hardcode colors and dark mode keeps working. A
theme toggle isn't wired up yet; if asked, use `next-themes` (already a dependency) — do
not invent a new mechanism.

---

## 4. The app shell & page anatomy

Every authenticated page is wrapped in **`AppShell`** (`components/app/app-shell.tsx`),
which renders the sidebar + topbar and a centered `max-w-[1080px]` main column.

```tsx
import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";

export default async function MyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;            // params are async in Next 16
  const project = getProject(id);
  return (
    <AppShell
      context="project"                    // "app" | "project"
      projectId={id}                        // required when context="project"
      crumbs={[
        { label: project.name, href: `/projects/${id}` },
        { label: "My Section" },           // last crumb = current page (no href)
      ]}
    >
      <PageHeader eyebrow="Step label" title="My Section" description="One quiet sentence." />
      {/* page content */}
    </AppShell>
  );
}
```

- **`context="app"`** → sidebar shows Dashboard / Projects / Admin. Use for top-level pages.
- **`context="project"`** → sidebar shows the project card + the 8 discovery sections with
  status dots. Always pass `projectId`.
- `crumbs` drives the topbar breadcrumb. Last item is the current page.
- `/login` is the **only** page without `AppShell`.

Navigation, active states, status dots, and the mobile menu are all handled by the shell —
don't rebuild them. To add/rename/reorder discovery sections, edit the `SECTIONS` array in
`lib/data.ts`; the sidebar (`components/app/sidebar-nav.tsx`) maps over it.

---

## 5. Base UI gotchas (READ — this trips people up)

shadcn here is the `base-nova` style on **Base UI**, not Radix. Key differences:

1. **Composition uses the `render` prop, NOT `asChild`.**
   ```tsx
   <DialogTrigger render={<Button />}>Open</DialogTrigger>
   <DropdownMenuItem render={<Link href="/account" />}>My Account</DropdownMenuItem>
   ```
2. **A `Button` that renders a non-`<button>` element (e.g. a `Link`/`<a>`) MUST set
   `nativeButton={false}`** or Base UI logs an a11y warning:
   ```tsx
   <Button nativeButton={false} render={<Link href="/projects" />}>New project</Button>
   ```
3. **Tabs / Dialog / Select / DropdownMenu / Sheet** are all Base UI under the hood.
   Use the wrapped components from `components/ui/*` and copy usage from existing pages
   (`ux/page.tsx` and `admin/page.tsx` for Tabs; `new-project-dialog.tsx` for Dialog;
   `feature-toggles.tsx` for Select).
4. Components in `components/ui/` are generated. If an API is unclear, **open the file and
   read it** rather than guessing — they encode the exact Base UI props.

---

## 6. Data & interactivity rules

- All content lives in **`src/lib/data.ts`** as typed constants (`PROJECTS`, `SECTIONS`,
  `PEOPLE`, `ACTIVITY`, `FEATURE_FLAGS`, `CURRENT_USER`). Add new dummy data there with a
  matching `interface`/`type`. Keep names realistic (the running example is the trade
  distributor **Northwind Traders**) — never lorem ipsum.
- **Server components by default.** Only add `"use client"` when you need state or events
  (e.g. triage accept/skip, tri-state toggles, tab/section switching, dialogs). Pattern:
  keep the `page.tsx` a server component (so it can `await params`) and extract the
  interactive part into a client component under `components/app/` (see `ContextSheets`,
  `TriageList`, `FeatureToggles`, `SendSowDialog`).
- Links use `next/link`. Buttons that navigate use `<Button nativeButton={false} render={<Link/>}>`.
- This is a clickable prototype: actions can be no-ops or fire a `toast`. Don't build real
  persistence.

---

## 7. Reusable building blocks (prefer these)

- `PageHeader` — eyebrow + serif title + description + optional `actions`.
- `StatusDot` / `statusLabel` — discovery status (`done` | `active` | `locked`).
- `Card`, `Badge`, `Button`, `Progress`, `Separator`, `Avatar`, `Table`, `Tabs`, `Input`,
  `Textarea`, `Label`, `Select`, `Dialog`, `Breadcrumb`, `Sheet` — from `components/ui/`.
- Badge variants in use: `default` (solid, done/emphasis), `secondary` (quiet chip),
  `outline` (neutral tag). Don't add new variants without reason.

---

## 8. Definition of done (checklist)

- [ ] Matches the existing visual language (neutral tokens, Inter + Newsreader, hairline
      cards, eyebrows, generous spacing). No new colors/fonts/effects.
- [ ] Uses `AppShell` + `PageHeader` and the right `context`/`crumbs`.
- [ ] Content sourced from / added to `lib/data.ts` with types.
- [ ] Server component unless interactivity requires a client component.
- [ ] Base UI `render` + `nativeButton={false}` rules followed; no a11y console warnings.
- [ ] Responsive (mobile-first; the shell collapses the sidebar into a Sheet under `md`).
- [ ] `npm run build` passes and the affected routes return 200 in `npm run dev`.

When unsure about a pattern, mirror the closest existing page. Consistency is the product.
