# Correspondence List Review

Date: 2026-06-02

## Scope

This review covers the first real module slice in `pksp-ops-web`: the Persian correspondence queue/list route at `/correspondence`.

## Source Alignment

- The backlog identifies correspondence as a first MVP operational surface for letters, referrals, and follow-up.
- ERPNext/Frappe remains the backend authority. The frontend calls the planned custom method `pksp_erp.api.correspondence.list_letters`.
- The route follows the frontend architecture by keeping the Next route thin and placing model, adapter, use case, fixture data, copy, and screen code inside the correspondence domain.

## Simplicity Review

- The route file only maps URL search params into `CorrespondenceListScreen`.
- The domain has one model, one fixture builder, one Frappe adapter, one use case, and one screen.
- The screen uses existing app shell, table, badge, date, input, select, and state primitives.
- No client-side state manager was added. Filters use simple GET query params.
- Fixture fallback keeps frontend work unblocked while the ERPNext method is not ready.

## Correctness Review

- URL filters are normalized before use. Empty strings are dropped and unknown statuses are ignored.
- The Frappe response is parsed with Zod before rendering.
- Fixture filtering covers query, status, and owner.
- The page shows an explicit source badge: `ERPNext` for live data or `داده نمونه` for fallback data.
- Desktop renders a scan-friendly operational table.
- Mobile renders compact cards with status, priority, sender, owner, and due date instead of squeezing a wide table.
- Empty filtered results render a Persian empty state.

## Security Review

- Browser code never calls ERPNext directly.
- Frappe API credentials and sealed session material remain server-only.
- The list route still uses the module route guard, but ERPNext must remain the final authority for real record access.
- Raw Frappe errors are not exposed to the browser. Failed live reads fall back to fixture data for frontend continuity.
- Future write/actions must call server-side use cases and must re-check permissions through ERPNext.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 29 tests
- `bun run build`
- `bun run e2e` - 12 browser tests

Production visual QA was done with Playwright screenshots:

- `artifacts/screenshots/correspondence-list-desktop-full.png`
- `artifacts/screenshots/correspondence-list-mobile-full.png`
- `artifacts/screenshots/correspondence-list-empty-mobile-full.png`

The visual pass also caught a stale production-server/build mismatch where the HTML referenced an old CSS chunk. The server was stopped, the app rebuilt, and the screenshots were recaptured from the current production build.

## Residual Risks

- The ERPNext method `pksp_erp.api.correspondence.list_letters` is not implemented in this repo yet.
- The queue has no detail route, assignment action, approval action, or timeline yet.
- Live ERPNext integration still needs contract tests once the backend method exists.
- Fixture fallback is useful for development, but production policy should decide whether live read failures should show a safe error instead.

## Next Implementation Phase

Build the correspondence detail/action shell:

- detail model and Frappe adapter
- Persian detail route `/correspondence/[name]`
- assignment/status action panel wired through server-side use cases
- audit/timeline section
- unit tests for parsing and action validation
- browser tests for detail view, forbidden state, and action feedback
