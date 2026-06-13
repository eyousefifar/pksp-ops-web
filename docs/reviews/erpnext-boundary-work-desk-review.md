# ERPNext Boundary And Work Desk Review

Date: 2026-06-02

## Scope

This review covers the second frontend implementation phase in `pksp-ops-web`: server-only ERPNext/Frappe configuration, the Frappe client wrapper, the ERPNext health route, and the first `platform` work-desk domain/screen.

## Source Alignment

- Backlog Foundation items require a unified platform shell, Persian/RTL/Jalali support, notifications/search groundwork, and shared access boundaries.
- Frappe REST API docs confirm token auth with `Authorization: token api_key:api_secret`, v1 resource APIs under `/api/resource`, and RPC methods under `/api/method`.
- Frappe integration docs confirm v2 document APIs under `/api/v2/document` and v2 RPC under `/api/v2/method`.
- Next.js remains a BFF/work surface; ERPNext remains the backend authority.

## Simplicity Review

- No data-fetching framework or global state manager was added.
- The Frappe client is a small wrapper over `fetch`, with dependency injection for tests.
- The first domain follows the documented shape: `model`, `copy`, `fixtures`, `adapters`, `usecases`, `screens`, and public `index.ts`.
- Fixture data is explicitly marked as `source: "fixture"` and shown as `داده نمونه` so it cannot be mistaken for live ERP data.

## Correctness Review

- `.env.example` documents the required ERPNext server settings.
- Missing ERPNext config produces a safe `not_configured` state instead of crashing the work desk.
- Frappe request paths reject absolute URLs, reducing accidental SSRF-style misuse.
- Frappe list query values are JSON-encoded for fields and filters.
- The health endpoint returns a 503 `not_configured` response until ERPNext is configured.
- `/` renders the work desk; `/design-system` preserves the component foundation preview.

## Security Review

- `server-only` guards env and Frappe client modules in Next.
- Frappe API key/secret are attached only inside the server-side client.
- The health endpoint does not echo credentials or raw exception payloads.
- Frappe error normalization converts failures to Persian UI-safe messages.
- Browser E2E and screenshots use fixture data because no live ERPNext credentials exist in the repo.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Manual/runtime checks:

- `GET /api/erpnext/health` returns HTTP 503 with `status: "not_configured"` when ERPNext is not configured.
- Playwright screenshots inspected:
  - `artifacts/screenshots/work-desk-desktop-full.png`
  - `artifacts/screenshots/work-desk-mobile-full.png`

## Residual Risks

- Live ERPNext auth/session behavior is not implemented yet.
- The custom Frappe method `pksp_erp.api.reports.work_desk` is planned but not implemented in a Frappe app yet.
- The work desk is currently fixture-backed unless ERPNext config and the custom method exist.
- Real permission-filtered dashboard data, notification center, search, and audit events remain future phases.

## Next Implementation Phase

Implement the authenticated session boundary:

- login/logout route group
- secure HttpOnly session storage
- current-user read model
- permission-aware app shell states
- ERPNext-backed work-desk integration test with mocked Frappe responses
