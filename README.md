# TBN Studio

TBN Studio is an internal platform that consolidates TBN's strategic UX/UI discovery and delivery process into a single, AI-assisted workspace. This `web/` app is the **front-end-only prototype** of that platform: a clickable, statically-rendered interface backed entirely by hardcoded dummy data (no backend, auth, or persistence).

The aesthetic is intentionally **minimal, editorial and boutique** — neutral tokens, serif page titles, hairline cards and generous whitespace, with no brand accent color.

## Getting Started

```bash
npm install
npm run dev      # dev server at http://localhost:3000
npm run build    # production build
npm run lint     # eslint
npx tsc --noEmit # typecheck
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Tech Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack; `params` are async) |
| Language | TypeScript (strict) |
| UI library | shadcn/ui (`base-nova` style) built on Base UI (`@base-ui/react`) — not Radix |
| Styling | Tailwind CSS v4 (CSS-first, `@theme inline` in `globals.css`) |
| Icons | lucide-react |
| Toasts | sonner |
| Theming | next-themes (light / dark) |
| Fonts | Inter (sans/UI) + Newsreader (serif/editorial) via `next/font` |
| State | React `useState` in client components (local only) |
| Data | Hardcoded dummy data in `src/lib/data.ts` |

## Features

TBN Studio models a full UX/UI engagement as a structured, four-phase workflow with AI-generated artifacts at every step. Each project follows a reusable workflow template, and the interface lets the team trigger generation, review versioned documents, comment, and approve their way from raw inputs to a build handoff.

### Workspace (top level)

- **Dashboard** (`/`) — overview of active programmes, stat strip, recent activity, and "needs your input" items.
- **Projects** (`/projects`, `/projects/new`) — project list and a new-project flow that assigns a workflow template.
- **Models** (`/models`) — the catalogue of TBNOS activity models (per-activity Skill.md + Agent.md definitions that drive generation).
- **Workflows** (`/workflows`) — reusable workflow templates (Lean discovery, Standard UX/UI programme, Enterprise discovery) with steps, connections, complexity, effort and pricing tiers.
- **Admin** (`/admin`) — feature toggles, LLM provider/model configuration and people/roles management.
- **Account** (`/account`) and **Login** (`/login`, the only page without the app shell).

### Project workspace (per project)

Each project (`/projects/[id]`) opens into a dedicated workspace with a phase-grouped sidebar:

- **Overview** — project summary, narrative, highlights, and an agent/human task timeline.
- **Data** (`/projects/[id]/data`) — a de-duplicated view of every document in the project, showing what generated each one and where it is reused as a source.
- **Phase views** — Discovery, Definition, Design and Handoff (`/discovery`, `/definition`, `/design`, `/handoff`), each with an activity grid and progress.
- **Activity workspace** (`/projects/[id]/workflow/[phase]/[activity]`) — the core unit of work for a single activity, including:
  - the inherited TBNOS model (Skill.md / Agent.md) plus any project-specific override
  - source artifacts the activity consumes
  - versioned, generated documents with status and approval state
  - threaded comments per document version
  - a generation flow (`.../generate`) for producing new versions

### The four-phase UX/UI workflow

1. **Discovery and research** — briefing, stakeholder surveys/interviews, context sheets, analytics, audits, sitemap, research plan.
2. **Definition and prioritisation** — personas, jobs-to-be-done, task flows, information architecture, roadmap.
3. **UX/UI design** — wireframes, low/high-fidelity prototypes, brand foundations, design concept, assets library, design system, usability testing.
4. **Build handoff** — developer handoff pack, Statement of Work, completion handoff.

### Cross-cutting capabilities

- **Versioned documents** with `done` / `active` status, automated-vs-user authorship and a triggering workflow.
- **Approval states** per activity (`waiting-approval`, `approved`, `not-approved`, `adjustments-requested`).
- **Commenting** — per-version threads plus a project-wide comment mode with pins and overlays.
- **AI model configuration** — toggle LLM providers (Claude, ChatGPT, Gemini, DeepSeek, Grok) and pick the default model that powers activity generation.
- **Sharing, change logs and history** surfaced through dedicated cards and dialogs.
- **Light/dark theme**, responsive layout (sidebar collapses into a sheet under `md`), and toast feedback for prototype actions.

### Multi-tenant SaaS foundation

The prototype now models a tenant layer above projects:

- **Organizations** are the tenant root for each company, with legal name, slug, subdomain, optional custom domain, region, status and plan metadata.
- **Memberships** connect users to organizations with platform/client roles, invitation status and billable seat classification.
- **Projects** belong to an organization through `organizationId`, so project data can later be queried by tenant.
- **Billing metadata** lives on organizations for Stripe customer IDs, plan, renewal date, billing owner, monthly amount and seat limits.
- **Subdomain resolution helpers** live in `src/lib/tenant-routing.ts` so future middleware can resolve `northwind.tbn.studio` or a custom domain to an organization.

This is still prototype data. A production implementation should replace the dummy records with persistent `organizations`, `users`, `memberships`, `projects`, `subscriptions` and `entitlements` tables, then enforce tenant context in middleware/server data access.

## Project Structure

```
src/
  app/
    layout.tsx                 # fonts, providers, <Toaster>, metadata
    globals.css                # design tokens + editorial utilities
    page.tsx                   # / → Dashboard
    login/  projects/  models/  workflows/  admin/  account/
    projects/[id]/             # project workspace (overview, data, phases)
    projects/[id]/workflow/[phase]/[activity]/  # activity workspace + generate
  components/
    ui/                        # shadcn / Base UI primitives (generated via CLI)
    app/                       # composed components (shell, cards, dialogs, docs)
  lib/
    data.ts                    # all dummy data + types (single source of truth)
    tenant-routing.ts          # subdomain/custom-domain tenant resolution helpers
    utils.ts                   # cn()
```

## Notes

- This is a prototype: actions can be no-ops or fire a toast — there is no real persistence, fetching or auth.
- All content lives in `src/lib/data.ts`; the running example is the trade distributor **Northwind Traders**.
- See `AGENTS.md` for the full design-system rules and conventions to follow when extending the prototype.
```