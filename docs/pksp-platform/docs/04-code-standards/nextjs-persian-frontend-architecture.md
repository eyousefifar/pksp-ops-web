# Next.js Persian Frontend Architecture

- **Status**: MVP coding standard
- **Date**: 2026-06-02
- **Frontend language**: Persian
- **Code language**: English

This standard defines how to build the PKSP operational frontend with Next.js, React, Tailwind, and TypeScript while using ERPNext/Frappe as the backend authority.

## Primary Rule

Next.js is a Persian operational work surface and backend-for-frontend. It is not the ERP database, not the workflow engine, and not the final permission authority.

## Architecture Source

The frontend architecture follows the domain-first guidance in:

- [Naming And Boundaries](../../../../architecture/docs/02-standards/naming-and-boundaries.md)
- [Review And Done](../../../../architecture/docs/02-standards/review-and-done.md)
- [React Native / Expo Domain Architecture](../../../../architecture/docs/01-architecture/react-native-expo-domain.md)
- [Taskyn-Inspired Domain Layout ADR](../../../../architecture/docs/04-decisions/0004-taskyn-inspired-react-native-domain-layout.md)

Those docs are mobile-oriented, but the transferable rule is the important part: route files stay thin, domains own their behavior, adapters own I/O and parsing, use cases own orchestration, shared UI owns tokens/states, and cross-domain access goes through explicit contracts.

## Recommended Libraries

Keep the first MVP boring and reviewable.

| Area | Library / tool | Why |
|------|----------------|-----|
| Framework | Next.js App Router | Server components, route handlers, layouts, and BFF endpoints. |
| UI runtime | React | Component model and interactive islands. |
| Language | TypeScript | Safer API contracts and component props. |
| Styling | Tailwind CSS | Fast utility styling backed by shared tokens. |
| Icons | `lucide-react` | Consistent action icons with accessible labels/tooltips. |
| Validation | `zod` | Shared schemas for Frappe payloads, route inputs, and form validation. |
| Forms | React Hook Form for complex forms; native React state for small forms | Avoid over-engineering simple filters while keeping large workflow forms manageable. |
| Tables | HTML tables first; TanStack Table only for complex sorting/filtering/column state | Queues must stay understandable and accessible. |
| Dates | shared `lib/jalali` wrapper using `Intl.DateTimeFormat("fa-IR-u-ca-persian")` for display; add a dedicated date-picker only when input UX requires it | Keeps Jalali display consistent without pulling in heavy date code too early. |
| Tests | Vitest, React Testing Library, Playwright | Unit/component coverage plus browser e2e. |
| API mocks | MSW or lightweight route-level mocks | Lets frontend tests run without a live ERP for every case. |

Avoid adding a general i18n framework in MVP-1 because the operational frontend is Persian only. Use a small typed Persian copy registry first. Add `next-intl` or a similar package only when a second language becomes a real requirement.

## App Structure

```text
src/
  app/
    layout.tsx
    globals.css
    (auth)/
      login/
        page.tsx
    (work)/
      layout.tsx
      dashboard/
        page.tsx
      correspondence/
        page.tsx
        [name]/
          page.tsx
      documents/
      tasks/
      meetings/
    api/
      auth/
      mattermost/
      proxy-file/
  components/
    app-shell/
    data-display/
    feedback/
    forms/
    navigation/
    workflow/
  domains/
    correspondence/
      adapters/
        frappe/
          fetch-letter.ts
          parse-letter.ts
      components/
      screens/
      usecases/
      entities/
      model.ts
      types.ts
      index.ts
    documents/
    meetings/
    platform/
    tasks/
  i18n/
    fa.ts
  lib/
    frappe/
      client.ts
      errors.ts
      session.ts
      types.ts
    jalali/
      format.ts
      normalize-digits.ts
    validation/
    permissions/
  styles/
    tokens.css
```

## Route Groups

