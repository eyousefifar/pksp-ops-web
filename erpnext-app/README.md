# PKSP Local ERPNext Sandbox

A disposable local ERPNext backend for PKSP frontend integration and exploration.

> **Scope**: Local development and integration testing only.
> **Not for production.** Production should use the official Frappe Docker
> `compose.yaml` + overrides, the Easy Install script, or a custom/layered build.
> See `docs/pksp-platform/docs/09-reference/erpnext-frappe/` for saved reference docs.

## What is included

- ERPNext v16.21.1 (pinned)
- MariaDB 11.8 (pinned)
- Redis 6.2-alpine (pinned)
- Frappe backend, frontend (nginx), websocket, queue workers, scheduler
- Named Docker volumes for database, sites, Redis, and logs

## Prerequisites

- Docker Engine >= 24.0
- Docker Compose >= 2.20
- At least 4 GB RAM available to Docker
- Port `8080` free on your host (or override `ERPNEXT_PUBLISHED_PORT`)

## Quick start

1. **Copy environment file:**

   ```bash
   cd erpnext-app
   cp .env.example .env
   # Edit .env if you need to change ports or passwords
   ```

2. **Validate compose syntax:**

   ```bash
   docker compose -f compose.local.yml config
   ```

3. **Start the stack:**

   ```bash
   docker compose -f compose.local.yml up -d
   ```

4. **Wait for site creation** (first boot only, ~3–5 minutes):

   ```bash
   docker compose -f compose.local.yml logs -f create-site
   ```

   Stop following when the `create-site` container exits successfully.

5. **Open ERPNext:**

   - URL: http://localhost:8080
   - Login: `Administrator`
   - Password: `admin` (or whatever you set in `FRAPPE_ADMIN_PASSWORD`)

## Health checks

### Automated stack check

Run the connectivity check script from `pksp-erp`:

```bash
./scripts/check-local-stack.sh
```

This validates:
- Docker Compose syntax for `compose.local.yml`
- Required services are running
- ERPNext `/api/method/ping` responds with `{"message":"pong"}`
- Optionally, Next.js BFF `/api/erpnext/health` if `NEXTJS_URL` is set:
  ```bash
  NEXTJS_URL=http://localhost:3000 ./scripts/check-local-stack.sh
  ```

### Check all services are running

```bash
docker compose -f compose.local.yml ps
```

### Check ERPNext responds

```bash
curl -s http://localhost:8080/api/method/ping | jq .
```

Expected response:

```json
{
  "message": "pong"
}
```

### Check database health

```bash
docker compose -f compose.local.yml exec db healthcheck.sh --connect --innodb_initialized
```

### Check backend logs

```bash
docker compose -f compose.local.yml logs -f backend
```

### Check worker queues

```bash
docker compose -f compose.local.yml logs -f queue-short
docker compose -f compose.local.yml logs -f queue-long
```

## Normal stop / restart

### Stop containers (keeps data in named volumes)

```bash
docker compose -f compose.local.yml stop
```

### Start again

```bash
docker compose -f compose.local.yml start
```

### Restart a single service

```bash
docker compose -f compose.local.yml restart backend
```

## Connecting pksp-ops-web

In `.env.local`:

```bash
FRAPPE_BASE_URL=http://localhost:8080
FRAPPE_API_VERSION=v1
# Token auth is optional for local sandbox; leave empty to test connectivity first.
FRAPPE_API_KEY=
FRAPPE_API_SECRET=
AUTH_SESSION_SECRET=change-me-to-at-least-32-characters-for-local-dev
AUTH_SESSION_COOKIE_NAME=pksp_session
```

Then run the existing health check:

```bash
# run from project root
curl -s http://localhost:3000/api/erpnext/health | jq .
```

Expected response when the local ERPNext sandbox is reachable:

```json
{
  "status": "ok",
  "message": "pong"
}
```

The PKSP dashboard may still show `خطا در اتصال ERPNext` until the PKSP-specific ERPNext DocTypes and whitelisted data methods are installed. Treat `/api/method/ping` and `/api/erpnext/health` as base connectivity checks, not proof that every PKSP application endpoint exists yet.

## Verified local runtime

Verified on 2026-06-05:

- `docker compose --env-file .env.example -f compose.local.yml up -d`
- Site `frontend` created successfully.
- Installed apps inside the site:
  - `frappe 16.20.0`
  - `erpnext 16.21.1`
