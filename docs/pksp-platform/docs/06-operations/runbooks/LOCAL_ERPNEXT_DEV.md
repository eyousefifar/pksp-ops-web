# Local ERPNext Development Runbook

- **Scope**: Local development and integration testing only
- **Date**: 2026-06-05

## Prerequisites

- Docker Engine >= 24.0
- Docker Compose >= 2.20
- At least 4 GB RAM available to Docker
- Port `8080` free (or override `ERPNEXT_PUBLISHED_PORT`)

## Quick start

```bash
cd erpnext-app
cp .env.example .env
# Edit .env if needed

docker compose --env-file .env.example -f compose.local.yml config --quiet
docker compose -f compose.local.yml up -d
```

Wait for site creation on first boot:

```bash
docker compose -f compose.local.yml logs -f create-site
```

## Install the PKSP ERP app

```bash
cd erpnext-app
./scripts/install-pksp-app-local.sh
```

This copies the app into the backend container, installs it as an editable package
with `--no-deps` (to avoid pip churn), registers it in `apps.txt`, and runs
`bench install-app` idempotently.

## Seed e2e user and sample document

```bash
cd erpnext-app
./scripts/seed-pksp-documents-local.sh
```

This calls `pksp_erp.setup.seed_local.seed` via `bench execute` to create the
e2e user and one sample `PKSP Document` if none exist.

## Run Document Control MVP local smoke

After the app is installed and seed data exists, run the local backend API smoke:

```bash
cd erpnext-app
./scripts/smoke-document-control-mvp.sh
```

This logs in as the local e2e user, creates a temporary `PKSP Document`, verifies
the core whitelisted Document Control endpoints, then attempts to delete the
temporary document. It does not remove Docker volumes or reset data.

## Connectivity check

Run the automated check script:

```bash
./scripts/check-local-stack.sh
```

Optional: also validate the Next.js BFF boundary:

```bash
NEXTJS_URL=http://localhost:3000 ./scripts/check-local-stack.sh
```

## Manual checks

ERPNext ping:

```bash
curl -s http://localhost:8080/api/method/ping
```

Next.js BFF health (when `pksp-ops-web` is running):

```bash
curl -s http://localhost:3000/api/erpnext/health
```

## Safe stop / restart

```bash
# Stop (keeps volumes)
docker compose -f compose.local.yml stop

# Start again
docker compose -f compose.local.yml start
```

## Cleanup (destructive)

> ⚠️ Destroys data. Use only when starting fresh.

```bash
docker compose -f compose.local.yml down -v
```

Do **not** run `down -v` or `system prune` during normal development.