| Route group | Purpose |
|-------------|---------|
| `(auth)` | Login, logout, password/SSO handoff, session errors. |
| `(work)` | Authenticated operational app shell. |
| `api/auth/*` | Server-only session operations. |
| `api/mattermost/*` | Verified Mattermost callbacks and slash commands. |
| `api/proxy-file/*` | Permission-checked file download bridge when direct Frappe file URLs are not acceptable. |

## Domain Folder Contract

Every domain folder should have the same shape once it grows beyond one screen.

```text
domains/correspondence/
  adapters/
    frappe/
      fetch-letter.ts       # server-side Frappe call
      parse-letter.ts       # zod parsing and normalization
  components/
    letter-list.tsx
    letter-detail-header.tsx
    letter-action-panel.tsx
  screens/
    correspondence-list-screen.tsx
    correspondence-detail-screen.tsx
  usecases/
    approve-letter.ts       # domain orchestration around server action/BFF call
    return-letter.ts
  entities/
    letter-state.ts         # client-side derived state when needed
  types/
    letter.ts
  model.ts                  # zod schemas and finite state sets
  copy.ts                   # Persian labels local to this domain
  index.ts                  # public domain exports
```

Rules:

- App Router `page.tsx`, `layout.tsx`, and `route.ts` files stay thin and call screen/use-case/server functions.
- Domain screens orchestrate loading, empty, error, and permission states for that route.
- Domain use cases own user-intent workflows and call adapters or server actions.
- Adapters own Frappe API calls, raw payload parsing, and response normalization.
- Components render typed props and callbacks; they do not fetch hidden data.
- `model.ts` owns runtime schemas, status unions, and input validation shapes.
- `index.ts` is the public barrel for the domain.
- Do not deep-import another domain's internals. Use a gateway/read model/app-level orchestration when cross-domain data is needed.

## Naming Rules

- New files use kebab-case: `letter-action-panel.tsx`, `approve-letter.ts`.
- React components use PascalCase named exports from kebab-case files.
- Functions, types, schemas, and route helpers use named exports.
- Avoid `any`; use `unknown` at untrusted boundaries, then validate with `zod`.
- Keep runtime validation close to route handlers, adapters, and form submit boundaries.

## Frappe Client Pattern

All Frappe calls go through `src/lib/frappe`.

```ts
// src/lib/frappe/client.ts
export async function frappeGet<T>(path: string, options: FrappeOptions): Promise<T> {
  // attaches user session or service credentials server-side
  // normalizes Frappe error shape
  // sets cache policy explicitly
}
```

Rules:

- Call `frappeGet` / `frappePost` only from server components, server actions, or route handlers.
- Use `cache: "no-store"` for user-specific queues and workflow details unless a safe private cache is explicitly designed.
- Validate every response at the boundary with `zod` for important workflows.
- Convert Frappe exceptions into Persian UI-safe messages. Do not show stack traces or raw `exc` to users.

## Server and Client Components

Use Server Components by default.

Use Client Components only for:

- field state and validation interaction
- dialogs
- tabs
- menus
- table column/filter state
- optimistic UI for safe non-final interactions
- keyboard shortcuts
- browser APIs

Do not put `"use client"` at the top of a whole page just because one button is interactive. Extract a client component and pass serializable props.

## Persian UI Rules

| Area | Rule |
|------|------|
| Layout | Authenticated pages render `dir="rtl"` and `lang="fa"`. |
| Copy | User-facing text comes from `i18n/fa.ts` or a domain `copy.ts`. |
| Forms | Accept Persian/Arabic digits, normalize before validation, show Persian validation messages. |
| Dates | Display Jalali; submit ISO values to Frappe. |
| Amounts | Show IRR with grouping and Persian label. Store numeric values without separators. |
| Empty states | Explain the next available action in Persian. |
| Error states | Explain what happened and what the user can do next. |
| Buttons | Final workflow actions use explicit Persian text, not icon-only buttons. |
| Icons | Toolbar actions can be icon-only only with accessible labels and Persian tooltips. |

Example copy registry:

```ts
export const fa = {
  actions: {
    submit: "ثبت",
    approve: "تایید",
    reject: "رد",
    return: "برگشت",
    cancel: "لغو",
    archive: "بایگانی",
  },
  fields: {
    owner: "مسئول",
    status: "وضعیت",
    dueDate: "مهلت",
    reason: "دلیل",
  },
} as const
```

