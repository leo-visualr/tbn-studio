# Atomic Design — Agent Reference

> Operating guide for AI agents building or refactoring UI components.
> Based on Brad Frost's Atomic Design methodology, adapted for agent workflows.
> Follow these rules when creating, naming, classifying, or composing components.

---

## 1. Core Principle

Interfaces are built from a hierarchy of composable parts. Every component you create MUST belong to exactly one of five levels:

```
Tokens → Atoms → Molecules → Organisms → Templates → Pages
```

Composition flows in one direction only: **lower levels never import higher levels.**

---

## 2. The Five Levels

### 2.1 Atoms

The smallest functional UI units. They cannot be broken down further without losing meaning.

- **Examples:** `Button`, `Input`, `Label`, `Icon`, `Badge`, `Avatar`, `Spinner`, `Divider`
- **Rules:**
  - MUST NOT import other components (except icons/primitives).
  - MUST NOT contain business logic or fetch data.
  - MUST be styled exclusively with design tokens — never hard-coded values.
  - MUST expose variants via props (`variant`, `size`, `state`), not via duplicated components.
  - SHOULD be stateless; internal state only for purely visual behavior (e.g. focus ring).

### 2.2 Molecules

Small groups of atoms functioning together as a unit with a single clear purpose.

- **Examples:** `SearchField` (Input + Button + Icon), `FormField` (Label + Input + ErrorText), `MenuItem`, `StatCard`
- **Rules:**
  - MUST be composed of atoms (and optionally other molecules).
  - MUST do one thing. If you can describe it only with "and", split it.
  - MAY hold simple local UI state (open/closed, focused, hovered).
  - MUST NOT fetch data or know about routes, users, or domain entities.
  - Props stay generic: `label`, `value`, `onChange` — not `customerName`, `invoiceTotal`.

### 2.3 Organisms

Complex, distinct sections of an interface composed of molecules and atoms.

- **Examples:** `Header`, `ProductCard`, `DataTable`, `CheckoutSummary`, `SidebarNav`, `CommentThread`
- **Rules:**
  - MAY be domain-aware (can reference business concepts like "product" or "order").
  - MAY manage meaningful state and orchestrate child interactions.
  - SHOULD receive data via props by default; container/hook-based data fetching is acceptable only when the project's conventions explicitly allow it.
  - MUST be reusable across at least a plausible second context. A one-off section is a template concern, not an organism.

### 2.4 Templates

Page-level layout structures that arrange organisms into a skeleton. Content-agnostic.

- **Examples:** `DashboardTemplate`, `AuthTemplate`, `TwoColumnDetailTemplate`
- **Rules:**
  - Define layout, spacing, grid, and slot placement — nothing else.
  - MUST NOT contain real content or fetch data. Accept content via slots/children/props.
  - This is where responsive layout behavior is defined.

### 2.5 Pages

Templates with real content and real data. The final, routable artifact.

- **Examples:** `/customers/[id]`, `HomePage`, `CheckoutPage`
- **Rules:**
  - Wire data sources, route params, and app state into templates and organisms.
  - MUST NOT define new visual styling. If a page needs new visuals, push them down to the appropriate lower level.
  - Pages are where edge cases surface (long names, empty states, errors). When a page breaks a component, fix the component, not the page.

---

## 3. Design Tokens (Level Zero)

Tokens are not a component level but the substrate everything sits on.

- All color, spacing, typography, radius, shadow, and motion values MUST come from tokens.
- Never write raw values (`#3b82f6`, `13px`, `0.2s`) inside components. If a needed value has no token, propose a new token — do not inline the value.
- Prefer semantic tokens (`--color-surface-raised`, `--space-inline-md`) over primitive tokens (`--blue-500`, `--space-4`) inside components.

---

## 4. Classification Decision Procedure

When creating or reviewing a component, classify it with these questions in order:

1. **Can it be split into smaller meaningful UI parts?** No → **Atom**.
2. **Is it a small group of atoms with one job?** Yes → **Molecule**.
3. **Is it a distinct interface section, possibly domain-aware?** Yes → **Organism**.
4. **Is it layout-only, content-agnostic?** Yes → **Template**.
5. **Is it routed and wired to real data?** Yes → **Page**.

If a component fits two levels, it is doing too much — split it.

---

## 5. Composition Rules (Hard Constraints)

| Level | May import | Must never import |
|---|---|---|
| Atom | tokens, icons | molecules, organisms, templates, pages |
| Molecule | atoms, molecules | organisms, templates, pages |
| Organism | atoms, molecules, organisms | templates, pages |
| Template | any component below it | pages |
| Page | anything | other pages |

Additional constraints:

- **No upward imports, ever.** An atom importing an organism is a build-breaking violation.
- **No sideways page imports.** Shared page logic goes into hooks/utilities, shared UI goes into organisms.
- **Circular dependencies are forbidden** at any level.

---

## 6. Naming & File Structure

```
src/components/
  atoms/
    Button/
      Button.tsx
      Button.stories.tsx (if Storybook exists)
      index.ts
  molecules/
    FormField/
  organisms/
    CheckoutSummary/
  templates/
    DashboardTemplate/
```

- Component names: `PascalCase`, descriptive of function, not appearance (`PrimaryAction` ❌, `Button` with `variant="primary"` ✅... but also `BlueBox` ❌).
- One component per directory, with an `index.ts` barrel export.
- Adapt to the host project's existing structure if one exists — consistency with the codebase beats consistency with this doc.

---

## 7. Agent Workflow

When asked to build UI, follow this sequence:

1. **Inventory first.** Search the codebase for existing atoms/molecules before creating anything. Reuse beats creation.
2. **Decompose the request** top-down (page → template → organisms → molecules → atoms), then **build bottom-up** (atoms first).
3. **Classify every new component** using §4 before writing it, and place it in the correct directory.
4. **Validate composition** against §5 before finishing. Check imports explicitly.
5. **Prop hygiene:** generic props at atom/molecule level, domain props only from organism level up.
6. **State placement:** state lives at the lowest level that needs it, data-fetching at the highest reasonable level (page, or organism container if conventions allow).
7. **When modifying an existing component,** check its consumers. A change to an atom ripples everywhere — prefer additive changes (new variant/prop) over breaking ones.

---

## 8. Anti-Patterns to Reject

- **God organisms:** a single component rendering half the page. Decompose.
- **Premature atomization:** extracting an atom used exactly once with no plausible reuse. Wait for the second use.
- **Variant explosion:** `ButtonPrimary`, `ButtonSecondary`, `ButtonSmall` as separate files. Use one `Button` with props.
- **Style leakage:** pages or templates overriding internal component styles. Add a variant instead.
- **Domain contamination:** an atom or molecule named or propped after a business entity (`InvoiceInput`). Keep low levels domain-free.
- **Token bypass:** any raw color/spacing/font value inside a component.

---

## 9. Quick Checklist (run before completing any UI task)

- [ ] Every new component classified into exactly one level
- [ ] No upward or circular imports
- [ ] All visual values come from tokens
- [ ] Atoms/molecules are domain-free and mostly stateless
- [ ] Existing components reused where possible
- [ ] Naming follows function-based PascalCase convention
- [ ] Files placed in the correct level directory
- [ ] Breaking changes to shared components flagged, not silently made