- ERPNext login page responds at `http://localhost:8080/login`.
- ERPNext base API responds at `http://localhost:8080/api/method/ping`.
- `pksp-ops-web` health route responds with `{"status":"ok","message":"pong"}` when `FRAPPE_BASE_URL=http://localhost:8080`.

## PKSP ERP App (`pksp_erp`)

This directory also contains the source-controlled Frappe custom app `pksp_erp` under `apps/pksp_erp/`.

### What the app provides

- **DocTypes**
  - `PKSP Document` — main document metadata and lifecycle record.
  - `PKSP Document Version` — child table for file versions, scan status, and download links.
- **Read APIs** (whitelisted, permission-aware)
  - `pksp_erp.api.documents.list_documents` — returns a list matching the Next.js `documentsListSchema`.
  - `pksp_erp.api.documents.get_document_detail` — returns a single document matching the Next.js `documentDetailSchema`.
- **Safe defaults** — every response includes empty arrays and conservative capability booleans so the frontend parser never fails.

### App structure

```text
apps/pksp_erp/
  pyproject.toml
  pksp_erp/
    __init__.py
    hooks.py
    modules.txt
    api/
      __init__.py
      documents.py          # whitelisted read methods
      documents_mapping.py  # pure mapping helpers (testable without Frappe)
    pksp_erp/               # Frappe module package (scrubbed from modules.txt)
      __init__.py
      doctype/
        pksp_document/
          pksp_document.json
          pksp_document.py
        pksp_document_version/
          pksp_document_version.json
          pksp_document_version.py
    setup/
      __init__.py
      install.py            # before_install / after_install hooks
      seed_local.py         # idempotent seed method for local dev
    tests/
      test_documents_mapping.py
      test_documents_api.py
```

### Safe install on the local sandbox

> ⚠️ Do **not** run these commands against a production site without review.
> The commands below are safe for the local Docker sandbox because they only
> install the app and run a migration; they do **not** delete volumes or reset data.

1. **Install the app** (from the repo root):

   ```bash
   cd erpnext-app
   ./scripts/install-pksp-app-local.sh
   ```

   This script copies the app into the backend container, installs it as an editable
   package with `--no-deps` (to avoid pip churn), registers it in `apps.txt`, and
   runs `bench install-app` idempotently.

2. **Seed e2e user and a sample document**:

   ```bash
   ./scripts/seed-pksp-documents-local.sh
   ```

   This calls `pksp_erp.setup.seed_local.seed` via `bench execute` to create the
   e2e user and one sample `PKSP Document` if none exist.

3. **Run the Document Control MVP local smoke**:

   ```bash
   ./scripts/smoke-document-control-mvp.sh
   ```

   This logs in as the local e2e user, creates a temporary document, exercises the
   core Document Control whitelisted methods, and attempts to clean up the
   temporary document. It does not remove Docker volumes or reset local data.

4. **Verify the whitelisted methods are registered manually**:

   ```bash
   curl -s 'http://localhost:8080/api/method/pksp_erp.api.documents.list_documents' \
     -H 'Content-Type: application/json' \
     -H 'Authorization: token api_key:api_secret' \
     -d '{}' | jq .
   ```

   If the app is installed correctly, you should receive a valid JSON response
   with `source: "erpnext"`, `generatedAt`, and an empty `documents` array
   (or documents if any exist).

### App scaffold checks (no Docker required)

Run the safe check script from `pksp-erp`:

```bash
./scripts/check-pksp-app.sh
```

This validates:
- DocType JSON syntax
- Python compilation for all app modules
- Backend unit tests (mapping helpers run without a Frappe bench)
- Required app files are present

You can also run checks manually:

```bash
# From erpnext-app/apps/pksp_erp
python3 -m json.tool pksp_erp/pksp_erp/doctype/pksp_document/pksp_document.json >/dev/null
python3 -m compileall pksp_erp
python3 -m unittest discover -s pksp_erp/tests
```

### Next required slice

This slice covers **read-only** methods and the DocType foundation.
Future slices should implement:
- `create_document`
- `upload_version`
- `update_metadata`
- `update_archive_state` / `bulk_update_archive_state`
- `share_document` / `revoke_document_share`
- `add_comment` / `resolve_comment`
- `request_ocr`
- `apply_digital_stamp` / `reverse_digital_stamp`
- Folder, custom view, classification, and form template management

## Backup and restore rehearsal

