# Pre-Staging Release Gate

- **Scope**: Document Control MVP - release gate before staging deployment
- **Date**: 2026-06-07
- **Status**: Executable local pre-staging gate verified; awaiting staging environment provisioning

## Purpose

This runbook defines the single, consistent path from local verification to staging readiness for the PKSP Document Control MVP. It is the canonical checklist that gates whether the repository is ready to be deployed to staging.

## Gate Tiers

| Tier | What It Proves | Trigger | Live ERPNext |
|------|---------------|---------|--------------|
| **PR Gate** | Code quality, static checks, fixture smoke | Every PR, local dev | No |
| **Live Smoke** | Integration with real ERPNext backend | Manual or scheduled with explicit opt-in | Yes |
| **Pre-Staging Gate** | Repository hygiene, docs references, Next.js container package, staging package scaffold, staging seal check, PR gate, optional local restore proof | Before staging package seal | Optional |
| **Staging Seal Check** | Real staging inputs (env files, apps.json) are present and non-placeholder | After package scaffold passes, before deploy | No |
| **Staging Deploy** | End-to-end acceptance on staging-like infra | After live smoke passes | Yes |

## PR Gate (Deterministic)

Run these locally or in CI. They do **not** require a running ERPNext instance.

```bash
# 1. Backend
cd erpnext-app
./scripts/check-pksp-app.sh

# 2. Frontend static
# run from project root
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test
bun run build

# 3. Fixture Playwright smoke
FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bun run e2e -- tests/e2e/documents-fixture-smoke.spec.ts
```

### One-Command Local PR Gate

Use the helper script to run the full PR gate in one command:

```bash
./scripts/pksp-mvp-pr-gate.sh
```

The script exits non-zero on the first failing step and prints a color-coded summary at the end.

## One-Command Pre-Staging Gate

Use the pre-staging gate after local work is ready and before declaring the repository ready for staging deployment:

```bash
./scripts/pksp-pre-staging-gate.sh
```

This command runs:

1. `git diff --check`
2. shell syntax checks for release and ERPNext helper scripts
3. GitHub Actions workflow YAML validation
4. required artifact and documentation-reference checks
5. Next.js container package validation through `./scripts/pksp-nextjs-container-check.sh`
6. Next.js image publish evidence dry-run through `./scripts/pksp-nextjs-image-publish-evidence.sh`
7. ERPNext backend staging package validation through `./scripts/pksp-erpnext-backend-staging-check.sh` (with `PKSP_ERPNEXT_VALIDATE_APP=1`)
8. ERPNext image BuildKit preflight through `./scripts/pksp-erpnext-image-buildkit-preflight.sh`
9. staging package scaffold validation through `./scripts/pksp-staging-package-check.sh`
10. staging seal check through `./scripts/pksp-staging-seal-check.sh`
11. strict staging seal rehearsal through `./scripts/pksp-staging-seal-rehearsal.sh` (optional, produces evidence bundle)
12. ERPNext app Git-source rehearsal through `./scripts/pksp-erpnext-app-git-source-rehearsal.sh`
13. ERPNext app source publish evidence dry-run through `./scripts/pksp-erpnext-app-source-publish-evidence.sh`
14. Next.js security session evidence through `./scripts/pksp-nextjs-security-session-evidence.sh`
15. local permission evidence runner dry-run through `./scripts/pksp-local-permission-evidence.sh`
16. staging permission evidence runner dry-run through `./scripts/pksp-staging-permission-evidence.sh`
17. safe staging handoff evidence bundle through `./scripts/pksp-staging-handoff-bundle.sh`
17. the full `./scripts/pksp-mvp-pr-gate.sh`

Live ERPNext smoke still uses the PR-gate opt-in:

```bash
PKSP_RUN_LIVE_SMOKE=1 ./scripts/pksp-pre-staging-gate.sh
```

Local backup/restore rehearsal is Docker-backed and intentionally separate:

```bash
PKSP_RUN_BACKUP_RESTORE_REHEARSAL=1 ./scripts/pksp-pre-staging-gate.sh
```

If both flags are set, the command runs live smoke through the PR gate and then runs the local ERPNext backup/restore proof.

## Live Smoke Gate (Explicit Opt-In)

