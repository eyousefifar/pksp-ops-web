# PKSP MVP Staging Bring-Up Runbook

- **Scope**: End-to-end staging environment provisioning and validation for the Document Control MVP
- **Audience**: Operators, SREs, release engineers
- **Date**: 2026-06-08
- **Status**: Operator-ready; staging environment not yet provisioned

> **Goal**: Bring up a fully functional, acceptance-ready PKSP staging environment from a verified repository state. This runbook is the single source of truth for operators. If a step fails, stop, fix the blocker, and resume from the failed step. Do not skip steps.

---

## 1. Prerequisites

Before starting, confirm the following are available:

| # | Requirement | How to Verify |
|---|-------------|---------------|
| 1.1 | You have `git`, `bash`, `docker` (v23+), `bun` (v1.2+), `python3`, and `jq` on your workstation. | `git --version && bash --version && docker --version && bun --version && python3 --version && jq --version` |
| 1.2 | You have SSH / terminal access to the target staging host or platform console (Liara, AWS, etc.). | Log in successfully. |
| 1.3 | The target staging host meets ERPNext minimums: **4 GB RAM, 2 vCPU, 20 GB disk**. | `free -h && nproc && df -h` on target host |
| 1.4 | DNS records exist for:<br>- `erp-staging.pkspco.com`<br>- `ops-staging.pkspco.com` | `dig +short erp-staging.pkspco.com` returns the target IP. |
| 1.5 | TLS certificates are provisioned for both domains (Let's Encrypt, platform-managed, or manually installed). | Browser shows valid HTTPS when a placeholder service is running on the host. |
| 1.6 | A secret manager or platform env UI is available (Liara secrets, HashiCorp Vault, AWS Secrets Manager, etc.). | You can create key/value entries. |
| 1.7 | A container registry is accessible and you have `docker login` credentials. | `docker login <registry>` succeeds. |
| 1.8 | This repository is cloned and you are on the commit intended for staging. | `git log --oneline -1` matches the release tag or commit hash. |

---

## 2. Pre-Staging Gate Confirmation

The repository must pass the local pre-staging gate before any staging work begins. Run this on your workstation from the repo root.

```bash
./scripts/pksp-pre-staging-gate.sh
```

**Expected result**: exits `0` with all checks passing.

**If it fails**: Fix the issue locally (syntax errors, missing docs, failing tests) and re-run until it passes. Do not proceed to infrastructure provisioning until this gate is green.

**Evidence to attach**: Screenshot or terminal capture showing `Pre-staging gate passed.`

---

## 3. Infrastructure Provisioning

Provision the following resources on your target platform. This runbook does not automate provisioning; treat this as an operator checklist.

### 3.1 Staging Host / Compute

| Resource | Spec / Notes |
|----------|-------------|
| Server / VM | 2 vCPU, 4 GB RAM, 20 GB disk minimum |
| OS | Ubuntu 22.04 LTS or equivalent |
| Docker Engine | v23+ with BuildKit enabled |
| Docker Compose | v2.20+ |

### 3.2 Managed Services (or Docker Compose equivalents)

| Service | Version | Notes |
|---------|---------|-------|
| MariaDB | 10.6+ | Create database and a dedicated user for Frappe |
| Redis | 6.2+ | Two logical databases or instances: cache + queue |
| Object storage (optional for staging) | S3-compatible | For file backups; strongly recommended |

### 3.3 Network & TLS

| Task | Verification |
|------|------------|
| Reverse proxy (nginx, Envoy, or cloud LB) routes `erp-staging.pkspco.com` to ERPNext frontend service port `8080`. | `curl -I https://erp-staging.pkspco.com` returns `200` or `302` after ERPNext is deployed. |
| Reverse proxy routes `ops-staging.pkspco.com` to Next.js app port `3000`. | `curl -I https://ops-staging.pkspco.com` returns `200` after Next.js is deployed. |
| Backend port `8000` and websocket port `9000` are **not** exposed to the public internet. | `nmap -p 8000,9000 erp-staging.pkspco.com` shows `filtered` or `closed`. |
| Proxy forwards `X-Forwarded-For`, `X-Forwarded-Proto`, and `Host` headers. | Review proxy config snippet. |

### 3.4 Backup Storage

| Task | Verification |
|------|------------|
| Create a dedicated backup bucket / path on object storage. | Write a test file and read it back. |
| Backup credentials are stored in the secret manager. | Confirm `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are populated. |

---

## 4. Secrets Provisioning

Copy the staging env templates into your secret manager and replace **every** `__SET_IN_SECRET_MANAGER__` placeholder with real values.

### 4.1 Templates to Copy

| Template File | Secret Manager Key Prefix | Purpose |
|---------------|--------------------------|---------|
| `deploy/staging/erpnext.env.example` | `ERPNext staging env` | Frappe / ERPNext runtime variables |
| `deploy/staging/nextjs.env.example` | `Next.js staging env` | BFF runtime variables |
| `deploy/staging/live-smoke.env.example` | `Live smoke staging env` | E2E opt-in flags and test credentials |
| `deploy/staging/permission-evidence.env.example` | `Permission evidence staging env` | Cross-user permission test accounts (optional for bring-up; required before pilot) |

### 4.2 Critical Values to Generate

| Variable | Requirement | Example Generation |
|----------|-------------|-------------------|
| `FRAPPE_ADMIN_PASSWORD` | Strong, unique per environment | `openssl rand -base64 32` |
| `MARIADB_ROOT_PASSWORD` | Strong, unique per environment | `openssl rand -base64 32` |
| `MYSQL_ROOT_PASSWORD` | Same as `MARIADB_ROOT_PASSWORD` | Copy from above |
| `AUTH_SESSION_SECRET` | >= 32 random characters | `openssl rand -hex 32` |
| `FRAPPE_API_KEY` / `FRAPPE_API_SECRET` | Generated inside ERPNext after site creation | See step 5.6 |

> **Security rule**: Never commit real values to the repository. Never paste secrets into Slack, email, ticketing systems, or shell history. Use your secret manager's native sharing if needed.

### 4.3 Validation

After populating secrets, validate the real env files with:

```bash
PKSP_STAGING_SEAL_STRICT=1 \
  PKSP_STAGING_REAL_ENV_ERPNEXT=./path/to/erpnext.env \
  PKSP_STAGING_REAL_ENV_NEXTJS=./path/to/nextjs.env \
  PKSP_STAGING_REAL_ENV_LIVE_SMOKE=./path/to/live-smoke.env \
  PKSP_ERPNEXT_APPS_JSON=./path/to/apps.resolved.json \
  ./scripts/pksp-staging-seal-check.sh
```

**Expected result**: exits `0`. If it fails, review the specific missing or placeholder variables printed in the output.

### 4.4 Staging Inputs Doctor (Optional but Recommended)

Before starting infrastructure provisioning, run the secret-safe inputs doctor to get a consolidated diagnostic of all staging inputs:

```bash
PKSP_STAGING_INPUTS_DOCTOR_STRICT=1 \
  PKSP_STAGING_REAL_ENV_ERPNEXT=./path/to/erpnext.env \
  PKSP_STAGING_REAL_ENV_NEXTJS=./path/to/nextjs.env \
  PKSP_STAGING_REAL_ENV_LIVE_SMOKE=./path/to/live-smoke.env \
  PKSP_STAGING_REAL_ENV_PERMISSION_EVIDENCE=./path/to/permission-evidence.env \
  PKSP_ERPNEXT_APPS_JSON=./path/to/apps.resolved.json \
  PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
  ./scripts/pksp-staging-inputs-doctor.sh
```

**Expected result**: `READY` or `READY_WITH_WARNINGS`. If `NOT_READY`, resolve all FAIL items before proceeding.

The doctor writes a timestamped evidence bundle to `.pksp-evidence/staging-inputs-doctor/<timestamp>/` containing:
- `diagnosis-report.md` — full input status table (no secret values)
- `next-actions.md` — exact remediation steps
- `summary.json` — machine-readable results

---

## 5. ERPNext Backend Deployment

### 5.1 Publish `pksp_erp` App Source

The custom app must be available as a standalone Git repository before the ERPNext image can be built.

1. Generate the app source handoff (proves the local source is clean and buildable):

   ```bash
   ./scripts/pksp-erpnext-app-source-handoff.sh
   ```

2. Publish the `pksp_erp` source to a standalone Git repository (e.g., GitHub, GitLab, or your private Git host). The repository root must contain `pyproject.toml` and the `pksp_erp/` package.

3. Generate the resolved apps manifest with the real Git URL:

   ```bash
   PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
   PKSP_ERP_APP_GIT_BRANCH=main \
   PKSP_VALIDATE_REMOTE_APP_SOURCE=1 \
     ./scripts/pksp-erpnext-app-source-handoff.sh
   ```

   This produces `apps.resolved.json` in the evidence directory.

4. Capture publish evidence:

   ```bash
   PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
   PKSP_ERP_APP_GIT_BRANCH=main \
   PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
     ./scripts/pksp-erpnext-app-source-publish-evidence.sh
   ```

   A successful real-URL run writes `operator-export.env` and
   `operator-next-commands.md` in the evidence bundle. Source the export file to
   reuse the generated `apps.resolved.json` path:

   ```bash
   set -a
   . .pksp-evidence/erpnext-app-source-publish/<timestamp>/operator-export.env
   set +a
   ```

### 5.2 Build the ERPNext Image

Use BuildKit secrets. Do **not** pass `apps.json` via `--build-arg`.

```bash
# Clone Frappe Docker if you haven't already
git clone https://github.com/frappe/frappe_docker.git /path/to/frappe_docker

# Build
cd /path/to/frappe_docker
DOCKER_BUILDKIT=1 docker build \
  --build-arg=FRAPPE_PATH=https://github.com/frappe/frappe \
  --build-arg=FRAPPE_BRANCH=version-16 \
  --secret=id=apps_json,src=/path/to/apps.resolved.json \
  --tag=pksp/erpnext:staging \
  --file=images/layered/Containerfile .
```

**Validation**:

```bash
PKSP_BUILD_ERPNEXT_IMAGE=1 \
PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
PKSP_ERPNEXT_APPS_JSON="${PKSP_ERPNEXT_APPS_JSON}" \
PKSP_ERPNEXT_IMAGE_TAG=pksp/erpnext:staging \
  ./scripts/pksp-erpnext-backend-staging-check.sh
```

### 5.3 Push the Image to Registry

```bash
docker tag pksp/erpnext:staging <registry>/pksp/erpnext:staging
docker push <registry>/pksp/erpnext:staging
```

Record the pushed digest:

```bash
docker inspect --format='{{index .RepoDigests 0}}' <registry>/pksp/erpnext:staging
```

Attach this digest to the deployment log.

### 5.4 Deploy ERPNext on the Staging Host

Use the official Frappe Docker `compose.yaml` + overrides. Do **not** use `erpnext-app/compose.local.yml`.

```bash
# On the staging host
mkdir -p ~/pksp-staging && cd ~/pksp-staging

# Copy compose and overrides from frappe_docker
cp /path/to/frappe_docker/compose.yaml .
cp /path/to/frappe_docker/overrides/compose.mariadb.yaml .
cp /path/to/frappe_docker/overrides/compose.redis.yaml .

# Create a host-local .env file from secret-manager output.
# Keep file mode restricted and do not commit or share this file.
umask 077
cp /secure/path/from-secret-manager/erpnext.env .env

# Confirm only variable names, never values:
cut -d= -f1 .env
```

Expected variable names include:

```dotenv
FRAPPE_SITE_NAME=frontend
FRAPPE_ADMIN_PASSWORD=...
DB_HOST=db
DB_PORT=3306
MARIADB_ROOT_PASSWORD=...
MYSQL_ROOT_PASSWORD=...
REDIS_CACHE=redis-cache:6379
REDIS_QUEUE=redis-queue:6379
SOCKETIO_PORT=9000
```

If using managed DB / Redis, replace `DB_HOST`, `DB_PORT`, and `REDIS_*` in the secret-managed source file before deployment.

```bash
# Pull and start
docker compose -f compose.yaml \
  -f overrides/compose.mariadb.yaml \
  -f overrides/compose.redis.yaml \
  up -d
```

Wait for services to be healthy:

```bash
docker compose ps
```

### 5.5 Create the Site and Install Apps

```bash
docker compose exec backend bench new-site frontend \
  --mariadb-user-host-login-scope='%' \
  --admin-password=<FRAPPE_ADMIN_PASSWORD> \
  --db-root-username=root \
  --db-root-password=<MARIADB_ROOT_PASSWORD> \
  --install-app erpnext \
  --install-app pksp_erp \
  --set-default
```

Wait for the command to complete, usually 3-5 minutes.

### 5.6 Generate Frappe API Token for Next.js BFF

1. Log in to ERPNext desk as `Administrator`.
2. Navigate to **User > Administrator > API Access**.
3. Generate an API key and secret.
4. Copy these into the Next.js staging env in the secret manager as `FRAPPE_API_KEY` and `FRAPPE_API_SECRET`.

### 5.7 Verify ERPNext Health

```bash
curl -s https://erp-staging.pkspco.com/api/method/ping | jq .
```

**Expected**:

```json
{"message": "pong"}
```

```bash
curl -s https://erp-staging.pkspco.com/api/method/pksp_erp.api.documents.list_documents \
  -H 'Authorization: token <FRAPPE_API_KEY>:<FRAPPE_API_SECRET>' \
  -H 'Content-Type: application/json' \
  -d '{}' | jq .
```

**Expected**: Valid JSON with `source: "erpnext"` and a `documents` array.

---

## 6. Next.js Frontend Deployment

### 6.1 Build the Next.js Image

On your workstation or CI runner:

```bash
PKSP_BUILD_NEXTJS_IMAGE=1 PKSP_RUN_NEXTJS_CONTAINER_SMOKE=1 \
  ./scripts/pksp-nextjs-container-check.sh
```

This builds `pksp-ops-web:staging` and smoke-tests the `/login` page locally.

### 6.2 Push the Image to Registry

```bash
docker tag pksp-ops-web:staging <registry>/pksp/pksp-ops-web:staging
docker push <registry>/pksp/pksp-ops-web:staging
```

Record the pushed digest:

```bash
docker inspect --format='{{index .RepoDigests 0}}' <registry>/pksp/pksp-ops-web:staging
```

Capture publish evidence:

```bash
PKSP_PUSH_NEXTJS_IMAGE=1 \
PKSP_NEXTJS_IMAGE_TAG=pksp-ops-web:staging \
PKSP_NEXTJS_REGISTRY_IMAGE=<registry>/pksp/pksp-ops-web:staging \
  ./scripts/pksp-nextjs-image-publish-evidence.sh
```

### 6.3 Deploy Next.js on the Staging Host

Option A: Docker Compose (if co-located with ERPNext):

```bash
# On the staging host
# Create a restricted env file from secret-manager output.
umask 077
cp /secure/path/from-secret-manager/nextjs.env ~/pksp-staging/nextjs.env

# Confirm only variable names, never values:
cut -d= -f1 ~/pksp-staging/nextjs.env
```

Expected variable names include:

```dotenv
FRAPPE_BASE_URL=https://erp-staging.pkspco.com
FRAPPE_API_VERSION=v1
FRAPPE_API_KEY=...
FRAPPE_API_SECRET=...
AUTH_SESSION_SECRET=...
AUTH_SESSION_COOKIE_NAME=pksp_session
NODE_ENV=production
PORT=3000
```

```bash
# Use the provided local validation compose as a template
cp deploy/staging/compose.nextjs.yml ~/pksp-staging/compose.nextjs.yml
# Edit the compose file to use the registry image and the env file above.

cd ~/pksp-staging
docker compose -f compose.nextjs.yml up -d
```

Option B: Platform-native container service (Liara, AWS ECS, etc.):

- Pull `<registry>/pksp/pksp-ops-web:staging`.
- Inject environment variables from the secret manager.
- Expose port `3000` to the reverse proxy.

### 6.4 Verify Next.js Health

```bash
curl -s https://ops-staging.pkspco.com/api/erpnext/health | jq .
```

**Expected**:

```json
{"status": "ok", "message": "pong"}
```

Verify the login page loads in Persian RTL:

```bash
curl -s https://ops-staging.pkspco.com/login | grep -o 'dir="rtl"'
```

**Expected**: `dir="rtl"` is present.

---

## 7. Post-Deployment Verification

Run the following checks in order. Any failure is a blocker.

### 7.1 ERPNext Verification

| # | Check | Command | Expected |
|---|-------|---------|----------|
| 7.1.1 | Liveness | `curl -s https://erp-staging.pkspco.com/api/method/ping` | `{"message":"pong"}` |
| 7.1.2 | App readiness | `curl -s https://erp-staging.pkspco.com/api/method/pksp_erp.api.documents.list_documents -H 'Authorization: token ...' -d '{}'` | JSON with `source: "erpnext"` |
| 7.1.3 | Admin login | Browser login to `https://erp-staging.pkspco.com/login` | Desk loads |
| 7.1.4 | Installed apps | Desk > About > Installed Applications | `erpnext` and `pksp_erp` listed |
| 7.1.5 | DocType exists | Desk > DocType > PKSP Document | Fields match MVP scope |

### 7.2 Next.js Verification

| # | Check | Command | Expected |
|---|-------|---------|----------|
| 7.2.1 | BFF health | `curl -s https://ops-staging.pkspco.com/api/erpnext/health` | `{"status":"ok","message":"pong"}` |
| 7.2.2 | Persian RTL | `curl -s https://ops-staging.pkspco.com/login \| grep 'dir="rtl"'` | Match found |
| 7.2.3 | No secret leaks | `curl -s https://ops-staging.pkspco.com/login \| grep -iE 'api_secret\|session_secret'` | No matches |
| 7.2.4 | Font loads | Browser DevTools Network tab on `/login` | `Vazirmatn` returns `200` |

### 7.3 End-to-End Smoke Tests

Export the live smoke environment variables from your secret manager, then run:

```bash
# run from project root
export PKSP_RUN_LIVE_SMOKE=1
export FRAPPE_BASE_URL=https://erp-staging.pkspco.com
export FRAPPE_API_KEY=<from-secret-manager>
export FRAPPE_API_SECRET=<from-secret-manager>
export AUTH_SESSION_SECRET=<from-secret-manager>
export PKSP_E2E_USER=<from-secret-manager>
export PKSP_E2E_PASSWORD=<from-secret-manager>

# Run the full non-upload matrix
bun run e2e:erpnext-health
bun run e2e:erpnext-documents-read
bun run e2e:erpnext-document-create
bun run e2e:erpnext-document-metadata-edit
bun run e2e:erpnext-document-share-revoke
bun run e2e:erpnext-document-version-restore
bun run e2e:erpnext-document-workflow-controls
bun run e2e:erpnext-document-exports
bun run e2e:erpnext-document-bulk-tags
bun run e2e:erpnext-document-bulk-archive
bun run e2e:erpnext-document-retention-disposal
bun run e2e:erpnext-document-comments
```

**Expected**: Every command exits `0`.

Optional upload mutation (additional gate):

```bash
export PKSP_LIVE_DOCUMENTS_UPLOAD=1
export PKSP_E2E_DOCUMENT_NAME=<existing-doc-name>
export PKSP_E2E_UPLOAD_FILE_NAME=<path-to-test-file>
bun run e2e:live-documents
```

---

## 8. Backup / Restore Rehearsal

Run a full backup and restore on a disposable staging site to prove the pipeline works.

### 8.1 Create a Backup

On the staging host:

```bash
cd ~/pksp-staging
docker compose exec -T backend bench --site frontend backup --with-files
```

Copy backup artifacts to external storage:

```bash
BACKUP_TS=$(date +%Y%m%d-%H%M%S)
mkdir -p ./backups/${BACKUP_TS}
docker compose cp backend:/home/frappe/frappe-bench/sites/frontend/private/backups/ ./backups/${BACKUP_TS}/
ls -lah ./backups/${BACKUP_TS}/
```

Verify the backup contains:
- One `.sql.gz` file
- One `-public-files.tar` file
- One `-private-files.tar` file

### 8.2 Restore to a Disposable Site

```bash
cd ~/pksp-staging

# Create a temporary site
docker compose exec backend bench new-site pksp-restore-test \
  --mariadb-user-host-login-scope='%' \
  --admin-password=<FRAPPE_ADMIN_PASSWORD> \
  --db-root-username=root \
  --db-root-password=<MARIADB_ROOT_PASSWORD>

# Restore
docker compose exec -T backend bench --site pksp-restore-test restore \
  --db-root-username root \
  --db-root-password <MARIADB_ROOT_PASSWORD> \
  --with-public-files /home/frappe/frappe-bench/sites/frontend/private/backups/<public-files>.tar \
  --with-private-files /home/frappe/frappe-bench/sites/frontend/private/backups/<private-files>.tar \
  --force \
  /home/frappe/frappe-bench/sites/frontend/private/backups/<backup>.sql.gz

# Verify
docker compose exec backend bench --site pksp-restore-test list-apps
docker compose exec backend bench --site pksp-restore-test execute frappe.ping

# Drop the disposable site
docker compose exec backend bench drop-site pksp-restore-test \
  --db-root-username root \
  --db-root-password <MARIADB_ROOT_PASSWORD> \
  --force
```

**Evidence to attach**: Backup file listing, restore command output, `list-apps` and `frappe.ping` output.

---

## 9. MVP Acceptance Execution

Run the acceptance checklist on staging and record evidence for every item.

```bash
# From the repo root on your workstation
./scripts/pksp-mvp-acceptance-evidence.sh
```

Optional strict mode (includes live smoke, backup/restore, and image build checks):

```bash
PKSP_ACCEPTANCE_RUN_STRICT_SEAL=1 \
PKSP_ACCEPTANCE_RUN_LIVE_SMOKE=1 \
PKSP_ACCEPTANCE_RUN_BACKUP_RESTORE=1 \
PKSP_ACCEPTANCE_BUILD_NEXTJS_IMAGE=1 \
PKSP_ACCEPTANCE_BUILD_ERPNEXT_IMAGE=1 \
  ./scripts/pksp-mvp-acceptance-evidence.sh
```

Review the generated evidence bundle at `.pksp-evidence/mvp-acceptance/<timestamp>/`. Attach the `SUMMARY.md`, `evidence-report.md`, and `remaining-blockers.md` to the release ticket.

After automated evidence, complete the manual sections of the [MVP Acceptance Checklist](../../07-pilot-and-roadmap/mvp-acceptance-checklist.md) with screenshots and sign-offs.

---

## 10. Permission Evidence (Pre-Pilot)

Before business users access staging, run cross-user permission checks to verify access controls.

When the local Docker stack is running, you can also run the local permission evidence runner with opt-in seeded ERPNext evidence:

```bash
# Default dry-run (fixture-mode UI only)
./scripts/pksp-local-permission-evidence.sh

# Opt-in seeded ERPNext path against local Next.js
PKSP_RUN_LOCAL_PERMISSION_EVIDENCE=1 \
  PKSP_PERMISSION_USER_A_PASSWORD='<set-me>' \
  PKSP_PERMISSION_USER_B_PASSWORD='<set-me>' \
  PKSP_PERMISSION_VIEW_ONLY_USER_PASSWORD='<set-me>' \
  PKSP_PERMISSION_UNAUTHORIZED_USER_PASSWORD='<set-me>' \
    ./scripts/pksp-local-permission-evidence.sh
```

### 10.1 Seed Permission Fixtures

Use the fixture seeder to idempotently create the required test accounts and documents. This is safer than manual desk entry because it enforces role constraints and never commits real passwords.

```bash
# From the repo root, with the local Docker stack running
PKSP_PERMISSION_USER_A_EMAIL=user-a@staging.example.com \
PKSP_PERMISSION_USER_A_PASSWORD='<set-me>' \
PKSP_PERMISSION_USER_B_EMAIL=user-b@staging.example.com \
PKSP_PERMISSION_USER_B_PASSWORD='<set-me>' \
PKSP_PERMISSION_VIEW_ONLY_USER_EMAIL=viewer@staging.example.com \
PKSP_PERMISSION_VIEW_ONLY_USER_PASSWORD='<set-me>' \
PKSP_PERMISSION_UNAUTHORIZED_USER_EMAIL=unauth@staging.example.com \
PKSP_PERMISSION_UNAUTHORIZED_USER_PASSWORD='<set-me>' \
  ./erpnext-app/scripts/seed-staging-permission-evidence.sh
```

The seeder creates or updates:
- **User A** (`PKSP Document User` only)
- **User B** (`PKSP Document User` only)
- **Viewer** (`PKSP Document User` only)
- **Unauthorized** (enabled, no PKSP document role)

And six fixture groups:
- Private draft owned by User B
- B-only shared draft that User A cannot download
- Share/revoke document owned by User A
- Draft editable document with a read-only share for the viewer
- Archivable document owned by User B
- Three mixed-permission bulk documents

**Safety**: the seeder refuses to run if any evidence user already has `System Manager` or `PKSP Document Manager`, unless you explicitly pass `PKSP_PERMISSION_SEED_REMOVE_BYPASS_ROLES=1`. It also refuses to continue if any password is missing.

After seeding, copy the printed fixture document names into your secret manager or env file:

```bash
export PKSP_PERMISSION_FIXTURE_DOC_PRIVATE_B=<printed-name>
export PKSP_PERMISSION_FIXTURE_DOC_SHARED_B=<printed-name>
export PKSP_PERMISSION_FIXTURE_DOC_REVOKE=<printed-name>
export PKSP_PERMISSION_FIXTURE_DOC_EDITABLE=<printed-name>
export PKSP_PERMISSION_FIXTURE_DOC_ARCHIVABLE=<printed-name>
export PKSP_PERMISSION_FIXTURE_DOC_BULK_MIXED=<printed-names>
```

### 10.2 Run the Permission Evidence Runner

```bash
PKSP_RUN_STAGING_PERMISSION_EVIDENCE=1 \
PKSP_PERMISSION_EVIDENCE_BASE_URL=https://ops-staging.pkspco.com \
PKSP_PERMISSION_USER_A_EMAIL=user-a@staging.example.com \
PKSP_PERMISSION_USER_A_PASSWORD=<password> \
PKSP_PERMISSION_USER_B_EMAIL=user-b@staging.example.com \
PKSP_PERMISSION_USER_B_PASSWORD=<password> \
PKSP_PERMISSION_VIEW_ONLY_USER_EMAIL=viewer@staging.example.com \
PKSP_PERMISSION_VIEW_ONLY_USER_PASSWORD=<password> \
PKSP_PERMISSION_UNAUTHORIZED_USER_EMAIL=unauth@staging.example.com \
PKSP_PERMISSION_UNAUTHORIZED_USER_PASSWORD=<password> \
PKSP_PERMISSION_FIXTURE_DOC_PRIVATE_B=<printed-name> \
PKSP_PERMISSION_FIXTURE_DOC_SHARED_B=<printed-name> \
PKSP_PERMISSION_FIXTURE_DOC_REVOKE=<printed-name> \
PKSP_PERMISSION_FIXTURE_DOC_EDITABLE=<printed-name> \
PKSP_PERMISSION_FIXTURE_DOC_ARCHIVABLE=<printed-name> \
PKSP_PERMISSION_FIXTURE_DOC_BULK_MIXED=<printed-names> \
  ./scripts/pksp-staging-permission-evidence.sh
```

**Evidence to attach**: `.pksp-evidence/staging-permission/<timestamp>/` bundle.

---

## 11. Staging Seal & Handoff

After all checks pass, capture the final staging handoff bundle:

```bash
./scripts/pksp-staging-handoff-bundle.sh
```

In strict mode (fails if required evidence is missing):

```bash
PKSP_STAGING_HANDOFF_STRICT=1 ./scripts/pksp-staging-handoff-bundle.sh
```

Attach the generated `.pksp-evidence/staging-handoff/<timestamp>/` directory to the deployment record. This bundle is safe to share: it contains no secrets, no real `.env` files, and no raw logs.

Then capture the operator-readable MVP readiness report:

```bash
./scripts/pksp-mvp-readiness-evidence.sh
```

Attach `.pksp-evidence/mvp-readiness/<timestamp>/` alongside the handoff bundle. Use `next-actions.md` as the exact command sequence for any remaining staging or pilot blockers.

---

## 12. Rollback Procedures

### 12.1 ERPNext Rollback

1. Stop current containers: `docker compose down`
2. Restore the last known-good database and file backup (see [Backup and Restore Runbook](BACKUP_RESTORE_ERPNEXT.md)).
3. Start the previous image tag: `docker compose up -d`
4. Verify health checks.

### 12.2 Next.js Rollback

1. Stop the current Next.js container or deployment.
2. Start the previous known-good image tag.
3. Verify `/api/erpnext/health` and `/login`.

### 12.3 Emergency Full Reset

> **Destructive**: This destroys all staging data. Use only when staging is fully disposable.

```bash
cd ~/pksp-staging
docker compose down -v
# Re-run steps 5.4 through 7 from this runbook.
```

---

## 13. Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| `docker compose up` fails with port conflict | Another service uses port `8080` or `3000`. | Change published ports in `.env` or stop the conflicting service. |
| Site creation hangs at `create-site` | MariaDB is not ready or unhealthy. | Check `docker compose logs db`; ensure DB is fully initialized before creating site. |
| `curl /api/method/ping` returns `502` | Reverse proxy cannot reach ERPNext frontend. | Verify ERPNext containers are running and the proxy upstream points to the correct internal host/port. |
| Next.js `/api/erpnext/health` returns `500` | `FRAPPE_BASE_URL` is unreachable or `FRAPPE_API_KEY` is invalid. | Check Next.js env vars and network connectivity from the Next.js container to ERPNext. |
| Live smoke fails with auth errors | `PKSP_E2E_USER` does not exist or token auth is not configured. | Create the E2E user in ERPNext and ensure token auth is enabled. |
| Backup `.sql.gz` is missing | `bench backup` ran without `--with-files` or the backup path is wrong. | Re-run with `--with-files` and check the container's `sites/frontend/private/backups/` path. |
| Persian RTL not rendering | Font not loading or `dir="rtl"` missing from HTML. | Check browser DevTools for 404s on Vazirmatn; verify `pksp-ops-web` build includes the font. |

---

## 14. Evidence Checklist

Before declaring staging bring-up complete, attach evidence for every item:

| # | Evidence Item | Location / Command |
|---|---------------|-------------------|
| 14.1 | Pre-staging gate pass | `./scripts/pksp-pre-staging-gate.sh` output |
| 14.2 | Staging seal strict-mode pass | `PKSP_STAGING_SEAL_STRICT=1 ./scripts/pksp-staging-seal-check.sh` output |
| 14.3 | ERPNext image digest | `docker inspect` output or registry UI screenshot |
| 14.4 | Next.js image digest | `docker inspect` output or registry UI screenshot |
| 14.5 | ERPNext health checks | `curl` output for `/api/method/ping` and app readiness |
| 14.6 | Next.js health checks | `curl` output for `/api/erpnext/health` and `/login` |
| 14.7 | Live smoke test results | Playwright output or CI links |
| 14.8 | Backup file listing | `ls -lah` of backup artifacts |
| 14.9 | Restore rehearsal proof | `list-apps` and `frappe.ping` output from disposable site |
| 14.10 | MVP acceptance evidence bundle | `.pksp-evidence/mvp-acceptance/<timestamp>/` |
| 14.11 | Local permission evidence bundle | `.pksp-evidence/local-permission/<timestamp>/` (fixture mode by default; opt-in seeded ERPNext when `PKSP_RUN_LOCAL_PERMISSION_EVIDENCE=1`) |
| 14.12 | Permission evidence bundle | `.pksp-evidence/staging-permission/<timestamp>/` (if fixtures exist) |
| 14.13 | Safe staging handoff bundle | `.pksp-evidence/staging-handoff/<timestamp>/` |
| 14.14 | MVP readiness evidence bundle | `.pksp-evidence/mvp-readiness/<timestamp>/` |
| 14.15 | Deployment log | Operator notes with timestamps, image digests, and any deviations |

---

## 15. Next Steps After Bring-Up

1. **Schedule pilot test** with business users using the [Document Control Pilot Test Script](../../07-pilot-and-roadmap/document-control-pilot-test-script.md).
2. **Configure scheduled backups** (daily) and monitor backup success.
3. **Set up alerting** on ERPNext `/api/method/ping` and Next.js `/api/erpnext/health`.
4. **Document environment-specific quirks** in the deployment log.
5. **Rotate any temporary credentials** used during bring-up before sharing access.

---

## References

- [Pre-Staging Release Gate Runbook](PRE_STAGING_RELEASE_GATE.md)
- [ERPNext Production Deployment Runbook](ERPNEXT_PRODUCTION_DEPLOYMENT.md)
- [Next.js Deployment Runbook](NEXTJS_DEPLOYMENT.md)
- [Backup and Restore Runbook](BACKUP_RESTORE_ERPNEXT.md)
- [Secrets Matrix](../secrets-matrix.md)
- [MVP Acceptance Checklist](../../07-pilot-and-roadmap/mvp-acceptance-checklist.md)
- [Document Control Pilot Test Script](../../07-pilot-and-roadmap/document-control-pilot-test-script.md)
- [Staging Package Scaffold](../../../../deploy/staging/README.md)
- [Staging Package Manifest](../../../../deploy/staging/MANIFEST.md)
