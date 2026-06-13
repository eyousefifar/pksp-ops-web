# Module Route Placeholders Review

Date: 2026-06-02

## Scope

This review covers the fifth frontend implementation phase in `pksp-ops-web`: guarded module entry routes for correspondence, documents, tasks, meetings, and reports.

## Source Alignment

- The backlog identifies CORR, DOC, TASK, MEET, and REPORT as the first operational module surfaces after platform foundation.
- The platform architecture requires route files to stay thin and domains/use cases to own behavior.
- ERPNext remains the authority for real permissions and data; these routes only render the Persian frontend shell and entry state.

## Simplicity Review

- Each route file is a one-line domain screen invocation.
- The guard logic lives in one pure helper, `resolveModuleRouteState`.
- The visible placeholder screen is shared across all five modules.
- Fixture mode remains open when ERPNext is not configured, so UI work can continue without fake local auth.

## Correctness Review

- When ERPNext is configured and no user session exists, module routes redirect to `/login?next=...`.
- When a signed-in user lacks module access, the route renders a Persian forbidden state.
- When access is available, the route renders a Persian module entry page.
- Navigation, work-desk module cards, and module entry routes all use the same module registry.
- Reports is included consistently across work desk, navigation, and route placeholders.

## Security Review

- Route guards are display/navigation guards only; future workflow writes must still re-check permissions server-side with ERPNext.
- No Frappe session id, service token, or raw permission payload is exposed.
- Failed/missing access renders a safe Persian forbidden state instead of leaking data.
- Login redirects preserve only safe relative `next` paths through the existing login action.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Visual QA was done against production mode:

- `artifacts/screenshots/module-correspondence-desktop-full.png`
- `artifacts/screenshots/module-correspondence-mobile-full.png`

## Residual Risks

- These are entry placeholders, not real module queues yet.
- Live ERPNext route-guard behavior still needs testing once `FRAPPE_BASE_URL` and profile methods exist.
- Module-specific DocType schemas, filters, action panels, and detail pages remain future phases.

## Next Implementation Phase

Build the first real module slice, starting with correspondence:

- correspondence list model and fixture data
- Frappe adapter for `pksp_erp.api.correspondence.list_letters`
- Persian queue screen with filters, owner/status/due columns, empty/error/forbidden states
- unit tests for parsing and browser tests for the list route
