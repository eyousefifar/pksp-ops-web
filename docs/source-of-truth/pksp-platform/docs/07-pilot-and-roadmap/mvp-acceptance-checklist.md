# Document Control MVP Acceptance Checklist

- **Last updated**: 2026-06-07
- **Scope**: First deployable MVP — Document Control vertical slice
- **Backend**: ERPNext / Frappe
- **Frontend**: Persian RTL Next.js
- **Status**: Checklist ready; staging/production not yet provisioned

## How to Use This Checklist

1. Run each section in order. Do not skip prerequisites.
2. Record evidence (screenshot, command output, test URL, timestamp) for every item.
3. Mark an item ✅ only when evidence is attached and a second person has reviewed it.
4. Any ❌ blocks MVP acceptance until resolved or explicitly excepted by the pilot owner.
5. Post-MVP/deferred items are listed for transparency but do not block acceptance.

---

## 1. Deployment Readiness Prerequisites

| # | Check | Verification | Evidence |
|---|-------|------------|----------|
| 1.1 | Target server meets ERPNext minimum requirements (4 GB RAM, 2 vCPU, 20 GB disk). | `free -h && nproc && df -h` on target host | Command output screenshot |
| 1.2 | MariaDB 10.6+ or managed database is provisioned and reachable. | `mysql -h <host> -P <port> -u root -p -e "SELECT VERSION();"` | Version string screenshot |
| 1.3 | Redis 6.2+ or managed cache is provisioned and reachable. | `redis-cli -h <host> -p <port> ping` returns `PONG` | Command output |
| 1.4 | TLS certificate is available for the ERPNext domain. | Browser shows valid HTTPS on `https://<erpnext-host>/login` | Screenshot |
| 1.5 | Reverse proxy (nginx, Envoy, or cloud LB) forwards `X-Forwarded-*` headers and routes to ERPNext frontend service port `8080`. | Review proxy config; confirm backend port `8000` and websocket port `9000` are not exposed directly. | Config snippet + `nmap`/`ss` result |
| 1.6 | Backup storage (S3-compatible or platform-native) is provisioned and writable. | Write a test file and read it back from the target backup bucket/path. | Upload/download log |
| 1.7 | `pksp_erp` custom app is published as a standalone source and built into the deploy image or installable via bench. | `./scripts/pksp-erpnext-app-source-handoff.sh` exits 0; `./scripts/pksp-erpnext-app-git-source-rehearsal.sh` proves local standalone Git source + remote validation path; `PKSP_ERP_APP_GIT_URL=... PKSP_VALIDATE_REMOTE_APP_SOURCE=1 ./scripts/pksp-erpnext-app-source-handoff.sh` validates the real remote ref; `PKSP_BUILD_ERPNEXT_IMAGE=1 PKSP_FRAPPE_DOCKER_DIR=... PKSP_ERPNEXT_APPS_JSON=... ./scripts/pksp-erpnext-backend-staging-check.sh` builds with BuildKit `--secret` (Docker Engine v23+); `docker run --rm pksp/erpnext:<tag> ls /home/frappe/frappe-bench/apps | grep pksp_erp` or bench list | Output screenshot |
| 1.8 | Next.js frontend build artifact is produced and versioned. | `cd pksp-ops-web && bun run build` exits 0; output directory contains `.next/standalone` or expected build output. | Build log + artifact list |
| 1.8a | Next.js image publish evidence is captured. | `PKSP_NEXTJS_IMAGE_TAG=... PKSP_NEXTJS_REGISTRY_IMAGE=... ./scripts/pksp-nextjs-image-publish-evidence.sh` exits 0 without push for readiness; final staging evidence uses `PKSP_PUSH_NEXTJS_IMAGE=1` in a prepared registry environment and captures registry digest. | Evidence bundle + registry digest |
| 1.9 | Staging package scaffold exists and is validated. | `./scripts/pksp-staging-package-check.sh` exits 0; `deploy/staging/` contains env examples and manifest. | Command output |
| 1.10 | Staging seal check passes with real inputs before deploy. | `./scripts/pksp-staging-seal-check.sh` exits 0 in default mode; strict mode (`PKSP_STAGING_SEAL_STRICT=1` with real env files and `apps.json`) exits 0 before every staging deploy. | Command output |
| 1.11 | Strict staging seal rehearsal is reproducible without real secrets. | `./scripts/pksp-staging-seal-rehearsal.sh` exits 0, producing `.pksp-evidence/staging-seal-rehearsal/<timestamp>/` with positive/negative strict seal evidence. | Evidence bundle |
| 1.12 | ERPNext app Git-source rehearsal is reproducible without a real remote. | `./scripts/pksp-erpnext-app-git-source-rehearsal.sh` exits 0, producing `.pksp-evidence/erpnext-app-git-source-rehearsal/<timestamp>/` with local bare Git repo proof, `git ls-remote`, validated `apps.resolved.json`, and summary JSON. | Evidence bundle |
| 1.12a | ERPNext app source publish evidence is captured when a real Git URL is available. | `./scripts/pksp-erpnext-app-source-publish-evidence.sh` exits 0 with honest skips by default; with `PKSP_ERP_APP_GIT_URL=...` it validates the remote ref, produces build-ready `apps.resolved.json`, writes `operator-export.env` and `operator-next-commands.md`, and optionally chains into BuildKit preflight when `PKSP_FRAPPE_DOCKER_DIR` is provided. | Evidence bundle |
| 1.13 | Safe staging handoff evidence bundle is captured. | `./scripts/pksp-staging-handoff-bundle.sh` exits 0, producing `.pksp-evidence/staging-handoff/<timestamp>/` with consolidated non-secret evidence summaries, input manifest, remaining blockers, and checksums. | Evidence bundle |
| 1.14 | MVP readiness evidence report is captured. | `./scripts/pksp-mvp-readiness-evidence.sh` exits 0, producing `.pksp-evidence/mvp-readiness/<timestamp>/` with `evidence-map.md`, `next-actions.md`, `blocking-items.md`, `readiness-report.md`, and `summary.json`. | Evidence bundle |

