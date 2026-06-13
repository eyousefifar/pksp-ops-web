# PKSP Ops Web

Persian RTL Next.js frontend for the PKSP ERP platform.

Backend authority: ERPNext/Frappe. The browser never receives Frappe service credentials.

## Commands

```bash
bun install
bun run dev
bun run dev -- -p 3100
bun run lint
bun run typecheck
bun run test
bun run local-stack:check
bun run build
bun run e2e
```

Playwright E2E uses `http://127.0.0.1:3100` so it does not collide with the public website or other local Next apps.

## Local ERPNext Helpers

The local ERPNext Docker stack is expected at `http://localhost:8080`, with the Next.js dev server commonly running on `http://127.0.0.1:3100`.

```bash
# ERPNext Docker health, plus optional Next.js BFF health
NEXTJS_URL=http://127.0.0.1:3100 bun run local-stack:check

# Compatibility wrappers for the backend repo runbooks
./scripts/install-pksp-app-local.sh
./scripts/seed-pksp-documents-local.sh

# Ensure the local E2E user can exercise Project/Task/Timesheet screens
bun run local-projects:seed
```

`install-pksp-app-local.sh`, `seed-pksp-documents-local.sh`, and `seed-pksp-projects-local.sh` delegate to a sibling `../pksp-erp` checkout when present. If this frontend repo is being used against an already-running local Docker site, the install helper verifies that `pksp_erp` is installed, the document seed helper calls the installed app's local seed method, and the project helper idempotently grants the configured E2E user the ERPNext `Projects User` role.

## Current Scope

This app is currently in ERP frontend foundation mode:

- Persian RTL root layout
- Tailwind design tokens
- app shell primitives
- base UI components
- Jalali/date and digit helpers
- server-only ERPNext/Frappe runtime config
- Frappe REST/RPC client wrapper
- encrypted HttpOnly auth session cookie
- ERPNext login/logout boundary
- ERPNext current-profile adapter
- role-to-module permission read model
- first platform work-desk domain and screen
- guarded module placeholder routes
- first correspondence queue/list slice with Persian filters
- first documents metadata/library list slice with Persian filters
- first documents detail/version/upload-download boundary slice
- first documents metadata edit and ERPNext contract slice
- document download proxy hardening slice
- unit and browser tests

The design-system preview remains available at `/design-system`.

Current module entry routes:

- `/correspondence` - correspondence queue/list, currently fixture-backed until ERPNext method wiring is available
- `/documents` - document metadata/library list, live ERPNext-backed with create, upload, list, detail, metadata edit, version control, share, comments, archive, bulk tags, and export
- `/tasks`
- `/meetings`
- `/reports`

## ERPNext Server Config

Copy `.env.example` to `.env` for local development when an ERPNext instance is ready.

```bash
FRAPPE_BASE_URL=https://erp.example.com
FRAPPE_API_VERSION=v1
FRAPPE_API_KEY=
FRAPPE_API_SECRET=
```

Keep Frappe credentials server-side only. Browser code must never receive API keys, API secrets, service tokens, or raw Frappe exception payloads.

`AUTH_SESSION_SECRET` seals the local Next.js auth cookie that stores the Frappe user session material. Use a unique value of at least 32 characters in deployed environments.