Live smoke tests verify integration with a real ERPNext instance. They are **never** run automatically on PRs.

### Explicit Opt-In Required

| Flag | Value Required | Purpose |
|------|---------------|---------|
| `PKSP_RUN_LIVE_SMOKE` | `1` | Master switch for all live ERPNext smoke tests |
| `PKSP_LIVE_DOCUMENTS_UPLOAD` | `1` | Additional gate for upload-mutation tests |

Set these as repository secrets/variables in GitHub Actions, or export them locally.

### Required Secrets

- `FRAPPE_BASE_URL`
- `FRAPPE_API_KEY`
- `FRAPPE_API_SECRET`
- `AUTH_SESSION_SECRET`
- `PKSP_E2E_USER`
- `PKSP_E2E_PASSWORD`

### Live Smoke Commands

```bash
# run from project root
export PKSP_RUN_LIVE_SMOKE=1

# Run individually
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

# Upload mutation (additional gate)
export PKSP_LIVE_DOCUMENTS_UPLOAD=1
bun run e2e:live-documents
```

### One-Command Local Live Smoke

Use the helper script with the live-smoke flag:

```bash
export PKSP_RUN_LIVE_SMOKE=1
# ... also export FRAPPE_BASE_URL, FRAPPE_API_KEY, etc. ...
./scripts/pksp-mvp-pr-gate.sh
```

## GitHub Actions Workflow

The workflow at `.github/workflows/pksp-mvp-smoke.yml` implements both gates:

- **PR/push**: Runs `backend-checks`, `frontend-checks`, and `fixture-smoke`; live smoke reports a skip.
- **Live smoke**: Runs only on `workflow_dispatch` or `schedule` when `PKSP_RUN_LIVE_SMOKE=1` and all required secrets are present.
- **Upload mutation**: Runs only when both `PKSP_RUN_LIVE_SMOKE=1` and `PKSP_LIVE_DOCUMENTS_UPLOAD=1`.

## Staging Readiness Checklist

Before declaring the repository ready for staging deployment:

- [ ] Pre-staging gate passes locally (`./scripts/pksp-pre-staging-gate.sh` exits 0).
- [ ] PR gate passes locally (`./scripts/pksp-mvp-pr-gate.sh` exits 0; covered by the pre-staging gate).
- [ ] `git diff --check` reports no trailing whitespace or merge conflicts.
- [ ] CI workflow YAML is valid (`ruby -e 'require "yaml"; YAML.load_file(".github/workflows/pksp-mvp-smoke.yml")'`).
- [ ] All Document Control MVP live smoke commands are listed in the workflow.
- [ ] Live smoke is gated by `PKSP_RUN_LIVE_SMOKE=1`.
- [ ] Upload mutation is additionally gated by `PKSP_LIVE_DOCUMENTS_UPLOAD=1`.
- [ ] Secrets matrix documents both gating flags.
- [ ] Acceptance checklist references the gating flags.
- [ ] Packaging boundary is current and maps every in-scope requirement to actual artifacts.
- [ ] ERPNext backend staging package check passes (`PKSP_ERPNEXT_VALIDATE_APP=1 ./scripts/pksp-erpnext-backend-staging-check.sh` exits 0).
- [ ] ERPNext app source release handoff passes (`./scripts/pksp-erpnext-app-source-handoff.sh` exits 0 and writes `.pksp-evidence/erpnext-app-handoff/<timestamp>/` with a clean source copy, tarball, checksums, `apps.template.json`, optional `apps.resolved.json`, and `summary.json`).
- [ ] ERPNext app Git-source rehearsal passes (`./scripts/pksp-erpnext-app-git-source-rehearsal.sh` exits 0 and writes `.pksp-evidence/erpnext-app-git-source-rehearsal/<timestamp>/` with local bare Git source proof, `git ls-remote`, validated `apps.resolved.json`, and summary JSON).
- [ ] ERPNext app source publish evidence dry-run passes (`./scripts/pksp-erpnext-app-source-publish-evidence.sh` exits 0 and writes `.pksp-evidence/erpnext-app-source-publish/<timestamp>/` with input manifest and remaining blockers).
- [ ] Persian RTL browser evidence passes (`./scripts/pksp-persian-rtl-browser-evidence.sh` exits 0 and writes `.pksp-evidence/persian-rtl-browser/<timestamp>/` with local fixture screenshots and summary JSON).
- [ ] Next.js security session evidence passes (`./scripts/pksp-nextjs-security-session-evidence.sh` exits 0 and writes `.pksp-evidence/nextjs-security-session/<timestamp>/` with local unauthenticated browser/API screenshots, artifacts, and summary JSON).
- [ ] Local permission evidence passes (`./scripts/pksp-local-permission-evidence.sh` exits 0 and writes `.pksp-evidence/local-permission/<timestamp>/` with fixture-mode UI evidence by default; opt-in seeded ERPNext path available with `PKSP_RUN_LOCAL_PERMISSION_EVIDENCE=1`).
- [ ] Next.js container package check passes (`./scripts/pksp-nextjs-container-check.sh` exits 0).
- [ ] Next.js image publish evidence dry-run passes (`./scripts/pksp-nextjs-image-publish-evidence.sh` exits 0 and writes `.pksp-evidence/nextjs-image-publish/<timestamp>/`).
- [ ] Next.js image build passes before staging seal (`PKSP_BUILD_NEXTJS_IMAGE=1 ./scripts/pksp-nextjs-container-check.sh` exits 0).
- [ ] Local backup/restore rehearsal passes (`PKSP_RUN_BACKUP_RESTORE_REHEARSAL=1 ./scripts/pksp-pre-staging-gate.sh`).
- [ ] Status page reflects the hardened pre-staging gate.
- [ ] Staging package scaffold exists (`deploy/staging/` contains README, env examples, and manifest).
- [ ] Staging package check passes (`./scripts/pksp-staging-package-check.sh` exits 0).
- [ ] Staging seal check passes in default mode (`./scripts/pksp-staging-seal-check.sh` exits 0).
- [ ] Staging seal check passes in strict mode with real inputs (`PKSP_STAGING_SEAL_STRICT=1 ./scripts/pksp-staging-seal-check.sh` exits 0 when real env files and apps.json are supplied).
- [ ] Strict staging seal rehearsal passes locally (`./scripts/pksp-staging-seal-rehearsal.sh` exits 0 and writes `.pksp-evidence/staging-seal-rehearsal/<timestamp>/`).
- [ ] MVP acceptance evidence runner passes locally (`./scripts/pksp-mvp-acceptance-evidence.sh` exits 0 and writes `.pksp-evidence/mvp-acceptance/<timestamp>/`).
- [ ] Safe staging handoff evidence bundle is captured (`./scripts/pksp-staging-handoff-bundle.sh` exits 0 and writes `.pksp-evidence/staging-handoff/<timestamp>/` with consolidated non-secret evidence summaries, input manifest, remaining blockers, and checksums).

## What Happens After This Gate