Run the rehearsal script from `pksp-erp`:

```bash
./scripts/backup-restore-rehearsal.sh
```

This script:

1. **Creates a full backup** of the local site (database + public and private files) using `bench backup --with-files`.
2. **Verifies source data** by checking `pksp_erp` is installed and at least one `PKSP Document` exists.
3. **Finds the latest backup files** in the container's backup directory and verifies non-empty SQL/public/private artifacts when generated.
4. **Creates a temporary rehearsal site** with a unique timestamped name.
5. **Restores the backup** to the rehearsal site, including file archives if present.
6. **Verifies the restored site** by listing `erpnext` and `pksp_erp`, checking restored `PKSP Document` count, and running `frappe.ping`.
7. **Drops the temporary rehearsal site** automatically, even if the script fails or is interrupted.

The original site is never modified or dropped. This is a safe way to prove your local backup pipeline works end-to-end.

### What you need

- The local stack must be running (`docker compose -f compose.local.yml up -d`).
- The script reads the same environment variables as the stack:
  - `FRAPPE_SITE_NAME` (default: `frontend`)
  - `FRAPPE_ADMIN_PASSWORD` (default: `admin`)
  - `MARIADB_ROOT_USERNAME` (default: `root`)
  - `MARIADB_ROOT_PASSWORD` (default: `admin`)
  - `RESTORE_REHEARSAL_SITE` (optional override; must not equal the source site)

Verified on 2026-06-07 against local site `frontend`: backup artifacts included SQL, public files, and private files; restore into a disposable `pksp-restore-<timestamp>` site passed; restored `PKSP Document` count matched the source count (`166`); cleanup left no `pksp-restore-*` site behind.

### Manual backup (without rehearsal)

If you only want to create a backup and keep the files:

```bash
docker compose -f compose.local.yml exec -T backend \
  bench --site frontend backup --with-files
```

Backups are written to `sites/frontend/private/backups/` inside the container (backed by the `sites` Docker volume).

### Manual restore (destructive to target site)

> ⚠️ Restoring overwrites the target site's database. Only run this if you intend to replace the site data.

```bash
# Replace <sql.gz>, <public.tar>, and <private.tar> with actual backup paths
docker compose -f compose.local.yml exec -T backend bench --site frontend restore \
  --db-root-username root \
  --db-root-password <root-password> \
  --with-public-files <public.tar> \
  --with-private-files <private.tar> \
  --force \
  <sql.gz>
```

## Rollback / destructive cleanup

> ⚠️ The commands in this section **destroy data**. Use only when you intend to start fresh.

### Remove containers and named volumes (total data loss)

```bash
docker compose -f compose.local.yml down -v
```

### Remove containers, volumes, AND local images

```bash
docker compose -f compose.local.yml down -v --rmi all
```

### Prune everything (affects ALL Docker projects on this machine)

```bash
docker system prune -a --volumes
```

### Recreate from scratch after a full cleanup

```bash
docker compose -f compose.local.yml down -v
docker compose -f compose.local.yml up -d
docker compose -f compose.local.yml logs -f create-site
```

## Architecture notes

- `compose.local.yml` is derived from the official Frappe Docker `pwd.yml` quick-test pattern.
- `pwd.yml` is designed to be disposable; this file keeps that philosophy.
- For a real staging or production environment, migrate to:
  - `compose.yaml` + `overrides/compose.mariadb.yaml` + `overrides/compose.redis.yaml`
  - or the Easy Install script
  - or a custom/layered build with `apps.json`
- See the saved reference docs in `docs/pksp-platform/docs/09-reference/erpnext-frappe/` for the official guidance.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Port 8080 in use | Change `ERPNEXT_PUBLISHED_PORT` in `.env` |
| Site creation fails | Check `create-site` logs; ensure DB is healthy first |
| Container won't start | Check logs: `docker compose -f compose.local.yml logs <service>` |
| Permission errors on macOS | Ensure Docker Desktop has file-sharing for your home directory |
| Out of disk space | `docker system prune -a --volumes` (destructive to all projects) |

## Saved reference docs

- `docs/pksp-platform/docs/09-reference/erpnext-frappe/frappe-docker-getting-started.md`
- `docs/pksp-platform/docs/09-reference/erpnext-frappe/frappe-docker-choosing-deployment-method.md`
- `docs/pksp-platform/docs/09-reference/erpnext-frappe/frappe-docker-setup-overview.md`
