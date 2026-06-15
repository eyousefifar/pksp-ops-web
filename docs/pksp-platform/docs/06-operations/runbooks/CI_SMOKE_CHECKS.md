# CI Smoke Checks Runbook

- **Scope**: Continuous integration checks for the PKSP MVP
- **Date**: 2026-06-06
- **Status**: Runbook and GitHub Actions workflow exist; live ERPNext tests are gated

## Philosophy

- **Fast feedback**: Every PR runs fast, deterministic checks without external dependencies.
- **No live ERPNext required for PRs**: Fixture-mode tests and static checks run in isolation.
- **Live ERPNext tests are explicitly gated**: They run only on manual or scheduled workflow runs when `PKSP_RUN_LIVE_SMOKE=1` is set **and** all required secrets are present.

## Check Tiers

| Tier | Trigger | Live ERPNext | Duration |
|------|---------|--------------|----------|
| **PR Gate** | Every pull request | ❌ No | ~2–4 minutes |
| **Readiness Evidence** | After deterministic CI checks pass | ❌ No | ~5–10 minutes |
| **Live Smoke** | Scheduled or manual with explicit opt-in | ✅ Yes | ~5–10 minutes |

## PR Gate Checks

These run on every pull request via GitHub Actions (`.github/workflows/pksp-mvp-smoke.yml`).

### 1. Backend App Checks (`pksp-erp`)

```bash
cd erpnext-app
./scripts/check-pksp-app.sh
```

Validates:
- DocType JSON syntax
- Python compilation
- Backend unit tests (mapping helpers — no Frappe bench required)
- Required app file structure

### 2. Frontend Static Checks (`pksp-ops-web`)

```bash
# run from project root
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test
bun run build
```

Validates:
- ESLint passes
- TypeScript compiles without errors
- Unit and component tests pass
- Production build succeeds

### 3. Fixture Playwright Smoke

```bash
# run from project root
FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bun run e2e -- tests/e2e/documents-fixture-smoke.spec.ts
```

Validates:
- Next.js dev server starts and serves pages
- Document list and detail render in Persian RTL
- No console errors or horizontal overflow
- Deferred MVP panels are absent

> `FRAPPE_BASE_URL` is intentionally empty for fixture mode. The app serves fixture data without calling ERPNext.

## CI Readiness Evidence

The workflow also has an `evidence-bundle` job that runs after backend, frontend,
and fixture-smoke checks pass. It produces downloadable GitHub Actions artifacts
from `.pksp-evidence/` without requiring staging credentials, registry login,
Docker deploys, or live ERPNext.

The job sets:

```bash
PKSP_READINESS_CI_REPORT_ONLY=1
PKSP_EVIDENCE_ROOT="$GITHUB_WORKSPACE/.pksp-evidence"
PKSP_NO_COLOR=1
```

`PKSP_READINESS_CI_REPORT_ONLY=1` is intentionally not an acceptance mode. It
allows a fresh CI runner to write `mvp-readiness-evidence` even when historical
local seeded-permission bundles or staging inputs are absent. Missing evidence is
reported as `BLOCKED`, not `READY`. Real local/operator acceptance still uses the
default `./scripts/pksp-mvp-readiness-evidence.sh` mode, where missing required
local proof remains `NOT_READY`.

Uploaded artifacts:

- `mvp-acceptance-evidence`
- `mvp-readiness-evidence`
- `pksp-evidence-bundle`

These artifacts are secret-safe by design: the job does not import live ERPNext
secrets and the evidence scripts do not copy raw `.env` files.

## Live ERPNext Smoke Checks

These checks require a running ERPNext instance and valid credentials. They do **not** run on every PR.

### When They Run

- **Manual dispatch**: Triggered from the GitHub Actions UI.
- **Scheduled**: Nightly against staging.
- **Post-deploy**: After a staging or production deployment.
- **PR/push**: Live smoke reports a skip even if live secrets exist; use manual dispatch or schedule for live ERPNext checks.

### Required Secrets

| Secret | Purpose |
|--------|---------|
| `FRAPPE_BASE_URL` | Live ERPNext backend URL |
| `FRAPPE_API_KEY` | Token auth key |
| `FRAPPE_API_SECRET` | Token auth secret |
| `AUTH_SESSION_SECRET` | Session cookie signing |
| `PKSP_E2E_USER` | ERPNext user for smoke tests |
| `PKSP_E2E_PASSWORD` | ERPNext password for smoke tests |

### Explicit Live-Smoke Opt-In

| Flag | Type | Purpose |
|------|------|---------|
| `PKSP_RUN_LIVE_SMOKE` | 🌐 Secret or variable | Must be set to `1` for any live ERPNext smoke to run. Prevents accidental mutation of a live/staging instance on PRs. |
| `PKSP_LIVE_DOCUMENTS_UPLOAD` | 🌐 Secret or variable | Additional gate for the upload-mutation smoke test. Must be `1` **and** `PKSP_RUN_LIVE_SMOKE=1` for upload tests to execute. |

When `PKSP_RUN_LIVE_SMOKE=1`, the release gate sets all non-upload `PKSP_E2E_ERPNEXT_*` smoke flags to `1`. This means the live matrix must run instead of silently passing as skipped specs. The older prepared-document upload smoke remains behind `PKSP_LIVE_DOCUMENTS_UPLOAD=1` and requires `PKSP_E2E_DOCUMENT_NAME`.

