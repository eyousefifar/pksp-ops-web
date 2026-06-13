# Auth Session Boundary Review

Date: 2026-06-02

## Scope

This review covers the third frontend implementation phase in `pksp-ops-web`: Persian login UI, ERPNext password-login boundary, encrypted HttpOnly session cookie, logout action, current-user read model, and shell state for signed-in/signed-out users.

## Source Alignment

- Frappe REST docs say password authentication posts to `/api/method/login` and relies on cookies/session data for later requests.
- Frappe integration docs list `/api/v2/method/login` and `/api/v2/method/logout` for Framework v15 API v2.
- The PKSP architecture keeps ERPNext as the identity/session authority and Next.js as the Persian BFF/work surface.

## Simplicity Review

- No separate auth database, adapter package, OAuth abstraction, or client-side auth store was added.
- The auth boundary is small: `frappe-auth`, sealed session helpers, cookie helpers, login/logout actions, and a login screen.
- Login stays disabled when ERPNext is not configured, which keeps fixture UI honest and avoids fake local authentication.
- Current-user shell state is derived from the server-side sealed session only.

## Correctness Review

- Frappe login posts `{ usr, pwd }` server-side and extracts the returned `sid` cookie.
- After login, the server confirms the user with `frappe.auth.get_logged_user`.
- Frappe user-scoped requests use `Cookie: sid=...` and do not also send service token auth.
- Missing `FRAPPE_BASE_URL` or missing `AUTH_SESSION_SECRET` produces Persian disabled login states.
- Missing session secret does not break production builds; it disables login until the secret is configured.
- `/api/auth/session` returns `{ user: null }` when no auth cookie exists.

## Security Review

- The local auth cookie is `HttpOnly`, `SameSite=Lax`, path-scoped to `/`, and secure in production.
- The Frappe `sid` is sealed with AES-256-GCM before being stored in the browser cookie.
- The sealed cookie value does not contain the raw Frappe session id.
- Weak configured production session secrets are rejected.
- Login errors are returned as Persian UI-safe messages, not raw Frappe payloads or credentials.
- Logout clears the local session first, then attempts remote ERPNext logout.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Additional runtime/visual checks:

- Production screenshots inspected:
  - `artifacts/screenshots/login-desktop-full.png`
  - `artifacts/screenshots/login-mobile-full.png`
  - `artifacts/screenshots/auth-work-desk-desktop-full.png`
  - `artifacts/screenshots/auth-work-desk-mobile-full.png`
- Browser console check on `/login` showed no app errors.

## Residual Risks

- Live ERPNext login was not exercised because no ERPNext instance/credentials are configured in the workspace.
- Role and permission read models are not implemented yet.
- Session refresh/expiry warning UX is not implemented yet.
- CSRF hardening for future state-changing route handlers should be added before real workflow writes.

## Next Implementation Phase

Build the first permission/read-model layer:

- current-user profile adapter from ERPNext
- role/permission summary read model
- app shell permission states
- route-level login requirement for configured ERPNext environments
- mocked Frappe integration tests for successful login and current-user fetch
