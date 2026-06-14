# PKSP Ops Web

Persian RTL Next.js frontend for the PKSP ERP platform.

Backend authority: ERPNext/Frappe. The browser never receives Frappe service credentials.

## Commands

```bash
bun install
bun run dev -- -p 3100
bun run lint
bun run typecheck
bun run test
bun run local-stack:check
bun run build
bun run e2e
```

Playwright E2E uses `http://127.0.0.1:3100` so it does not collide with the public website or other local Next apps.

## Local Development

Use [docs/RUN_PROJECT.md](docs/RUN_PROJECT.md) as the canonical local runbook. It documents the `.env.local` template, required ERPNext Docker containers, local health checks, helper scripts, and troubleshooting.

```bash
bun install
bun run local-stack:check
bun run dev -- -p 3100
NEXTJS_URL=http://127.0.0.1:3100 bun run local-stack:check
```

The frontend is run from this repo. The local ERPNext Docker stack is expected at `http://localhost:8080`.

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

For local development, create an uncommitted `.env.local` as described in [docs/RUN_PROJECT.md](docs/RUN_PROJECT.md).

```bash
FRAPPE_BASE_URL=http://localhost:8080
FRAPPE_API_VERSION=v1
FRAPPE_API_KEY=
FRAPPE_API_SECRET=
```

Keep Frappe credentials server-side only. Browser code must never receive API keys, API secrets, service tokens, or raw Frappe exception payloads.

`AUTH_SESSION_SECRET` seals the local Next.js auth cookie that stores the Frappe user session material. Use a unique value of at least 32 characters in deployed environments.