---

## 2. Environment and Secrets Readiness

| # | Check | Verification | Evidence |
|---|-------|------------|----------|
| 2.1 | Secrets matrix is current and complete. | Review [Secrets Matrix](../06-operations/secrets-matrix.md) and `deploy/staging/*.env.example`; every required secret has a value and an owner. | Signed review note |
| 2.2 | ERPNext environment variables are set and not using defaults in production/staging. | `docker compose exec backend env | grep -E "DB_PASSWORD|ADMIN_PASSWORD|SECRET_KEY"` shows non-default values. | Redacted screenshot |
| 2.3 | Next.js environment variables are set and not using defaults in production/staging. | `FRAPPE_BASE_URL`, `FRAPPE_API_KEY`, `FRAPPE_API_SECRET`, `AUTH_SESSION_SECRET` are populated. | Redacted screenshot |
| 2.4 | No secrets are committed to the repository. | `git log --all --source --remotes --oneline -S "password" -- pksp-ops-web/.env pksp-erp/` returns no hits for real credentials. | Command output |
| 2.5 | Session/cookie secrets are rotated from any shared or demo values. | `AUTH_SESSION_SECRET` length >= 32 and is not `changeme` or `demo`. | Hash or redacted screenshot |
| 2.6 | Database credentials are isolated per environment. | Staging and production database users/passwords differ. | DBA confirmation or config diff |
| 2.7 | Live smoke opt-in flag is configured for CI. | `PKSP_RUN_LIVE_SMOKE=1` is set in CI secrets or variables for the staging environment. | Screenshot of CI settings |

---

## 3. Backend ERPNext Checks

| # | Check | Verification | Evidence |
|---|-------|------------|----------|
| 3.1 | `pksp_erp` app installs without errors on a fresh site. | `bench install-app pksp_erp` exits 0; no traceback. | Command output |
| 3.2 | PKSP Document DocType is accessible and schema matches MVP scope. | Desk > DocType > PKSP Document shows required fields: title, description, document type, status, folder, tags, owner, created/modified timestamps. | Screenshot |
| 3.3 | Whitelisted API methods exist and return valid JSON. | `curl -s https://<erpnext-host>/api/method/pksp_erp.api.documents.list_documents` returns JSON with `source: "erpnext"`. | `curl` output saved |
| 3.4 | Backend unit tests pass. | `cd pksp-erp && ./scripts/check-pksp-app.sh` exits 0. | CI or local run log |
| 3.5 | Python compilation and DocType JSON syntax are valid. | Same script as 3.4; no `SyntaxError` or malformed JSON reported. | CI or local run log |
| 3.6 | ERPNext health endpoints respond correctly. | `curl -s https://<erpnext-host>/api/method/ping` returns `{"message":"pong"}`. | `curl` output |
| 3.7 | App readiness endpoint responds correctly. | `curl -s https://<erpnext-host>/api/method/pksp_erp.api.documents.list_documents` returns valid JSON. | `curl` output |
| 3.8 | Administrator can log in via ERPNext desk. | Login succeeds; admin sees desk home. | Screenshot |

