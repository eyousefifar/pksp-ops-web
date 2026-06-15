# Run PKSP Ops Web Locally

This is the local development runbook for `pksp-ops-web`.

Run all commands from this repository root:

```bash
cd /Users/erfanyousefifar/Codes/pksp-ops-web
```

The frontend runs from this repo. The ERPNext/Frappe backend is expected to already be running as the local Docker stack at `http://localhost:8080`. You do not need to `cd` into a backend checkout for the commands below.

## 1. Install Dependencies

```bash
bun install
```

## 2. Configure Local Environment

Create or update `.env.local`. This file is ignored by Git and must not be committed.

```bash
FRAPPE_BASE_URL=http://localhost:8080
FRAPPE_API_VERSION=v1
FRAPPE_API_KEY=
FRAPPE_API_SECRET=

AUTH_SESSION_SECRET=pksp-local-security-session-secret-000000000000
AUTH_SESSION_COOKIE_NAME=pksp_session

# Optional, only for live ERPNext smoke tests.
PKSP_E2E_USER=pksp.e2e@example.com
PKSP_E2E_PASSWORD=replace-with-local-e2e-password
```

Keep `FRAPPE_API_KEY` and `FRAPPE_API_SECRET` empty for the normal local Docker sandbox unless you are intentionally testing token auth.

## 3. Check ERPNext

The local stack should expose ERPNext at `http://localhost:8080`.

Expected Docker containers:

```text
erpnext-app-frontend-1
erpnext-app-backend-1
erpnext-app-db-1
```

Run the health check from this repo:

```bash
bun run local-stack:check
```

Expected result includes:

```text
OK: Docker container running: erpnext-app-frontend-1
OK: Docker container running: erpnext-app-backend-1
OK: Docker container running: erpnext-app-db-1
OK: ERPNext ping at http://localhost:8080
```

You can also check ERPNext directly:

```bash
curl -fsS http://localhost:8080/api/method/ping
```

Expected response:

```json
{"message":"pong"}
```

## 4. Prepare Local ERP Data

These helper scripts are run from this repo. They work against the running Docker backend containers.

```bash
./scripts/install-pksp-app-local.sh
./scripts/seed-pksp-documents-local.sh
bun run local-projects:seed
```

The install helper verifies that `pksp_erp` is installed on the local site. The seed helpers prepare local document and project permissions data used by development and smoke tests.

## 5. Start Next.js

Run the frontend on the standard local development port:

```bash
bun run dev -- -p 3100
```

Open:

```text
http://127.0.0.1:3100
```

With the dev server running, verify the Next.js BFF can reach ERPNext:

```bash
NEXTJS_URL=http://127.0.0.1:3100 bun run local-stack:check
```

Expected result includes:

```text
OK: Next.js ERPNext health at http://127.0.0.1:3100
```

## 6. Useful Checks

Run unit and static checks:

```bash
bun run lint
bun run typecheck
bun run test
```

Run fixture-mode browser smoke without ERPNext:

```bash
bun run e2e:fixture
```

Run the non-mutating live ERPNext health smoke:

```bash
PKSP_E2E_ERPNEXT_HEALTH=1 \
FRAPPE_BASE_URL=http://localhost:8080 \
AUTH_SESSION_SECRET=pksp-local-security-session-secret-000000000000 \
bun run e2e:erpnext-health
```

## Troubleshooting

### Missing Docker Containers

If `bun run local-stack:check` reports a missing container, ERPNext is not running locally. Start the existing local ERPNext Docker stack, then rerun the check from this repo.

To inspect the current containers:

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}\t{{.Status}}'
```

### Port 8080 Is Busy Or Not Responding

ERPNext must answer on `http://localhost:8080`.

Check the listener:

```bash
lsof -nP -iTCP:8080 -sTCP:LISTEN
```

If your ERPNext stack is intentionally on another port, set both `.env.local` and the check command to that URL. Example for port `18080`:

```bash
FRAPPE_BASE_URL=http://localhost:18080
ERPNEXT_URL=http://localhost:18080 bun run local-stack:check
```

### Port 3100 Is Busy

Playwright and local docs expect Next.js on `http://127.0.0.1:3100`.

Check the listener:

```bash
lsof -nP -iTCP:3100 -sTCP:LISTEN
```

Stop the other process or choose a different port for manual development. If you use a different port, pass the same URL to the BFF health check. Example for port `3101`:

```bash
bun run dev -- -p 3101
NEXTJS_URL=http://127.0.0.1:3101 bun run local-stack:check
```

### Missing `FRAPPE_BASE_URL`

If login or ERPNext-backed routes say ERPNext is not configured, make sure `.env.local` contains:

```bash
FRAPPE_BASE_URL=http://localhost:8080
```

Restart `bun run dev -- -p 3100` after changing `.env.local`.

### Missing `AUTH_SESSION_SECRET`

Login/session flows require:

```bash
AUTH_SESSION_SECRET=pksp-local-security-session-secret-000000000000
```

Use a different random value for staging or production. The local value above is only for disposable development.

### Fixture Tests Accidentally Use Live ERPNext

Fixture tests intentionally run without ERPNext. Use the provided script:

```bash
bun run e2e:fixture
```

For ad hoc fixture runs, clear live ERPNext env values inline:

```bash
FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bunx playwright test tests/e2e/documents-fixture-smoke.spec.ts --project=chromium
```

Live ERPNext smoke tests are opt-in through `PKSP_E2E_ERPNEXT_*` or `PKSP_LIVE_DOCUMENTS_*` flags.
