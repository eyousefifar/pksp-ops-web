# Permission Read Model Review

Date: 2026-06-02

## Scope

This review covers the fourth frontend implementation phase in `pksp-ops-web`: current-user profile parsing, role-to-module permission mapping, ERPNext profile adapter, permission-aware shell navigation, and permission-aware work-desk modules.

## Source Alignment

- Foundation backlog requires shared identity, roles, permissions, and a unified platform shell before module workflows.
- The architecture docs require permission-filtered lists, details, reports, search, exports, attachments, and actions.
- ERPNext/Frappe remains the permission authority. Next.js only renders a normalized read model and never decides final workflow permission.

## Simplicity Review

- Permissions are modeled as a small module registry, not a broad policy engine.
- The shell needs only `{ labelFa, href, canRead }`, so it does not depend on the full platform permission union.
- Fixture mode keeps all modules visible to support design/development while clearly showing `داده نمونه`.
- The Frappe adapter expects a future custom method, `pksp_erp.api.auth.current_profile`, but the app remains usable without it.

## Correctness Review

- `System Manager` grants all platform modules.
- Module-specific roles grant only their matching modules.
- ERPNext profile parsing normalizes snake_case API fields to frontend camelCase.
- If live profile fetch fails, current-user state falls back to the sealed session identity with no module access.
- Work-desk modules merge live user access when available.
- Reports is now represented consistently in navigation, permission registry, and visible work-desk module list.

## Security Review

- Module access is display-only guidance in Next.js; future actions still need server-side ERPNext permission enforcement.
- Failed profile fetch does not accidentally grant access.
- No role or permission data is stored in browser local storage.
- Current-user API returns normalized user data and does not expose Frappe `sid` or raw ERPNext payloads.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Visual QA was done against production mode:

- `artifacts/screenshots/permission-work-desk-desktop-full.png`
- `artifacts/screenshots/permission-work-desk-mobile-full.png`

## Residual Risks

- The Frappe method `pksp_erp.api.auth.current_profile` is not implemented in a Frappe app yet.
- Live ERPNext permission tests are still pending because no ERPNext instance is configured in this workspace.
- Route-level guards for configured production environments are not implemented yet.
- Future workflow actions must re-check permissions server-side before writes.

## Next Implementation Phase

Build route guards and first module placeholders:

- configured-environment login requirement
- module placeholder routes for correspondence, documents, tasks, meetings, and reports
- permission-aware empty/forbidden states per route
- mocked Frappe tests for profile fetch and module route access