---

## 4. Frontend Checks

| # | Check | Verification | Evidence |
|---|-------|------------|----------|
| 4.1 | `bun install --frozen-lockfile` succeeds. | Run in CI or locally; exits 0. | CI log |
| 4.2 | ESLint passes. | `cd pksp-ops-web && bun run lint` exits 0. | CI log |
| 4.3 | TypeScript compiles without errors. | `cd pksp-ops-web && bun run typecheck` exits 0. | CI log |
| 4.4 | Unit and component tests pass. | `cd pksp-ops-web && bun run test` exits 0. | CI log |
| 4.5 | Production build succeeds. | `cd pksp-ops-web && bun run build` exits 0. | CI log + build artifact list |
| 4.6 | No build-time environment leaks into client bundle. | Search build output for secrets/keys; confirm none are present. | `grep` result or bundle audit |

---

## 5. Live ERPNext Smoke Tests

Run these against a live ERPNext instance with valid credentials. Each command should exit 0.

> **Prerequisites**: Set `PKSP_RUN_LIVE_SMOKE=1` and ensure `FRAPPE_BASE_URL`, `FRAPPE_API_KEY`, `FRAPPE_API_SECRET`, `AUTH_SESSION_SECRET`, `PKSP_E2E_USER`, and `PKSP_E2E_PASSWORD` are exported. The download/preview smoke creates a transient version and simulates scanner approval, so the smoke user must be allowed to update `PKSP Document Version.scan_status` in staging until the real scanner integration owns that transition.

| # | Check | Command | Evidence |
|---|-------|---------|----------|
| 5.1 | Health connectivity | `bun run e2e:erpnext-health` | Test output / CI link |
| 5.2 | Read-only document smoke | `bun run e2e:erpnext-documents-read` | Test output / CI link |
| 5.3 | Document create smoke | `bun run e2e:erpnext-document-create` | Test output / CI link |
| 5.4 | Download/preview BFF smoke | `bun run e2e:erpnext-document-download-preview` | Test output / CI link showing valid PNG/PDF bytes through the Next.js proxy |
| 5.5 | Metadata edit smoke | `bun run e2e:erpnext-document-metadata-edit` | Test output / CI link |
| 5.6 | Share/revoke smoke | `bun run e2e:erpnext-document-share-revoke` | Test output / CI link |
| 5.7 | Version restore smoke | `bun run e2e:erpnext-document-version-restore` | Test output / CI link |
| 5.8 | Workflow controls smoke | `bun run e2e:erpnext-document-workflow-controls` | Test output / CI link |
| 5.9 | Exports smoke | `bun run e2e:erpnext-document-exports` | Test output / CI link |
| 5.10 | Bulk tags smoke | `bun run e2e:erpnext-document-bulk-tags` | Test output / CI link |
| 5.11 | Bulk archive smoke | `bun run e2e:erpnext-document-bulk-archive` | Test output / CI link |
| 5.12 | Retention/disposal smoke | `bun run e2e:erpnext-document-retention-disposal` | Test output / CI link |
| 5.13 | Comments smoke | `bun run e2e:erpnext-document-comments` | Test output / CI link |
| 5.14 | Live document upload (gated) | `PKSP_LIVE_DOCUMENTS_UPLOAD=1 bun run e2e:live-documents` | Test output / CI link |