1. **Attach the local gate evidence** from `./scripts/pksp-pre-staging-gate.sh`, `./scripts/pksp-staging-package-check.sh`, `./scripts/pksp-staging-seal-check.sh`, `./scripts/pksp-nextjs-image-publish-evidence.sh`, `./scripts/pksp-erpnext-app-source-handoff.sh`, `./scripts/pksp-erpnext-app-git-source-rehearsal.sh`, `./scripts/pksp-erpnext-app-source-publish-evidence.sh`, `./scripts/pksp-persian-rtl-browser-evidence.sh`, `./scripts/pksp-nextjs-security-session-evidence.sh`, `./scripts/pksp-local-permission-evidence.sh`, `./scripts/pksp-staging-seal-rehearsal.sh`, `./scripts/pksp-staging-handoff-bundle.sh`, and the `.pksp-evidence/mvp-acceptance/<timestamp>/` bundle from `./scripts/pksp-mvp-acceptance-evidence.sh` to the staging handoff. The app-source bundle includes `HANDOFF.md`, `summary.json`, `apps.template.json`, optional `apps.resolved.json`, and checksums. The Git-source rehearsal bundle includes local bare Git repo proof, `git ls-remote`, validated `apps.resolved.json`, and summary JSON. The app-source publish evidence bundle includes `SUMMARY.md`, `summary.json`, `evidence-report.md`, `input-manifest.md`, and `remaining-blockers.md`, plus safe copies from handoff and optional preflight. The Persian RTL browser evidence bundle includes `SUMMARY.md`, `summary.json`, `evidence-report.md`, and local fixture screenshots. The Next.js security session evidence bundle includes `SUMMARY.md`, `summary.json`, `evidence-report.md`, local unauthenticated browser screenshots, and structured API artifacts. The acceptance bundle includes `SUMMARY.md`, `summary.json`, `evidence-report.md`, `redacted-inputs.md`, and `remaining-blockers.md`. The Next.js publish bundle includes `SUMMARY.md`, `summary.json`, `evidence-report.md`, and optional Docker tag/push logs. The seal rehearsal bundle includes `SUMMARY.md`, `summary.json`, `evidence-report.md`, `generated-inputs-manifest.md`, and positive/negative seal logs. The safe staging handoff bundle consolidates all of the above into a single non-secret evidence package with `SUMMARY.md`, `summary.json`, `evidence-report.md`, `input-manifest.md`, `remaining-blockers.md`, screenshots, artifacts, and `checksums.sha256`.
2. **Run the staging seal check in strict mode** with real staging inputs before deploying: `PKSP_STAGING_SEAL_STRICT=1 PKSP_STAGING_REAL_ENV_ERPNEXT=... PKSP_STAGING_REAL_ENV_NEXTJS=... PKSP_STAGING_REAL_ENV_LIVE_SMOKE=... PKSP_ERPNEXT_APPS_JSON=... ./scripts/pksp-staging-seal-check.sh`.
3. **Provision staging** using the [Staging Bring-Up Runbook](STAGING_BRING_UP.md), which coordinates the [ERPNext Production Deployment Runbook](ERPNEXT_PRODUCTION_DEPLOYMENT.md) and [Next.js Deployment Runbook](NEXTJS_DEPLOYMENT.md).
4. **Populate staging secrets** from `deploy/staging/*.env.example` in the target secret manager, then optionally validate real env files with `PKSP_STAGING_REAL_ENV_ERPNEXT`, `PKSP_STAGING_REAL_ENV_NEXTJS`, and `PKSP_STAGING_REAL_ENV_LIVE_SMOKE`.
5. **Run staging live smoke** with `PKSP_RUN_LIVE_SMOKE=1` against the staging ERPNext and Next.js URLs.
6. **Run staging backup/restore rehearsal** using the [Backup and Restore Runbook](BACKUP_RESTORE_ERPNEXT.md).
7. **Execute the [MVP Acceptance Checklist](../../07-pilot-and-roadmap/mvp-acceptance-checklist.md)** on staging.
8. **Run the [Document Control Pilot Test Script](../../07-pilot-and-roadmap/document-control-pilot-test-script.md)** with real business users.
9. **Capture go/no-go decision** and open blocker list.

## References

- [CI Smoke Checks Runbook](CI_SMOKE_CHECKS.md)
- [Secrets Matrix](../secrets-matrix.md)
- [Document Control MVP Packaging Boundary](../../07-pilot-and-roadmap/document-control-mvp-packaging-boundary.md)
- [MVP Acceptance Checklist](../../07-pilot-and-roadmap/mvp-acceptance-checklist.md)
- [Document Control Pilot Test Script](../../07-pilot-and-roadmap/document-control-pilot-test-script.md)
- [ERPNext MVP Status](../../07-pilot-and-roadmap/status.md)
- [GitHub Actions workflow](../../../../.github/workflows/pksp-mvp-smoke.yml)
- [Local PR Gate Helper](../../../../scripts/pksp-mvp-pr-gate.sh)
- [Local Pre-Staging Gate Helper](../../../../scripts/pksp-pre-staging-gate.sh)
- [MVP Acceptance Evidence Runner](../../../../scripts/pksp-mvp-acceptance-evidence.sh)
- [Safe Staging Handoff Evidence Bundle](../../../../scripts/pksp-staging-handoff-bundle.sh)
- [ERPNext App Source Release Handoff](../../../../scripts/pksp-erpnext-app-source-handoff.sh)
- [ERPNext App Source Publish Evidence](../../../../scripts/pksp-erpnext-app-source-publish-evidence.sh)
