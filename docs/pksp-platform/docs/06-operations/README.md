# Operations

This directory contains operational procedures for running the PKSP internal ERP platform in development and production.

The backend is **ERPNext / Frappe**, and the frontend is a **Next.js** Persian RTL web application.

## Quick Reference

### Local Setup

See the full local ERPNext runbook for step-by-step instructions:

- [Local ERPNext Development Runbook](runbooks/LOCAL_ERPNEXT_DEV.md)

Quick commands:

```bash
# Start the ERPNext Docker stack
cd erpnext-app
docker compose --env-file .env.example -f compose.local.yml up -d

# Verify the stack
./scripts/check-local-stack.sh

# Start the Next.js BFF (in a separate terminal)
# run from project root
bun run dev
```

### Local Development Checks

```bash
# In pksp-erp: validate compose config
docker compose --env-file .env.example -f compose.local.yml config --quiet

# In pksp-ops-web: run the test suite
bun run test
bun run typecheck
bun run lint
bun run build
```

### Production Health Check

```bash
# ERPNext / Frappe ping
curl -s --max-time 10 https://<your-erpnext-host>/api/method/ping
```

Expected: JSON response containing `"message":"pong"`.

## Contents

| File | Purpose |
|------|---------|
| `secrets-matrix.md` | Environment variables and secrets for all tiers |
| `runbooks/LOCAL_ERPNEXT_DEV.md` | Local ERPNext Docker sandbox startup and connectivity |
| `runbooks/ERPNEXT_PRODUCTION_DEPLOYMENT.md` | ERPNext staging/production deployment paths |
| `runbooks/NEXTJS_DEPLOYMENT.md` | Next.js build, deploy, and health checks |
| `runbooks/BACKUP_RESTORE_ERPNEXT.md` | ERPNext database and file backup/restore |
| `runbooks/CI_SMOKE_CHECKS.md` | CI workflow, PR gates, and live smoke tests |
| `runbooks/PRE_STAGING_RELEASE_GATE.md` | Staging-readiness gate and local helper script |
| `runbooks/STAGING_BRING_UP.md` | Unified operator path from local evidence to staging MVP acceptance |
| `policies/MEDIA_RETENTION.md` | Media file retention and cleanup policy |

## Environment Map

| Resource | Type | URL |
|----------|------|-----|
| ERPNext / Frappe | Production backend | Configured per deployment |
| Next.js BFF | Production frontend | Configured per deployment |

## Key Environment Variables

### ERPNext / Frappe (via Docker Compose)

| Variable | Description |
|----------|-------------|
| `FRAPPE_SITE_NAME` | Frappe site name used inside the container |
| `FRAPPE_ADMIN_PASSWORD` | ERPNext admin user password (login: Administrator) |
| `MARIADB_ROOT_PASSWORD` | MariaDB root password |
| `ERPNEXT_PUBLISHED_PORT` | Published host port for the ERPNext nginx frontend |

### Next.js BFF

| Variable | Description |
|----------|-------------|
| `FRAPPE_BASE_URL` | Base URL for the ERPNext backend |
| `FRAPPE_API_VERSION` | Frappe REST API version |
| `FRAPPE_API_KEY` | Token auth key (optional for local sandbox) |
| `FRAPPE_API_SECRET` | Token auth secret (optional for local sandbox) |
| `AUTH_SESSION_SECRET` | Session signing secret (min 32 chars) |
| `AUTH_SESSION_COOKIE_NAME` | Session cookie name for Next.js auth |

Optional live smoke variables (`PKSP_RUN_LIVE_SMOKE`, `PKSP_LIVE_DOCUMENTS_UPLOAD`, `PKSP_E2E_*`) are available for prepared live ERPNext document tests. Set `PKSP_RUN_LIVE_SMOKE=1` to enable live smoke; set `PKSP_LIVE_DOCUMENTS_UPLOAD=1` to additionally enable upload mutation tests.

## Deployment Notes

- The ERPNext backend runs in Docker containers (Frappe bench, MariaDB, Redis, etc.).
- The Next.js frontend is deployed as a separate Node.js application.
- Both services are configured independently.

Production deployment runbooks exist for both the ERPNext stack and the Next.js frontend. The historical Opsflow Django deployment runbooks (Liara deployment, backup/restore, monitoring, rollback) have been archived for reference:

- [Opsflow Archive 2026-06](../archive/2026-06/README.md)

### Environment Distinction

| Environment | ERPNext | Next.js | Purpose |
|-------------|---------|---------|---------|
| Local dev | `erpnext-app/compose.local.yml` | `bun run dev` | Feature development and integration |
| Staging | `compose.yaml` + overrides | `bun run build && bun run start` | Pre-production validation |
| Production | `compose.yaml` + overrides or Easy Install | `bun run build && bun run start` | Live users |

## Storage Notes

- ERPNext file uploads are persisted via Docker volumes in local development.
- Production storage configuration depends on the target platform (Liara PaaS or self-hosted).
- Business code does not hardcode storage behavior.