> All commands run from `pksp-ops-web/` and require `FRAPPE_BASE_URL`, `FRAPPE_API_KEY`, `FRAPPE_API_SECRET`, `AUTH_SESSION_SECRET`, `PKSP_E2E_USER`, and `PKSP_E2E_PASSWORD` to be set.
> `PKSP_RUN_LIVE_SMOKE=1` enables the full non-upload live matrix in the release gate. Upload tests additionally require `PKSP_LIVE_DOCUMENTS_UPLOAD=1` and `PKSP_E2E_DOCUMENT_NAME`.

---

## 6. Persian RTL Browser Checks

Verify in a real browser (Chromium, Firefox, or Safari) on desktop and mobile viewports.

Before real staging exists, capture local fixture browser evidence with
`./scripts/pksp-persian-rtl-browser-evidence.sh`. This produces screenshots
under `.pksp-evidence/persian-rtl-browser/<timestamp>/` and is also included in
the MVP acceptance evidence runner. It does not replace final staging browser
review.

| # | Check | How to Verify | Evidence |
|---|-------|-------------|----------|
| 6.1 | Next.js app shell renders in Persian RTL without horizontal overflow. | Open `/documents` on desktop (1280px+). Check no horizontal scrollbar. | Screenshot |
| 6.2 | Text direction is RTL for Persian labels and LTR for code/filenames where appropriate. | Inspect mixed-content fields (document title in Persian, file name in English). | Screenshot |
| 6.3 | Document list renders correctly: columns align right, actions menu opens leftward. | Open `/documents` on desktop. | Screenshot |
| 6.4 | Document detail renders correctly: metadata panel, preview area, and action buttons are RTL-aligned. | Open a document detail page. | Screenshot |
| 6.5 | Mobile viewport (375px–768px) shows readable layout without truncation. | Use devtools device mode; scroll through list, detail, and forms. | Screenshots (3+) |
| 6.6 | Persian date formatting (Jalali) displays where expected. | Check created/modified dates in metadata panels. | Screenshot |
| 6.7 | No console errors or 404s for static assets. | Open browser devtools console; filter errors. | Console screenshot |
| 6.8 | Deferred MVP panels are absent. | Confirm OCR, digital stamp, co-editing, custom views, form templates, classification scheme management, and folder CRUD panels are not visible. | Screenshot + fixture smoke log |

---

## 7. Security and Permission Checks

Use separate test accounts for each role. Do not use shared accounts.

Before real staging exists, capture local unauthenticated Next.js/BFF evidence
with `./scripts/pksp-nextjs-security-session-evidence.sh`. This automates local
evidence for 7.1, 7.2, and 7.10 only. It does not replace the live role and
record-permission checks in 7.3 through 7.9.

Before staging is provisioned, capture local fixture-mode permission UI evidence
with `./scripts/pksp-local-permission-evidence.sh`. This automates evidence for
the permission control surface (share, revoke, archive, bulk actions, edit/upload)
in fixture mode and exits 0 by default. It does not prove cross-user ERPNext
record permission enforcement.

When the local Docker stack is running, the same runner supports an opt-in seeded
ERPNext path:

```bash
PKSP_RUN_LOCAL_PERMISSION_EVIDENCE=1 \
  PKSP_PERMISSION_USER_A_PASSWORD='<set-me>' \
  PKSP_PERMISSION_USER_B_PASSWORD='<set-me>' \
  PKSP_PERMISSION_VIEW_ONLY_USER_PASSWORD='<set-me>' \
  PKSP_PERMISSION_UNAUTHORIZED_USER_PASSWORD='<set-me>' \
    ./scripts/pksp-local-permission-evidence.sh
```

This seeds local ERPNext with permission evidence fixtures and runs the staging
permission evidence workflow against the local Next.js shell (`http://127.0.0.1:3100`
by default).

When staging is provisioned, seed the permission fixtures first with
`./pksp-erp/scripts/seed-staging-permission-evidence.sh`, then run the staging
permission evidence runner with `PKSP_RUN_STAGING_PERMISSION_EVIDENCE=1` and the
required fixture inputs. The seeder is idempotent, enforces strict role
constraints, and never commits passwords. See
`deploy/staging/permission-evidence.env.example` for the required variable names
and fixture placeholders.

Fixture users for 7.3 through 7.9 must use non-bypassing roles: User A, User B,
and the view-only account should have `PKSP Document User` document access only,
while the unauthorized account should have no PKSP document role. Do not grant
`System Manager` or `PKSP Document Manager` to these accounts unless the test is
explicitly proving manager bypass behavior.