## Component Layers

| Layer | Examples | Rule |
|-------|----------|------|
| App shell | sidebar, topbar, notification tray, user menu | Shared; no domain business rules. |
| Data display | table, badge, timeline, empty state, metric | Pure UI with typed props. |
| Forms | field, select, file picker, reason dialog | Handles UI state, not final business decisions. |
| Workflow | action panel, history timeline, next owner banner | Uses domain state labels and action schemas. |
| Domain screen | correspondence detail, task list, meeting minutes | Route-level orchestration, no deep business rules. |
| Domain use case | approve letter, create meeting decision task | User-intent workflow orchestration, no rendering. |
| Domain adapter | Frappe fetch/parse functions | I/O and payload normalization, no screen decisions. |

## Design Tokens

The frontend must follow [ERPNext and Next.js System Design Base](../01-architecture/erpnext-nextjs-system-design-base.md).

Tailwind values should map to shared tokens:

- spacing on a 4 px grid
- max card radius 8 px
- table row heights 44 px or 52 px
- form controls 40 px
- icon buttons 36 px
- page padding 24/16/12 px

Do not use one-off arbitrary Tailwind values for routine spacing, colors, radii, or font sizes.

## Page Patterns

### Work Desk

Required regions:

- page title and role context
- "Needs my action"
- returned items
- my open requests
- recent notifications
- overdue/aging summary
- quick create actions

### List / Queue

Required columns:

- record number
- title/subject
- status
- current owner
- due date or age
- priority/urgency when relevant
- last update
- next action

Required states:

- loading
- empty
- filtered empty
- permission denied
- backend error
- stale/session expired

### Detail

Required regions:

- header with record number, status, owner, due date
- next action panel
- business data
- attachments
- comments
- audit/history timeline
- related records

### Workflow Action Dialog

Required behavior:

- Persian title that names the action
- reason field for return/reject/cancel and any sensitive state lowering
- clear irreversible-action warning where needed
- disabled submit while pending
- server error displayed as safe Persian text
- successful response updates route or revalidates data

## Do

- Use Server Components for data-loaded pages.
- Use route handlers/server actions as the only browser-to-Frappe bridge.
- Keep App Router route files thin.
- Keep each domain in `src/domains/<domain>/`.
- Parse raw ERPNext/Frappe payloads in adapters, not screens.
- Export domain public surfaces through `index.ts`.
- Keep Persian copy centralized.
- Keep code identifiers English and domain-specific.
- Validate inputs at client and server boundaries.
- Show forbidden actions as hidden or disabled with a clear reason, depending on product need.
- Build responsive layouts from the first ticket.
- Write component tests for permission states, form validation, and Persian labels.
- Keep table and detail pages dense but readable; this is an operations tool, not a marketing page.

## Do Not

- Do not expose Frappe API keys, API secrets, Mattermost tokens, or service credentials to browser code.
- Do not let frontend checks replace backend permission checks.
- Do not store workflow approvals or payment state only in Next.js.
- Do not hard-code Persian labels inside service/API functions.
- Do not create a generic design system before the first workflow screens prove the components.
- Do not use a large global state library until a repeated, measured state problem appears.
- Do not deep-import another domain's adapters, model, or private components.
- Do not put business workflow logic in `page.tsx` route files.
- Do not add a CMS or public website assumptions to the internal ERP app.
- Do not use hidden English fallback text in Persian screens.
- Do not render private data in static/publicly cached pages.

## Frontend Definition Of Done

A frontend ticket is done only when:

- Persian labels and messages are complete.
- RTL layout works on desktop, tablet, and mobile widths.
- Loading, empty, error, permission, and submit states exist.
- Data comes from typed server-side Frappe calls or approved mocks in tests.
- The screen follows the measurement system.
- Component/unit tests cover important states.
- At least one browser/e2e path covers new critical workflow behavior.
- The relevant docs or phase checklist are updated.