The download/preview smoke creates a transient document version, verifies links are blocked while `scan_status=not_scanned`, then simulates the scanner decision by setting that transient child row to `clean`. Until the scanner service owns this transition, the staging smoke user must have permission to update `PKSP Document Version.scan_status`.

### Live Test Commands

```bash
# run from project root

# Health connectivity
bun run e2e:erpnext-health

# Read-only document smoke
bun run e2e:erpnext-documents-read

# Document create smoke
bun run e2e:erpnext-document-create

# Download/preview smoke through the Next.js BFF
bun run e2e:erpnext-document-download-preview

# Metadata edit smoke
bun run e2e:erpnext-document-metadata-edit

# Share/revoke smoke
bun run e2e:erpnext-document-share-revoke

# Version restore smoke
bun run e2e:erpnext-document-version-restore

# Workflow controls smoke
bun run e2e:erpnext-document-workflow-controls

# Exports smoke
bun run e2e:erpnext-document-exports

# Bulk tags smoke
bun run e2e:erpnext-document-bulk-tags

# Bulk archive smoke
bun run e2e:erpnext-document-bulk-archive

# Retention/disposal smoke
bun run e2e:erpnext-document-retention-disposal

# Comments smoke
bun run e2e:erpnext-document-comments

# Live document upload (gated by PKSP_LIVE_DOCUMENTS_UPLOAD)
bun run e2e:live-documents
```

## GitHub Actions Workflow

The workflow file is at `.github/workflows/pksp-mvp-smoke.yml`.

### Jobs

| Job | Runner | Trigger | Notes |
|-----|--------|---------|-------|
| `backend-checks` | `ubuntu-latest` | PR, push to `master` / `main` | Python JSON + compile + unit tests |
| `frontend-checks` | `ubuntu-latest` | PR, push to `master` / `main` | Lint, typecheck, unit tests, build |
| `fixture-smoke` | `ubuntu-latest` | PR, push to `master` / `main` | Playwright fixture smoke (no live ERPNext) |
| `evidence-bundle` | `ubuntu-latest` | After deterministic CI checks pass | Uploads acceptance/readiness evidence artifacts in CI report-only mode |
| `live-smoke` | `ubuntu-latest` | All triggers | PR/push skip; manual/scheduled runs execute only when `PKSP_RUN_LIVE_SMOKE=1` **and** all live secrets exist |

### Gating Live Smoke

The `live-smoke` job reports a skip unless:

1. The workflow event is `workflow_dispatch` or `schedule`, **and**
2. `PKSP_RUN_LIVE_SMOKE` is set to `1` (via secret or repository variable), **and**
3. All required live secrets are present in the job environment.

This prevents PRs and ordinary pushes from accidentally mutating a live/staging ERPNext instance, even if secrets are configured.

## Local CI Simulation

Run the full PR gate locally before pushing:

```bash
# Backend
cd erpnext-app && ./scripts/check-pksp-app.sh

# Frontend static
# run from project root
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test
bun run build

# Fixture smoke
FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bun run e2e -- tests/e2e/documents-fixture-smoke.spec.ts
```

To opt into live smoke locally (requires real ERPNext credentials):

```bash
export PKSP_RUN_LIVE_SMOKE=1
export FRAPPE_BASE_URL=https://erp-staging.example.com
export AUTH_SESSION_SECRET=replace-with-staging-session-secret
export PKSP_E2E_USER=pksp.e2e@example.com
export PKSP_E2E_PASSWORD=replace-with-staging-password
./scripts/pksp-mvp-pr-gate.sh
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `bun install` fails in CI | Ensure `bun.lock` is committed; use `--frozen-lockfile` |
| Playwright browsers missing | Run `bunx playwright install --with-deps chromium` in CI |
| Fixture smoke times out | Check that `FRAPPE_BASE_URL` is empty so the app uses fixture mode |
| Live smoke skipped in CI | Verify the event is manual/scheduled and `PKSP_RUN_LIVE_SMOKE=1` is set as a secret or variable |
| Readiness artifact says `CI_REPORT_ONLY_BLOCKED` | This is expected until seeded local permission evidence, staging envs, image digests, live smoke, backup/restore, and pilot sign-off exist. Use default readiness mode for operator acceptance. |
| Live smoke passes too quickly | Check the logs for skipped Playwright specs; the release gate should export the `PKSP_E2E_ERPNEXT_*` flags automatically |
| Upload smoke is enabled but skipped | Set `PKSP_E2E_DOCUMENT_NAME`; `PKSP_LIVE_DOCUMENTS_UPLOAD=1` requires a prepared ERPNext test document |
| Live smoke fails with 401 | Check `FRAPPE_API_KEY` / `FRAPPE_API_SECRET` and token auth setup in ERPNext |
| Download/preview smoke cannot mark scan clean | Grant the smoke user staging-only permission to update `PKSP Document Version.scan_status`, or replace the test setup step with the real scanner integration when available |

## References

- [GitHub Actions workflow](../../../../.github/workflows/pksp-mvp-smoke.yml)
- [Secrets Matrix](../secrets-matrix.md)
- [Local ERPNext Development Runbook](LOCAL_ERPNEXT_DEV.md)
- [Next.js Deployment Runbook](NEXTJS_DEPLOYMENT.md)
- [Pre-Staging Release Gate Runbook](PRE_STAGING_RELEASE_GATE.md)