| # | Check | Verification | Evidence |
|---|-------|------------|----------|
| 7.1 | Unauthenticated users are redirected to login. | Local proof: `./scripts/pksp-nextjs-security-session-evidence.sh`; staging proof: visit `/documents` while logged out and expect redirect to `/login`. | Screenshot + HAR |
| 7.2 | Direct API calls without valid session/cookie return 401/403. | Local proof: `./scripts/pksp-nextjs-security-session-evidence.sh`; staging proof: `curl -s -o /dev/null -w "%{http_code}" https://<ops-host>/api/documents` without cookie returns 401 or 403. | `curl` output |
| 7.3 | User A cannot see User B's private draft documents in list or search. | Log in as User A; search for User B's private draft title; expect no results. | Screenshot + network panel |
| 7.4 | User A cannot download a document shared only with User B. | Attempt download URL directly as User A; expect 403. | Screenshot + HAR |
| 7.5 | Share action creates an auditable permission record in ERPNext. | Share a document; inspect DocType/audit log for share event with target user, granter, and timestamp. | Screenshot or API response |
| 7.6 | Revoke removes access immediately. | Revoke share; refresh target user's list/detail; document is no longer visible or downloadable. | Screenshot before/after |
| 7.7 | Role with view-only cannot edit metadata or upload versions. | Attempt edit/upload as view-only user; UI hides buttons and API rejects. | Screenshot + API response |
| 7.8 | Archive action is restricted to authorized roles. | Attempt archive as unauthorized user; API rejects with 403. | Screenshot + API response |
| 7.9 | Bulk operations enforce the same per-record permission checks. | Select multiple documents including one the user cannot access; bulk action skips or rejects the unauthorized item. | Screenshot + API response |
| 7.10 | Frappe credentials are never exposed to the browser. | Local proof: `./scripts/pksp-nextjs-security-session-evidence.sh`; staging proof: inspect network tab; no `FRAPPE_API_KEY` or `FRAPPE_API_SECRET` in any response or `window` object. | Network panel screenshot |

---

## 8. Backup and Restore Rehearsal

Run this before accepting the MVP for pilot use.

| # | Check | Verification | Evidence |
|---|-------|------------|----------|
| 8.1 | A full backup (database + files) is taken successfully. | Local proof: `PKSP_RUN_BACKUP_RESTORE_REHEARSAL=1 ./scripts/pksp-pre-staging-gate.sh`; staging/prod proof: `docker compose exec -T backend bench --site <site-name> backup --with-files` exits 0; files are non-empty. | Command output + file sizes |
| 8.2 | Backup files are copied to external storage. | Copy succeeds; verify checksum matches source. | Copy log + checksums |
| 8.3 | Backup storage is encrypted at rest and not publicly accessible. | Review bucket/policy settings; confirm no public read. | Policy screenshot or admin confirmation |
| 8.4 | Restore rehearsal passes on a non-production environment. | Local proof: `PKSP_RUN_BACKUP_RESTORE_REHEARSAL=1 ./scripts/pksp-pre-staging-gate.sh`; staging proof: spin up disposable restore target, run restore procedure, and confirm ERPNext health checks pass. | Restore log + health check output |
| 8.5 | Restored documents and file attachments are intact. | Local proof checks restored `PKSP Document` count and SQL/public/private artifacts; staging proof downloads an attachment and compares checksum to original. | Count/checksum comparison |
| 8.6 | Next.js fixture smoke passes against the restored environment. | `FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bun run e2e -- tests/e2e/documents-fixture-smoke.spec.ts` exits 0. | Test output |

---

## 9. Go / No-Go Decision Table

| Criterion | Must Pass? | Owner Sign-off |
|-----------|------------|----------------|
| All items in sections 1–3 (deployment, secrets, backend) are ✅ | Yes | |
| All items in sections 4–5 (frontend, live smoke) are ✅ | Yes | |
| All items in section 6 (Persian RTL browser) are ✅ | Yes | |
| All items in section 7 (security/permissions) are ✅ | Yes | |
| All items in section 8 (backup/restore) are ✅ | Yes | |
| No unresolved critical or high-severity defects | Yes | |
| Pilot owner has reviewed evidence and accepts residual risk | Yes | |
| Staging environment is provisioned and stable | Yes | |

