# Local ERPNext Docker Setup

> **Compiled from**: Existing `LOCAL_ERPNEXT_DEV.md` + live verification  
> **Date**: 2026-06-10  
> **Status**: ✅ Confirmed running locally

---

## Stack Confirmation (2026-06-10)

```
$ docker ps
NAMES                    IMAGE                     STATUS                PORTS
pksp-erp-frontend-1      frappe/erpnext:v16.21.1   Up 2 days             0.0.0.0:8080->8080/tcp
pksp-erp-backend-1       frappe/erpnext:v16.21.1   Up 2 days
pksp-erp-redis-queue-1   redis:6.2-alpine          Up 4 days             6379/tcp
pksp-erp-redis-cache-1   redis:6.2-alpine          Up 4 days             6379/tcp
pksp-erp-scheduler-1     frappe/erpnext:v16.21.1   Up 2 days
pksp-erp-queue-long-1    frappe/erpnext:v16.21.1   Up 2 days
pksp-erp-queue-short-1   frappe/erpnext:v16.21.1   Up 2 days
pksp-erp-websocket-1     frappe/erpnext:v16.21.1   Up 4 days
pksp-erp-db-1            mariadb:11.8              Up 4 days (healthy)   3306/tcp
```

**ERPNext version**: `v16.21.1`  
**API base URL**: `http://localhost:8080`  
**Health check**:

```bash
$ curl -s http://localhost:8080/api/method/ping
{"message":"pong"}
```

## Prerequisites

- Docker Engine >= 24.0
- Docker Compose >= 2.20
- At least 4 GB RAM available to Docker
- Port `8080` free

## Quick Start

```bash
cd pksp-erp
cp .env.example .env
# Edit .env if needed

docker compose --env-file .env.example -f compose.local.yml config --quiet
docker compose -f compose.local.yml up -d
```

Wait for site creation on first boot:

```bash
docker compose -f compose.local.yml logs -f create-site
```

## Install the PKSP ERP App

```bash
cd pksp-erp
./scripts/install-pksp-app-local.sh
```

This copies the app into the backend container, installs it as an editable package with `--no-deps`, registers it in `apps.txt`, and runs `bench install-app` idempotently.

## Seed E2E User and Sample Document

```bash
cd pksp-erp
./scripts/seed-pksp-documents-local.sh
```

This calls `pksp_erp.setup.seed_local.seed` via `bench execute` to create the e2e user and one sample `PKSP Document` if none exist.

## Run Document Control MVP Local Smoke

```bash
cd pksp-erp
./scripts/smoke-document-control-mvp.sh
```

This logs in as the local e2e user, creates a temporary `PKSP Document`, verifies the core whitelisted Document Control endpoints, then attempts to delete the temporary document.

## Connectivity Check

```bash
./scripts/check-local-stack.sh
```

Optional: also validate the Next.js BFF boundary:

```bash
NEXTJS_URL=http://localhost:3000 ./scripts/check-local-stack.sh
```

## Manual Checks

ERPNext ping:

```bash
curl -s http://localhost:8080/api/method/ping
```

Next.js BFF health (when `pksp-ops-web` is running):

```bash
curl -s http://localhost:3000/api/erpnext/health
```

## Safe Stop / Restart

```bash
# Stop (keeps volumes)
docker compose -f compose.local.yml stop

# Start again
docker compose -f compose.local.yml start
```

## Cleanup (Destructive)

> ⚠️ Destroys data. Use only when starting fresh.

```bash
docker compose -f compose.local.yml down -v
```

Do **not** run `down -v` or `system prune` during normal development.

---

## CRM Module Availability

Since ERPNext `v16.21.1` is running, the standard CRM DocTypes are available:

- `Lead` — `/api/resource/Lead`
- `Opportunity` — `/api/resource/Opportunity`
- `Customer` — `/api/resource/Customer`
- `Contact` — `/api/resource/Contact`
- `Communication` — `/api/resource/Communication`
- `Sales Stage` — `/api/resource/Sales Stage`
- `Lead Source` — `/api/resource/Lead Source`
- `Opportunity Type` — `/api/resource/Opportunity Type`

No custom backend installation is required for the CRM MVP. The Next.js frontend can read/write these DocTypes directly via the Frappe REST API.
