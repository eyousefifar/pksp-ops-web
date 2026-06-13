# Design System Foundation Review

Date: 2026-06-02

## Scope

This review covers the first frontend implementation phase in `pksp-ops-web`: the Persian RTL Next.js app shell, design tokens, base UI components, Jalali formatting helpers, and the component foundation preview.

## Architecture Check

- The app is separate from the old Django work and treats ERPNext/Frappe as the backend authority.
- The first screen is a usable internal ERP workspace preview, not a marketing landing page.
- Components are intentionally small and local: `app-shell`, `ui`, `lib`, `i18n`, and `styles`.
- Tailwind 4 is driven by CSS variables in `src/styles/tokens.css`, giving the system one source for spacing, control sizes, radius, colors, and shell dimensions.
- Persian RTL is set at the root with `<html lang="fa" dir="rtl">`.
- Dates and currency are formatted through helpers, not inline display logic.

## Simplicity Review

- No state manager was added. The current phase does not need one.
- No data-fetching framework was added. ERPNext integration should come after the BFF/API boundary is designed.
- Radix is only installed for future accessible primitives. The current base components stay native where native controls are enough.
- Button, badge, table, form field, state, timeline, and shell components are small and easy to replace as the real workflows appear.

## Correctness Review

- Layout uses stable shell and control sizes from tokens.
- Mobile keeps the sidebar hidden and lets toolbar/status controls wrap naturally.
- Tables are horizontally scrollable on narrow screens.
- Sample dates are deterministic for screenshot and regression stability.
- Vitest excludes Playwright specs so unit and E2E runners do not conflict.
- Playwright uses fixed port `3100` to avoid local app collisions.

## Security Review

- `poweredByHeader` is disabled.
- No Frappe service credentials are exposed to the browser.
- No direct ERPNext integration is implemented yet; the future backend boundary must keep privileged Frappe calls server-side.
- Environment files are ignored, with `.env.example` reserved for safe public examples.
- User input is currently static preview data. Validation and sanitization should be added at the domain adapter/form schema layer before real ERPNext writes.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Visual QA was done with Playwright full-page screenshots:

- `artifacts/screenshots/design-system-desktop-full.png`
- `artifacts/screenshots/design-system-mobile-full.png`

## Residual Risks

- Real ERPNext data contracts are not implemented yet.
- Authentication, session refresh, RBAC checks, and audit logging are still future phases.
- The current preview proves the UI foundation, not business workflow completeness.
- E2E currently checks only the design foundation page. Future screens need route-level tests, form submit tests, error states, and permission-state tests.

## Next Implementation Phase

Build the frontend domain boundary for ERPNext:

- environment schema and safe config loading
- server-side ERPNext client wrapper
- typed domain adapters with Zod parsing
- auth/session boundary
- first real module shell, starting with workspace/dashboard data