**Decision**: ☐ Go — MVP is accepted for pilot

**Decision**: ☐ No-Go — blockers documented below

**Blockers / Exceptions**:

| ID | Item | Risk | Mitigation | Accepted By | Date |
|----|------|------|------------|-------------|------|
| | | | | | |

---

## 10. Known Post-MVP / Deferred Items

These are explicitly out of scope for the first deployable MVP. They are listed to prevent scope creep during acceptance.

| Item | Why Deferred | Planned Phase |
|------|--------------|---------------|
| OCR-ready scanning | No real `request_ocr` backend; panel is disabled | Post-MVP document enhancement |
| Digital stamp | No digital stamp backend method; panel is disabled | Post-MVP document enhancement |
| Co-editing | Panel is disabled; versioned edit/upload is the current path | Post-MVP document enhancement |
| Correspondence | Fixture-backed placeholder; not wired to ERPNext backend | Phase 7+ (per phased plan) |
| Tasks | Placeholder/future module | Phase 8+ |
| Meetings | Placeholder/future module | Phase 9+ |
| Reports | Placeholder/future module | Phase 10+ |
| Global search | Defer until search architecture covers multiple modules | Phase 10+ |
| Form builder / custom document/request forms | Panel is disabled/future | Post-MVP |
| Full folder CRUD | Not exposed beyond folder metadata on documents | Post-MVP |
| Classification scheme management | Not exposed beyond metadata filter | Post-MVP |
| Custom view management | Disabled/future panel | Post-MVP |
| Notification delivery for shares | Not implemented unless explicitly promoted | Post-MVP |
| Configurable retention/delete workflow | Basic retention/disposal is live; full workflow is post-MVP | Post-MVP |

---

## Verification Commands

Run these after any change that touches deployment, status references, or docs:

```bash
# Check for trailing whitespace / merge conflicts
git diff --check

# Run the local pre-staging gate
./scripts/pksp-pre-staging-gate.sh

# Validate the staging package scaffold
./scripts/pksp-staging-package-check.sh

# Validate the staging seal before deploying with real inputs
PKSP_STAGING_SEAL_STRICT=1 \
  PKSP_STAGING_REAL_ENV_ERPNEXT=./path/to/erpnext.env \
  PKSP_STAGING_REAL_ENV_NEXTJS=./path/to/nextjs.env \
  PKSP_STAGING_REAL_ENV_LIVE_SMOKE=./path/to/live-smoke.env \
  PKSP_ERPNEXT_APPS_JSON=./path/to/apps.json \
  ./scripts/pksp-staging-seal-check.sh

# Rehearse strict staging seal with safe generated non-secret inputs
./scripts/pksp-staging-seal-rehearsal.sh

# Rehearse standalone app Git-source packaging without publishing
./scripts/pksp-erpnext-app-git-source-rehearsal.sh

# Capture ERPNext app source publish evidence (dry-run by default)
./scripts/pksp-erpnext-app-source-publish-evidence.sh

# After a real-URL run, source the generated app manifest path
# and follow the generated operator commands.
# set -a
# . .pksp-evidence/erpnext-app-source-publish/<timestamp>/operator-export.env
# set +a

# Capture local Persian RTL browser evidence and screenshots
./scripts/pksp-persian-rtl-browser-evidence.sh

# Capture local unauthenticated Next.js/BFF security evidence
./scripts/pksp-nextjs-security-session-evidence.sh

# Capture local permission evidence (fixture-mode UI by default)
./scripts/pksp-local-permission-evidence.sh

# With a real standalone Git URL and optional Frappe Docker checkout
PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
PKSP_ERP_APP_GIT_BRANCH=main \
PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
  ./scripts/pksp-erpnext-app-source-publish-evidence.sh

# Capture the safe staging handoff evidence bundle
./scripts/pksp-staging-handoff-bundle.sh

# Capture the MVP readiness report and exact next staging actions
./scripts/pksp-mvp-readiness-evidence.sh

# Run the MVP acceptance evidence runner (local deterministic checks)
./scripts/pksp-mvp-acceptance-evidence.sh

# Run with live smoke and backup/restore rehearsal when staging is ready
PKSP_ACCEPTANCE_RUN_STRICT_SEAL=1 \
  PKSP_ACCEPTANCE_RUN_LIVE_SMOKE=1 \
  PKSP_ACCEPTANCE_RUN_BACKUP_RESTORE=1 \
  PKSP_ACCEPTANCE_BUILD_NEXTJS_IMAGE=1 \
  PKSP_ACCEPTANCE_BUILD_ERPNEXT_IMAGE=1 \
  ./scripts/pksp-mvp-acceptance-evidence.sh

# Optional: run staging permission evidence when staging fixtures exist
# PKSP_ACCEPTANCE_RUN_STAGING_PERMISSION_EVIDENCE=1 \
#   PKSP_PERMISSION_EVIDENCE_BASE_URL=https://ops-staging.pkspco.com \
#   PKSP_PERMISSION_USER_A_EMAIL=user-a@staging.example.com \
#   PKSP_PERMISSION_USER_A_PASSWORD=__SET_IN_SECRET_MANAGER__ \
#   PKSP_PERMISSION_USER_B_EMAIL=user-b@staging.example.com \
#   PKSP_PERMISSION_USER_B_PASSWORD=__SET_IN_SECRET_MANAGER__ \
#   PKSP_PERMISSION_VIEW_ONLY_USER_EMAIL=viewer@staging.example.com \
#   PKSP_PERMISSION_VIEW_ONLY_USER_PASSWORD=__SET_IN_SECRET_MANAGER__ \
#   PKSP_PERMISSION_UNAUTHORIZED_USER_EMAIL=unauth@staging.example.com \
#   PKSP_PERMISSION_UNAUTHORIZED_USER_PASSWORD=__SET_IN_SECRET_MANAGER__ \
#   PKSP_PERMISSION_FIXTURE_DOC_PRIVATE_B=DOC-PRIVATE-B \
#   PKSP_PERMISSION_FIXTURE_DOC_SHARED_B=DOC-SHARED-B \
#   PKSP_PERMISSION_FIXTURE_DOC_REVOKE=DOC-REVOKE \
#   PKSP_PERMISSION_FIXTURE_DOC_EDITABLE=DOC-EDITABLE \
#   PKSP_PERMISSION_FIXTURE_DOC_ARCHIVABLE=DOC-ARCHIVABLE \
#   PKSP_PERMISSION_FIXTURE_DOC_BULK_MIXED=DOC-A,DOC-B,DOC-C \
#     ./scripts/pksp-mvp-acceptance-evidence.sh

# Confirm the new docs are referenced from index pages
rg -n "mvp-acceptance-checklist|document-control-pilot-test-script|deploy/staging|pksp-staging-package-check|pksp-staging-seal-check|pksp-staging-seal-rehearsal|pksp-staging-handoff-bundle|pksp-mvp-readiness-evidence|pksp-erpnext-app-source-publish-evidence|pksp-persian-rtl-browser-evidence|pksp-nextjs-security-session-evidence|pksp-staging-permission-evidence.sh" \
  pksp-platform/docs/README.md \
  pksp-platform/docs/SUMMARY.md \
  pksp-platform/docs/07-pilot-and-roadmap/status.md
```

## Related Documents

- [Document Control MVP Scope Freeze](document-control-mvp-scope.md)
- [Document Control MVP Packaging Boundary](document-control-mvp-packaging-boundary.md)
- [Document Control Pilot Test Script](document-control-pilot-test-script.md)
- [ERPNext MVP Status](status.md)
- [ERPNext MVP Phased Plan](erpnext-mvp-phased-plan.md)
- [CI Smoke Checks Runbook](../06-operations/runbooks/CI_SMOKE_CHECKS.md)
- [Pre-Staging Release Gate Runbook](../06-operations/runbooks/PRE_STAGING_RELEASE_GATE.md)
- [ERPNext Production Deployment Runbook](../06-operations/runbooks/ERPNEXT_PRODUCTION_DEPLOYMENT.md)
- [Backup and Restore Runbook](../06-operations/runbooks/BACKUP_RESTORE_ERPNEXT.md)
- [Secrets Matrix](../06-operations/secrets-matrix.md)
- [Staging Package Scaffold](../../../deploy/staging/README.md)
