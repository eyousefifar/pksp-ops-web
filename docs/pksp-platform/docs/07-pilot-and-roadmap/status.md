# ERPNext MVP Status

- **Last verified**: 2026-06-08
- **Backend direction**: ERPNext / Frappe
- **Frontend direction**: Next.js / React / Tailwind / Persian RTL
- **First deployable MVP**: Document Control vertical slice

## Current Summary

PKSP's internal ERP work is now centered on an ERPNext/Frappe backend with a Persian RTL Next.js frontend. ERPNext/Frappe is the system of record. Next.js is the white-labeled operational shell and BFF layer for PKSP users.

The old Django/Opsflow platform is no longer the implementation direction. Its docs are retained only as archived business/reference material under [Opsflow Django Baseline Docs](../archive/2026-06/README.md).

## Current Implementation State

| Area | Status |
|------|--------|
| ERPNext local backend | Local Docker sandbox exists in `erpnext-app/`. |
| Custom Frappe app | `pksp_erp` exists with document DocTypes and whitelisted document APIs. |
| Next.js frontend | `` exists with Persian RTL app shell, BFF routes, and document screens. |
| Authentication | Next.js session bridge to ERPNext is implemented for local/live smoke flows. |
| Document Control | Most mature vertical slice; MVP UI is stabilized and post-MVP panels are hidden unless ERPNext exposes live capabilities. |
| Correspondence | Not MVP-ready; currently fixture-backed in the frontend. |
| Tasks, meetings, reports | Not MVP-ready; placeholder or future-module state. |
| Production deployment | Local staging package and handoff evidence are ready; real staging/prod infrastructure remains pending. |

## First MVP Scope

The first MVP is **Document Control**, not the full ERP.

See the frozen scope document for the exact in/out-of-scope decision per requirement: [Document Control MVP Scope Freeze](document-control-mvp-scope.md).

In scope:

- login/logout with ERPNext-backed session
- Persian RTL authenticated app shell
- document list, detail, create, and metadata edit
- version upload/download/preview
- version restore
- sharing and revocation
- comments and resolving comments
- archive/unarchive and bulk archive
- bulk tags
- export
- final-status and retention/disposal flows where already supported
- live ERPNext browser smoke tests

Out of scope unless deliberately promoted:

- OCR
- digital stamp
- co-editing
- correspondence
- tasks
- meetings
- reports

## Latest Verification

**2026-06-08**: CI readiness evidence artifact path tightened.

- Kimi delegation run: `/Users/erfanyousefifar/.codex/kimi-runs/pksp-96dba3ba/20260608T084216Z`, session `session_358d3c1c-933e-451b-93bc-8706b84da474`. The wrapper timed out at `1800` seconds, but Kimi reported complete; Codex inspected the actual artifacts and repaired the missing explicit CI report-only readiness mode before accepting the change.
- `.github/workflows/pksp-mvp-smoke.yml` now has an `evidence-bundle` job after backend, frontend, and fixture-smoke checks pass. It uploads `mvp-acceptance-evidence`, `mvp-readiness-evidence`, and `pksp-evidence-bundle` artifacts.
- The evidence job is secret-safe: it does not import live ERPNext secrets, registry credentials, real `.env` files, or staging deployment inputs.
- `scripts/pksp-mvp-readiness-evidence.sh` now supports `PKSP_EVIDENCE_ROOT` and explicit `PKSP_READINESS_CI_REPORT_ONLY=1`. In CI report-only mode, missing historical/local evidence bundles are reported as `BLOCKED` and the bundle can still be uploaded from a fresh runner. Default operator mode remains strict: missing local seeded permission evidence still makes readiness `NOT_READY`.
- The local seeded permission gate now requires the actual seeded local permission bundle with nested `staging-evidence/summary.json`; a dry-run-only local permission bundle no longer falsely satisfies that gate.
- Real staging still requires the same external inputs: real `pksp_erp` Git URL, real Frappe Docker checkout, ERPNext and Next.js image digests, staging env/secrets, live smoke, staging permission replay, backup/restore, browser review, and pilot sign-off.

**2026-06-08**: ERPNext app-source operator handoff tightened.

- Kimi delegation run: `/Users/erfanyousefifar/.codex/kimi-runs/pksp-96dba3ba/20260608T073348Z`, session `session_92328c99-eb70-42d4-977b-47dc6cd504d9`. The wrapper timed out at `1800` seconds, but Kimi reported the goal complete. Codex verified the actual changes and repaired the missing operator-export/readiness-strict pieces before accepting the work.
- `scripts/pksp-erpnext-app-source-publish-evidence.sh` now writes `operator-export.env` and `operator-next-commands.md` when a real or rehearsal Git URL produces a validated `apps.resolved.json`. These files give the operator the exact `PKSP_ERPNEXT_APPS_JSON`, app-source Git values, BuildKit preflight command, real image-build command, and strict readiness command without secrets.
- Latest local Git-source publish proof: `.pksp-evidence/erpnext-app-source-publish/20260608-115211/` passed with `13` checks passed, `0` failed, and `2` honest skips. It used the local bare Git rehearsal URL, validated remote ref, generated `apps.resolved.json`, and wrote both operator handoff files.
- `scripts/pksp-mvp-readiness-evidence.sh` strict mode now validates `PKSP_ERPNEXT_APPS_JSON` content, not just file existence: valid JSON list, ERPNext `version-16`, non-placeholder custom app source, no `__SET_*` placeholders, no inline URL credentials, and custom URL matching `PKSP_ERP_APP_GIT_URL` when provided.
- Strict readiness validation was verified with temporary non-secret env files: a valid apps manifest made S1-S4 READY and kept status `LOCAL_READY_STAGING_BLOCKED`; a placeholder custom app URL correctly made S1 `NOT_READY`.
- `scripts/pksp-erpnext-image-buildkit-preflight.sh` now performs stricter apps manifest checks, including required URL/branch fields and duplicate URL rejection. Default dry-run still passes safely without real build inputs.
- Codex verification passed: Bash syntax, default app-source publish evidence (`4` passed, `0` failed, `7` skips), local bare-Git app-source publish evidence (`13` passed, `0` failed, `2` skips), strict readiness positive/negative apps manifest tests, default BuildKit preflight (`5` passed, `0` failed, `4` skips), staging package validation (`191` passed, `0` failed, `3` skips), and clean `git diff --check`.
- Real staging still requires a real standalone `pksp_erp` Git URL, real Frappe Docker checkout, ERPNext image digest, registry publish, staging secrets, live smoke, permission replay, backup/restore, browser review, and pilot sign-off.

**2026-06-08**: MVP readiness evidence report layer added.

- `scripts/pksp-mvp-readiness-evidence.sh` now generates the operator roll-up for the first MVP under `.pksp-evidence/mvp-readiness/<timestamp>/`.
- The bundle is secret-safe and contains `SUMMARY.md`, `summary.json`, `readiness-report.md`, `evidence-map.md`, `next-actions.md`, and `blocking-items.md`; it does not copy raw logs or real `.env` files.
- Default mode performs lightweight local checks (`git diff --check`, Bash syntax, and staging package validation), maps the latest local evidence bundles, and reports real staging/pilot requirements as blocked until external infrastructure, secrets, image digests, staging smoke, permission replay, backup/restore, browser review, and pilot sign-off exist.
- Strict mode (`PKSP_READINESS_STRICT=1`) additionally verifies the operator has provided real non-committed ERPNext env, Next.js env, live-smoke env, and resolved ERPNext `apps.json` paths without printing secret values.
- The readiness report is integrated into `scripts/pksp-pre-staging-gate.sh`, `scripts/pksp-staging-package-check.sh`, `deploy/staging/README.md`, `deploy/staging/MANIFEST.md`, `docs/docs/pksp-platform/docs/06-operations/runbooks/STAGING_BRING_UP.md`, and the MVP acceptance checklist.
- Latest verified run: `.pksp-evidence/mvp-readiness/20260608-105916/` completed with `11` ready gates, `0` not-ready gates, `11` blocked staging/pilot gates, and overall status `LOCAL_READY_STAGING_BLOCKED`.
- Full local pre-staging verification after this integration passed with `21` checks passed, `0` failed, and `1` expected backup/restore opt-in skip. The nested PR gate passed backend checks, frontend install/lint/typecheck, `548` Vitest tests, production build, and `8` Persian RTL fixture Playwright checks; live ERPNext staging smoke remains skipped until real staging opt-in is configured.
- Current meaning: local Document Control MVP evidence is assembled and readable; the first MVP is not deployable to users until the external staging actions in `next-actions.md` are completed and verified.

**2026-06-08**: Staging inputs doctor added.

- `scripts/pksp-staging-inputs-doctor.sh` is a secret-safe diagnostic that validates all staging inputs (env files, `apps.json`, tooling, DNS) before the first MVP bring-up.
- The script never prints secret values. It reports variable names, file paths, and presence/absence/status only.
- Default mode passes with warnings/skips when real inputs are absent. Strict mode (`PKSP_STAGING_INPUTS_DOCTOR_STRICT=1`) fails on missing or placeholder inputs.
- It writes a timestamped evidence bundle to `.pksp-evidence/staging-inputs-doctor/<timestamp>/` containing `diagnosis-report.md`, `next-actions.md`, `SUMMARY.md`, and `summary.json`.
- The doctor is integrated into `scripts/pksp-pre-staging-gate.sh` (opt-in via `PKSP_RUN_STAGING_INPUTS_DOCTOR=1`), `scripts/pksp-staging-package-check.sh`, `scripts/pksp-mvp-readiness-evidence.sh`, `deploy/staging/README.md`, `deploy/staging/MANIFEST.md`, and the Staging Bring-Up runbook.

**2026-06-08**: Permission evidence 7.5 share audit proof automated.

- `scripts/pksp-share-audit-api-proof.py` is the direct Frappe API proof for acceptance 7.5. It authenticates to Frappe as User A, calls `pksp_erp.api.documents.share_document` with a unique evidence message, reads the document via `frappe.client.get`, and verifies the `PKSP Document Share` child row contains `recipient`, `shared_by`, `shared_at`, and `message`. It then calls `pksp_erp.api.documents.revoke_document_share`, verifies the same row retains the original audit fields plus `revoked`, `revoked_at`, `revoked_by`, and `revoke_reason`, and proves no active share remains for the evidence recipient.
- The proof is wired into `scripts/pksp-staging-permission-evidence.sh` (section 3c) and `scripts/pksp-local-permission-evidence.sh` (section 3e). Both runners report 7.5 PASS when the direct proof passes, FAIL when it fails, and MANUAL when opt-in or check toggle is off.
- Environment variable fallback chain: `PKSP_SHARE_AUDIT_FRAPPE_BASE_URL` → `PKSP_BULK_API_FRAPPE_BASE_URL` → `FRAPPE_BASE_URL`; `PKSP_SHARE_AUDIT_USER_EMAIL` → `PKSP_PERMISSION_USER_A_EMAIL`; `PKSP_SHARE_AUDIT_USER_PASSWORD` → `PKSP_PERMISSION_USER_A_PASSWORD`; `PKSP_SHARE_AUDIT_RECIPIENT_EMAIL` → `PKSP_PERMISSION_USER_B_EMAIL`; `PKSP_SHARE_AUDIT_FIXTURE_DOC` → `PKSP_PERMISSION_FIXTURE_DOC_REVOKE`.
- The proof writes structured JSON evidence `7.5-share-audit-api-proof.json` to the configured evidence directory and exits non-zero on missing env, failed auth, missing row, missing metadata, unexpected status, or cleanup/revocation failure.
- `scripts/pksp-staging-package-check.sh` now verifies `pksp-share-audit-api-proof.py` is executable. `deploy/staging/permission-evidence.env.example` documents the optional override variables.
- `scripts/pksp-mvp-acceptance-evidence-runner.sh` notes for 7.5 now describe the direct Frappe API proof instead of stating audit-log inspection remains manual.
- This does not prove ERPNext audit-log table entries (e.g., `Version` or `Activity Log`) contain share events; it proves the `PKSP Document Share` child row itself is auditable and retains revocation metadata.

**2026-06-08**: Document permission hardening verified locally.

- `pksp_erp` now has explicit `PKSP Document` permission hooks: managers bypass intentionally, owners keep full document access, active non-revoked/non-expired shares grant read access, unrelated users cannot read private drafts, and non-draft visibility falls back to DocType-level read rules.
- The backend no longer grants `All` role read permission on `PKSP Document`; the app scaffold check verifies this and verifies the hook registration in `hooks.py`.
- Commenting is read-gated so shared read-only users can comment, while resolving comments and edit/upload/archive actions stay write-gated.
- Staging permission fixture guidance now uses existing non-bypassing roles: User A, User B, and the view-only account use `PKSP Document User` only, the unauthorized account has no PKSP document role, and manager roles are explicitly forbidden for evidence accounts unless proving manager bypass.
- Codex verification passed: Bash syntax, DocType JSON validity, focused permission/mapping unit tests (`132` tests), full `erpnext-app/scripts/check-pksp-app.sh` (`146` tests, `4` skipped because Frappe is absent locally), clean `git diff --check`, staging permission evidence dry-run (`5` passed, `0` failed, `4` honest skips), staging package validation (`171` passed, `0` failed, `3` skipped), Next.js typecheck, Next.js lint, and full Vitest (`99` files, `548` tests).
- This proves local permission policy and evidence tooling only. Real staging permission evidence still requires provisioned staging users, fixture documents, secrets, and `PKSP_RUN_STAGING_PERMISSION_EVIDENCE=1` against the staging Next.js shell and ERPNext backend.

**2026-06-08**: Staging permission fixture seeder added.

- `erpnext-app/apps/pksp_erp/pksp_erp/setup/seed_permission_evidence.py` idempotently creates the four evidence users and six fixture groups required by acceptance checks 7.3-7.9.
- The B-only direct-download fixture and the User-A-owned share/revoke fixture are separate; operators export `PKSP_PERMISSION_FIXTURE_DOC_SHARED_B` for 7.4 and `PKSP_PERMISSION_FIXTURE_DOC_REVOKE` for 7.6.
- The seeder enforces strict role safety: it refuses to run if evidence users already have `System Manager` or `PKSP Document Manager`, unless the operator explicitly passes `remove_bypass_roles=True` (or `PKSP_PERMISSION_SEED_REMOVE_BYPASS_ROLES=1` via the shell wrapper).
- The unauthorized account also cannot silently retain `PKSP Document User`; the seeder raises unless the operator explicitly opts into removing forbidden roles.
- It returns fixture document names in an `operator_export` block so operators can copy them into `PKSP_PERMISSION_FIXTURE_DOC_*` environment variables without guessing names.
- Passwords are required arguments and are never echoed in the return value or logs.
- `erpnext-app/scripts/seed-staging-permission-evidence.sh` is the thin bench-execute wrapper for local Docker stacks; it validates inputs, redacts passwords in output, and prints the exact export lines operators need.
- Unit tests in `erpnext-app/apps/pksp_erp/pksp_erp/tests/test_seed_permission_evidence.py` verify the validation helpers, idempotency logic, and result structure without requiring a live Frappe site.
- The seeder is integrated into `erpnext-app/scripts/check-pksp-app.sh`, `scripts/pksp-staging-package-check.sh`, `scripts/pksp-pre-staging-gate.sh`, `docs/docs/pksp-platform/docs/06-operations/runbooks/STAGING_BRING_UP.md`, and the MVP acceptance checklist.
- Codex verification passed: focused seeder tests (`11`), full `erpnext-app/scripts/check-pksp-app.sh` (`157` tests, `4` Frappe-absent skips), Bash syntax, Python compile, clean `git diff --check`, staging package validation (`171` passed, `0` failed, `3` skipped), staging permission evidence dry-run (`5` passed, `0` failed, `4` honest skips), Next.js typecheck, Next.js lint, and full Vitest (`99` files, `548` tests).
- This proves the fixture creation tooling only. Real staging permission evidence still requires a provisioned staging environment, the opt-in evidence runner, and Playwright against the staging Next.js shell and ERPNext backend.

**2026-06-08**: Local ERPNext opt-in permission evidence passed.

- `scripts/pksp-local-permission-evidence.sh` now supports both a safe default mode (fixture-mode UI surface evidence, exits 0, no live ERPNext) and an opt-in seeded ERPNext path gated by `PKSP_RUN_LOCAL_PERMISSION_EVIDENCE=1`.
- Default mode runs the fixture Playwright spec against the local Next.js dev server and writes `.pksp-evidence/local-permission/<timestamp>/` with honest skips/blockers.
- Opt-in mode checks the local ERPNext Docker stack, seeds permission evidence fixtures via `erpnext-app/scripts/seed-staging-permission-evidence.sh`, reads the generated fixture names from `output/seed-output.json`, then runs `scripts/pksp-staging-permission-evidence.sh` against `http://127.0.0.1:3100` (default) with all required `PKSP_PERMISSION_FIXTURE_DOC_*` variables, including `PKSP_PERMISSION_FIXTURE_DOC_REVOKE`.
- Opt-in mode uses deterministic non-secret local fixture passwords by default and still allows operators to override all user/password environment variables for non-disposable environments.
- The seeder wrapper now supports `PKSP_PERMISSION_SEED_OUTPUT_JSON` to write a machine-readable, non-secret JSON file containing `operator_export`, user emails, status, and timestamp. No passwords are written to this file.
- The seeder wrapper now passes Frappe `bench execute --kwargs` as a Python literal, not JSON, and extracts fixture exports robustly from raw bench output.
- The local Docker ERPNext site has `pksp_erp` installed/migrated via `erpnext-app/scripts/install-pksp-app-local.sh`; the script completed with ERPNext `/api/method/ping` returning `pong`.
- `pksp_erp.setup.seed_permission_evidence.seed` now ensures the `PKSP Document User` custom DocPerm required for seeded local evidence is present. The permission hook remains stricter at record level: owners/managers can write/share, active shares grant read only, unrelated users cannot read private drafts, and non-owners cannot write/share.
- Latest Codex-verified opt-in run: `.pksp-evidence/local-permission/20260608-095229/` passed with `14` checks passed, `0` failed, and `0` skipped. It seeded local ERPNext, ran nested Playwright evidence against the Persian Next.js shell, and ran direct Frappe API proofs for 7.5 share audit and 7.9 bulk permission enforcement.
- Latest nested permission evidence: `.pksp-evidence/local-permission/20260608-095229/staging-evidence/` passed with `27` checks passed, `0` failed, `0` skipped, `7` screenshots, and direct proof artifacts under `artifacts/`. Checks 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, and 7.9 are automated PASS locally via direct Frappe API proof (7.5, 7.9) and Playwright (7.3, 7.4, 7.6, 7.7, 7.8).
- Permission check 7.4 now uses an authenticated Playwright API request with the logged-in User A browser session against `/api/documents/<fixture>/download`; the latest artifact records the expected `404` / `not_found` denial for a document shared only with User B.
- Permission check 7.9 now uses `scripts/pksp-bulk-permission-api-proof.py` to authenticate directly to Frappe as User A, attempt mixed bulk tag/archive requests containing a writable User-A-owned document plus an unreadable User-B draft, assert both requests return `403` / `PermissionError`, and verify the permitted document's tags/archive state remain unchanged. A non-destructive owned-document control also returns `200 OK`.
- The local permission evidence summary now copies nested staging check statuses directly and writes clean operator-facing automation notes. Latest opt-in acceptance bundle `.pksp-evidence/mvp-acceptance/20260608-083628/` completed with `32` passed, `0` failed, `25` skipped, and `26` manual. Permission checks 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, and 7.9 are reported as PASS via direct Frappe API proof (7.5, 7.9) and Playwright (7.3, 7.4, 7.6, 7.7, 7.8).
- The runner is integrated into `scripts/pksp-pre-staging-gate.sh` (default dry-run), `scripts/pksp-staging-package-check.sh` (file existence and doc references), `deploy/staging/README.md`, `docs/docs/pksp-platform/docs/06-operations/runbooks/STAGING_BRING_UP.md`, and `docs/docs/pksp-platform/docs/07-pilot-and-roadmap/mvp-acceptance-checklist.md`.
- Fixture-mode UI evidence is clearly distinguished from opt-in seeded ERPNext permission evidence in reports and summaries.
- Codex verification passed: Bash syntax for evidence scripts, Python compile for both direct proof scripts, focused ERPNext permission/seed tests (`22` tests), full backend check via the acceptance runner, Next.js install/lint/typecheck/unit/build via the acceptance runner, staging package validation (`180` passed, `0` failed, `3` skipped), opt-in local permission evidence, MVP acceptance evidence with local opt-in, strict staging handoff bundle, and clean `git diff --check`.
- This proves local seeded ERPNext permission evidence and the Persian Next.js permission shell against the local Docker stack. Real staging/prod evidence still requires real staging infrastructure, non-default secrets, staging live smoke, staging backup/restore, staging replay of permission evidence, and pilot sign-off.

**2026-06-08**: Staging bring-up runbook added.

- `docs/docs/pksp-platform/docs/06-operations/runbooks/STAGING_BRING_UP.md` is now the unified operator sequence from local evidence to a real ERPNext + Persian RTL Next.js staging environment.
- It covers local pre-staging evidence, standalone `pksp_erp` source publishing, resolved `apps.json`, ERPNext BuildKit image path, Next.js image publish path, strict staging seal, live smoke, permission evidence, backup/restore rehearsal, MVP acceptance, pilot go/no-go, rollback, and evidence capture.
- The runbook is discoverable from the staging package README/manifest, operations index, pre-staging gate, ERPNext deployment runbook, Next.js deployment runbook, and this status page.
- `scripts/pksp-staging-package-check.sh` now verifies the bring-up runbook exists and that key docs reference it.
- This does not provision staging. Real staging infrastructure, secrets, registry digests, live smoke, staging backup/restore, permission evidence, and pilot signoff remain pending.

**2026-06-07**: Full local Document Control live gate passed against ERPNext.

- The full local PR gate was rerun with `PKSP_RUN_LIVE_SMOKE=1`, `FRAPPE_BASE_URL=http://localhost:8080`, and the local ERPNext smoke user.
- Result: `20` checks passed, `0` failed, `0` skipped.
- Coverage included backend app scaffold checks, frontend dependency install, lint, typecheck, full unit suite (`99` files, `548` tests), production build, Persian RTL fixture Playwright smoke, and the complete non-upload live ERPNext matrix: health, read, create, download/preview, metadata edit, share/revoke, version restore, workflow controls, exports, bulk tags, bulk archive, retention/disposal, and comments.
- The metadata-edit smoke now reflects the MVP behavior that archive/final-status controls are live when ERPNext grants capability, and the workflow-controls smoke verifies persisted final-status/archive-state UI after refresh rather than relying on transient success text.
- This proves the local deployable Document Control slice. External staging provisioning, staging live smoke, staging backup/restore rehearsal, and pilot acceptance remain pending.

**2026-06-07**: Local ERPNext backup/restore rehearsal passed.

- `erpnext-app/scripts/backup-restore-rehearsal.sh` now creates a full local backup with SQL, public files, and private files; restores into a timestamped disposable site; verifies `erpnext`, `pksp_erp`, `frappe.ping`, and restored `PKSP Document` count; then drops only the disposable restore site.
- Codex verification passed for `erpnext-app/scripts/check-local-stack.sh`, `bash -n erpnext-app/scripts/backup-restore-rehearsal.sh`, and `erpnext-app/scripts/backup-restore-rehearsal.sh`.
- The verified local run used source site `frontend`, found `166` `PKSP Document` records, restored into `pksp-restore-<timestamp>`, matched the restored document count to source, and left no `pksp-restore-*` site behind.
- This proves local backup/restore mechanics only. External backup storage, scheduled staging/production backups, and staging restore rehearsal remain pending.

**2026-06-07**: Local pre-staging gate passed.

- `scripts/pksp-pre-staging-gate.sh` is now the one-command local readiness gate before staging. It runs `git diff --check`, shell syntax checks, workflow YAML validation, artifact/documentation reference checks, the Next.js container package check, the Next.js image publish evidence dry-run, the ERPNext backend staging package check, the ERPNext image BuildKit preflight, the staging package scaffold check, the staging seal check, the strict staging seal rehearsal, the ERPNext app Git-source rehearsal, the Persian RTL browser evidence, the Next.js security session evidence, the staging permission evidence dry-run, the safe staging handoff evidence bundle, and the full `scripts/pksp-mvp-pr-gate.sh`.
- Latest default run, captured in `.pksp-evidence/mvp-acceptance/20260607-191848/output/0.1-pre-staging-gate.log`, passed with `19` checks passed, `0` failed, and `1` intentionally skipped backup/restore rehearsal. The nested Next.js container check passed with `28` checks passed, `0` failed, and `2` skipped Docker build/smoke checks because build opt-in was not set. The nested Next.js image publish evidence dry-run wrote `.pksp-evidence/nextjs-image-publish/20260607-191848/` with `3` checks passed, `0` failed, and `5` honest skips because no registry target or push opt-in was provided. Current ERPNext backend staging package validation passes with `65` checks passed, `0` failed, and `5` skipped optional checks by default, or `68` passed, `0` failed, and `4` skipped with `PKSP_ERPNEXT_VALIDATE_APP=1`. Current ERPNext image BuildKit preflight writes `.pksp-evidence/erpnext-image-buildkit-preflight/20260607-191849/` and passes in dry-run mode with `2` checks passed, `0` failed, and `3` skipped until a real Frappe Docker checkout and resolved apps manifest are provided. Current staging package validation passes with `155` checks passed, `0` failed, and `3` skipped real-env validations because real staging env paths were not provided. The staging seal check passes with `2` top-level checks passed, `0` failed, and `6` skipped real-input/image checks. The strict staging seal rehearsal, ERPNext app Git-source rehearsal, Persian RTL browser evidence, Next.js security session evidence, staging permission evidence dry-run, ERPNext app source publish evidence, and safe staging handoff bundle all pass and produce local evidence bundles. The nested PR gate passed with `7` deterministic checks passed, `0` failed, and `13` live smoke checks skipped because staging opt-in was not configured.
- Backup/restore opt-in run passed with `PKSP_RUN_BACKUP_RESTORE_REHEARSAL=1`: `12` checks passed, `0` failed, `0` skipped, including local stack check and disposable restore proof with `166` restored `PKSP Document` records.
- This proves local pre-staging packaging readiness only. Staging provisioning, staging live smoke, encrypted external backup storage, staging restore rehearsal, and pilot acceptance remain pending.

**2026-06-07**: Next.js image publish evidence guardrail added.

- `scripts/pksp-nextjs-image-publish-evidence.sh` captures safe, repeatable publish readiness evidence for the Persian RTL Next.js shell. It does not push, tag, deploy, or require registry credentials by default.
- Default dry-run verification passed at `.pksp-evidence/nextjs-image-publish/20260607-124304/` with `3` checks passed, `0` failed, and `5` skipped. Strict missing-input proof failed as expected when `PKSP_NEXTJS_IMAGE_PUBLISH_STRICT=1` was set without `PKSP_NEXTJS_REGISTRY_IMAGE`.
- No-push registry target readiness passed at `.pksp-evidence/nextjs-image-publish/20260607-124327/` with `5` checks passed, `0` failed, and `3` skipped, proving the sanitized `docker tag` and `docker push` commands can be recorded without contacting a registry.
- The publish evidence command is integrated into `scripts/pksp-pre-staging-gate.sh`, `scripts/pksp-staging-package-check.sh`, `scripts/pksp-mvp-acceptance-evidence.sh`, `deploy/staging/MANIFEST.md`, and the Next.js deployment/pre-staging runbooks.
- Real staging still needs `PKSP_NEXTJS_REGISTRY_IMAGE=<real-registry>/<image>:<tag>` and, only in a prepared authenticated registry environment, `PKSP_PUSH_NEXTJS_IMAGE=1` so the evidence bundle captures the pushed tag/digest and deployment log.

**2026-06-07**: ERPNext backend staging package verified.

- `deploy/staging/erpnext-apps.json.example` now defines the Frappe Docker apps manifest template for ERPNext `version-16` plus the canonical `__SET_PKSP_ERP_APP_GIT_URL__` app source placeholder.
- `scripts/pksp-erpnext-backend-staging-check.sh` verifies the ERPNext env template, apps manifest template, `pksp_erp` app scaffold, DocTypes, backend tests, local compose readiness, runbook references, and optional real-env/live-staging/image-build paths without printing secrets. The image-build path now uses the current Frappe Docker `images/layered/Containerfile` and BuildKit `--secret=id=apps_json,src=...` instead of the stale `APPS_JSON_BASE64` build-arg.
- Codex verification passed for Bash syntax, `git diff --check`, default backend package validation (`65` passed, `0` failed, `5` skipped), app-validation mode (`68` passed, `0` failed, `4` skipped), ERPNext image BuildKit preflight default mode (`2` passed, `0` failed, `3` skipped), strict-missing preflight negative proof (expected failure), valid temporary checkout/apps preflight proof (passed without building), staging package validation (`155` passed, `0` failed, `3` skipped), default pre-staging gate (`19` passed, `0` failed, `1` skipped), staging seal check (`2` passed, `0` failed, `6` skipped), strict staging seal rehearsal, ERPNext app Git-source rehearsal, Next.js image publish evidence, Persian RTL browser evidence, Next.js security session evidence, staging permission evidence dry-run, ERPNext app source publish evidence, safe staging handoff bundle, and MVP acceptance evidence (`25` passed, `0` failed, `25` skipped, `33` manual).
- The latest dry-run BuildKit preflight evidence writes `.pksp-evidence/erpnext-image-buildkit-preflight/20260607-191849/` with `SUMMARY.md`, `summary.json`, and `preflight-report.md`.
- The real ERPNext image build remains intentionally pending until a real Frappe Docker checkout and non-placeholder `apps.json` are supplied. Use `scripts/pksp-erpnext-image-buildkit-preflight.sh` to validate the build path and print a sanitized BuildKit command without running Docker by default; set `PKSP_BUILD_ERPNEXT_IMAGE=1` to run the real build.

**2026-06-07**: Staging package scaffold verified.

- `deploy/staging/` now contains the non-secret staging handoff package: README, manifest, ERPNext env example, ERPNext apps manifest example, Next.js env example, live-smoke env example, and local Next.js validation compose.
- `scripts/pksp-staging-package-check.sh` validates required package files, required env variable names, prerequisite script executability, runbook references, and optional real-env files without printing secret values.
- Codex verification passed for Bash syntax, `git diff --check`, direct staging package validation (`155` passed, `0` failed, `3` skipped real-env validations), default pre-staging gate (`19` passed, `0` failed, `1` skipped), staging seal check (`2` passed, `0` failed, `6` skipped), strict staging seal rehearsal, ERPNext image BuildKit preflight, Next.js image publish evidence, ERPNext app Git-source rehearsal, Persian RTL browser evidence, Next.js security session evidence, staging permission evidence dry-run, ERPNext app source publish evidence, and safe staging handoff bundle.
- This makes the repository locally staging-ready, but it does not provision staging or prove real staging credentials, live smoke, external backup storage, or pilot acceptance.

**2026-06-07**: Staging seal check added.

- `scripts/pksp-staging-seal-check.sh` is the operator-safe staging seal validation that runs before deployment. It reuses existing checks (staging package scaffold, ERPNext backend with app validation), validates real env files against their examples without echoing values, validates a real `apps.json` for ERPNext `version-16` and a non-placeholder custom app source, and supports optional Next.js and ERPNext image evidence checks.
- Default mode passes locally with skips when real inputs are absent (`2` top-level checks passed, `0` failed, `6` skipped when strict mode is off; nested package/backend checks also passed).
- Strict mode (`PKSP_STAGING_SEAL_STRICT=1`) fails fast when required real staging inputs are missing or contain placeholders. Positive strict-mode verification passed with safe temporary non-secret env files and a valid `apps.json` (`48` passed, `0` failed, `2` skipped). Negative strict-mode verification correctly failed when given the placeholder `erpnext-apps.json.example`.
- The seal check is integrated into `scripts/pksp-pre-staging-gate.sh`, `scripts/pksp-staging-package-check.sh`, and the staging runbooks/docs for discoverability.
- Real staging credentials, live staging smoke, external backup storage, staging restore rehearsal, and pilot acceptance remain pending.

**2026-06-07**: Strict staging seal rehearsal added.

- `scripts/pksp-staging-seal-rehearsal.sh` creates safe, deterministic, non-secret temporary env files from `deploy/staging/*.env.example`, generates a valid non-placeholder `apps.json` with ERPNext `version-16` and a placeholder custom app URL, then runs positive strict seal (expect PASS) and negative strict seal against the committed placeholder template (expect FAIL).
- The latest run writes `.pksp-evidence/staging-seal-rehearsal/20260607-165014/` with `SUMMARY.md`, `summary.json`, `evidence-report.md`, `generated-inputs-manifest.md` (variable names only, no values), and positive/negative seal logs.
- Codex verification passed for Bash syntax, `git diff --check`, positive strict seal (`48` passed, `0` failed, `2` skipped), negative strict seal (`46` passed, `1` failed, `2` skipped; the single expected failure is the placeholder `__SET_PKSP_ERP_APP_GIT_URL__` in the committed template), valid JSON outputs, and no generated dummy values in public evidence files.
- The rehearsal is referenced from `deploy/staging/README.md`, `deploy/staging/MANIFEST.md`, `docs/docs/pksp-platform/docs/06-operations/runbooks/PRE_STAGING_RELEASE_GATE.md`, and this status page.
- Real staging credentials, live staging smoke, external backup storage, staging restore rehearsal, and pilot acceptance remain pending.

**2026-06-07**: MVP acceptance evidence runner added.

- `scripts/pksp-mvp-acceptance-evidence.sh` is the operator entrypoint for the acceptance evidence runner; it delegates to `scripts/pksp-mvp-acceptance-evidence-runner.sh`.
- The runner automates the automatable checks from the [MVP Acceptance Checklist](mvp-acceptance-checklist.md), collects command outputs, and produces a timestamped `.pksp-evidence/mvp-acceptance/<timestamp>/` bundle with `SUMMARY.md`, `summary.json`, `evidence-report.md`, `redacted-inputs.md`, and `remaining-blockers.md`.
- Latest default run writes `.pksp-evidence/mvp-acceptance/20260607-191848/` and passes locally with `25` checks passed, `0` failed, `25` skipped, and `33` manual evidence items. Section 6 is automated locally through the Persian RTL browser evidence runner, and section 7.1/7.2/7.10 are automated locally through the Next.js security session evidence runner. Live smoke, image builds, image publish evidence with a real registry, backup/restore, staging-only permission checks, and pilot go/no-go remain skipped or manual until the required opt-ins and staging inputs exist.
- The runner is referenced from the acceptance checklist, staging manifest, and pre-staging release gate runbook.
- Real staging live smoke, backup/restore rehearsal, staging browser review, staging permission replay, and pilot go/no-go remain pending until staging is provisioned.

**2026-06-07**: Persian RTL browser evidence added.

- `scripts/pksp-persian-rtl-browser-evidence.sh` captures local fixture-mode Playwright browser evidence for the Persian RTL Document Control shell without live ERPNext, secrets, deploys, or pushes.
- It writes `.pksp-evidence/persian-rtl-browser/<timestamp>/` with `SUMMARY.md`, `summary.json`, `evidence-report.md`, `output/playwright.log`, and PNG screenshots for document list, document detail, create-document mobile flow, Jalali dates, no-console/static-asset checks, and deferred MVP panel absence.
- `scripts/pksp-mvp-acceptance-evidence-runner.sh` now uses this command for section 6, reducing local acceptance manual items by converting Persian RTL browser checks into automated local evidence. The staging go/no-go still requires real staging browser review and screenshots.
- The evidence is included in `scripts/pksp-pre-staging-gate.sh`, `scripts/pksp-staging-package-check.sh`, `scripts/pksp-staging-handoff-bundle.sh`, `deploy/staging/MANIFEST.md`, `deploy/staging/README.md`, the pre-staging runbook, and the MVP acceptance checklist.
- Latest run writes `.pksp-evidence/persian-rtl-browser/20260607-191854/` and passes with `5` checks passed, `0` failed, `0` skipped, and `10` screenshots.

**2026-06-07**: Next.js security session evidence added.

- `scripts/pksp-nextjs-security-session-evidence.sh` captures local browser/API evidence for the unauthenticated Next.js session boundary without live ERPNext, real secrets, deploys, or pushes.
- It runs ERPNext-enabled local Playwright with an unreachable local `FRAPPE_BASE_URL`, a deterministic non-secret test `AUTH_SESSION_SECRET`, and no Frappe API key/secret values.
- It automates acceptance 7.1, 7.2, and 7.10 locally: protected document pages redirect to `/login`, protected document BFF endpoints reject unauthenticated requests with `401` or `403`, and browser-visible page content/responses/window keys do not expose Frappe credentials or the auth session secret.
- It writes `.pksp-evidence/nextjs-security-session/<timestamp>/` with `SUMMARY.md`, `summary.json`, `evidence-report.md`, `output/playwright.log`, PNG screenshots, and structured API/browser audit artifacts.
- It does not prove cross-user ERPNext record permission rules for 7.3-7.9; those remain live staging/manual checks.
- Latest run writes `.pksp-evidence/nextjs-security-session/20260607-191900/` and passes with `7` checks passed, `0` failed, `0` skipped, `2` screenshots, and `4` structured artifacts.

**2026-06-07**: Staging permission evidence runner added.

- `scripts/pksp-staging-permission-evidence.sh` is the opt-in staging permission evidence runner for acceptance checks 7.3 through 7.9. It is safe by default: without `PKSP_RUN_STAGING_PERMISSION_EVIDENCE=1` it honestly skips all checks, writes `.pksp-evidence/staging-permission/<timestamp>/`, and exits 0.
- With opt-in enabled, it validates required fixture inputs (staging base URL, test account emails/passwords, fixture document names/IDs, and check toggles), then runs a Playwright spec against the staging Next.js shell and ERPNext backend.
- The Playwright spec (`tests/e2e/staging-permission-evidence.spec.ts`) automates 7.3, 7.6, 7.7, and 7.8 when fixture inputs are present. Check 7.4 is automated via Playwright authenticated API request (expects 404). Checks 7.5 and 7.9 are automated via direct Frappe API proof (`pksp-share-audit-api-proof.py` and `pksp-bulk-permission-api-proof.py`), bypassing the UI to prove backend auditable share rows and bulk permission enforcement.
- It writes `.pksp-evidence/staging-permission/<timestamp>/` with `SUMMARY.md`, `summary.json`, `evidence-report.md`, `redacted-inputs.md`, `remaining-blockers.md`, `output/playwright.log`, PNG screenshots, and structured JSON artifacts.
- The runner is integrated into `scripts/pksp-mvp-acceptance-evidence-runner.sh` (default MANUAL for 7.3-7.9; with `PKSP_ACCEPTANCE_RUN_STAGING_PERMISSION_EVIDENCE=1`, each 7.x row follows the per-check status in `staging-permission/summary.json` so unproven/manual checks stay MANUAL), `scripts/pksp-pre-staging-gate.sh`, `scripts/pksp-staging-package-check.sh`, `scripts/pksp-staging-handoff-bundle.sh`, `deploy/staging/README.md`, `deploy/staging/MANIFEST.md`, the MVP acceptance checklist, and this status page.
- Latest dry-run writes `.pksp-evidence/staging-permission/20260607-191902/` and exits 0 with `5` checks passed, `0` failed, and `4` honest skips. Its `summary.json` keeps acceptance 7.3-7.9 as `MANUAL` because no real staging users or fixture documents were provided.
- Real staging users, fixture documents, and permission states remain pending until staging is provisioned.

**2026-06-08**: Safe staging handoff evidence bundle refreshed.

- `scripts/pksp-staging-handoff-bundle.sh` collects the latest non-secret evidence bundles into a single timestamped handoff directory under `.pksp-evidence/staging-handoff/<timestamp>/`.
- It finds and copies only safe files (`SUMMARY.md`, `summary.json`, `evidence-report.md`, `redacted-inputs.md`, `remaining-blockers.md`, `generated-inputs-manifest.md`, checksums, browser screenshots, and structured non-secret browser artifacts) from MVP acceptance, Persian RTL browser evidence, Next.js security session evidence, staging permission evidence, local permission evidence, Next.js image publish, ERPNext image BuildKit preflight, staging seal rehearsal, ERPNext app Git-source rehearsal, ERPNext app source handoff, and ERPNext app source publish bundles. It also includes the non-secret `deploy/staging` scaffold: README, manifest, env examples, apps manifest example, app-source env example, permission evidence env example, and local Next.js validation compose.
- It generates `SUMMARY.md`, `summary.json`, `evidence-report.md`, `input-manifest.md`, `remaining-blockers.md`, and `checksums.sha256` without printing or persisting any secret values.
- The bundle is safe by default: no deploy, no docker push, no registry login, no secret printing, no destructive commands.
- Latest strict run writes `.pksp-evidence/staging-handoff/20260608-095523/` and passes locally with `13` checks passed, `0` failed, `0` skipped. It includes the latest MVP acceptance bundle, Persian RTL browser evidence bundle, Next.js security session evidence bundle, staging permission evidence dry-run bundle, local seeded permission evidence `.pksp-evidence/local-permission/20260608-095229/`, local Git-source app publish proof, `10` copied RTL screenshots, `2` copied security screenshots, `4` copied security artifacts, `7` local permission screenshots, `16` local permission artifacts, `20` nested local staging-evidence safe files, and `9` staging package scaffold files including `permission-evidence.env.example`.
- The bundle is referenced from `deploy/staging/README.md`, `deploy/staging/MANIFEST.md`, `docs/docs/pksp-platform/docs/06-operations/runbooks/PRE_STAGING_RELEASE_GATE.md`, `docs/docs/pksp-platform/docs/07-pilot-and-roadmap/mvp-acceptance-checklist.md`, `scripts/pksp-staging-package-check.sh`, `scripts/pksp-pre-staging-gate.sh`, and this status page.
- Real staging env/secrets, registry digest, ERPNext image build, staging live smoke, staging backup/restore, staging browser review, staging permission replay, and pilot go/no-go remain pending.

**2026-06-07**: ERPNext app source release handoff added.

- `scripts/pksp-erpnext-app-source-handoff.sh` packages the `pksp_erp` custom Frappe app into a clean standalone source copy and versioned release tarball with SHA-256/SHA-512 checksums, generates `apps.template.json`, generates `apps.resolved.json` only when `PKSP_ERP_APP_GIT_URL` is provided, and writes `HANDOFF.md` plus `summary.json`.
- It validates DocType JSON, Python compilation, backend unit tests, app structure completeness, and app manifest sanity before producing any artifact. Failures abort the handoff.
- Default run passes locally with `36` checks passed, `0` failed, and `2` skipped, and writes to `.pksp-evidence/erpnext-app-handoff/<timestamp>/` with `pksp_erp/`, `pksp_erp-<version>.tar.gz`, checksum files, `apps.template.json`, `HANDOFF.md`, and `summary.json`.
- Resolved-manifest mode with a non-secret placeholder URL passes with `37` checks passed, `0` failed, and `1` skipped, generating a non-placeholder `apps.resolved.json`; only real remote validation remains skipped without a real repository.
- Codex verification passed for Bash syntax, `git diff --check`, tarball cache exclusion, `summary.json` validity, template/resolved apps JSON validity, and the full handoff run after placeholder alignment.
- A build-ready `apps.resolved.json` still requires a real standalone app source URL configured via `PKSP_ERP_APP_GIT_URL`.

**2026-06-07**: ERPNext app Git-source rehearsal added.

- `scripts/pksp-erpnext-app-git-source-rehearsal.sh` creates a clean `pksp_erp` source handoff, initializes a local standalone Git working repo, commits it with a local-only identity, clones it as a bare repo, validates `refs/heads/main` with `git ls-remote`, and reruns the handoff with `PKSP_VALIDATE_REMOTE_APP_SOURCE=1`.
- The latest rehearsal writes `.pksp-evidence/erpnext-app-git-source-rehearsal/20260607-165016/` with command logs, `SUMMARY.md`, `summary.json`, `evidence-report.md`, `generated-inputs-manifest.md`, a local bare Git repo, and `validated-handoff/apps.resolved.json`.
- The validated handoff summary reports `apps_resolved_status: PASS`, `remote_check_status: PASS`, `38` checks passed, `0` failed, and `0` skipped.
- This proves the source shape and ref-validation path without publishing to a real remote. It does not replace the required production/staging standalone Git URL.
- Real staging still requires publishing `pksp_erp` to a reachable Git repository and building the ERPNext image from the real resolved apps manifest.

**2026-06-07**: ERPNext app source publish evidence added.

- `scripts/pksp-erpnext-app-source-publish-evidence.sh` captures safe, repeatable app-source publish readiness evidence for the `pksp_erp` custom Frappe app. It does not push, deploy, or require credentials by default.
- Default dry-run verification passed at `.pksp-evidence/erpnext-app-source-publish/20260607-141632/` with `3` checks passed, `0` failed, and `6` honest skips because no `PKSP_ERP_APP_GIT_URL` was provided. Strict missing-input proof failed as expected at `.pksp-evidence/erpnext-app-source-publish/20260607-141642/` when `PKSP_ERP_APP_SOURCE_PUBLISH_STRICT=1` was set without `PKSP_ERP_APP_GIT_URL`.
- Inline-credential safety proof failed as expected at `.pksp-evidence/erpnext-app-source-publish/20260607-141653/`; the script redacted the URL, skipped handoff to avoid persisting secrets, and Codex verified no raw test credential was written to the generated bundle.
- With a local bare Git URL (from the Git-source rehearsal), the script passed at `.pksp-evidence/erpnext-app-source-publish/20260607-165500/` with `11` checks passed, `0` failed, and `2` skipped, validating `apps.resolved.json` has no placeholders, contains ERPNext `version-16`, and contains a non-placeholder custom app source. It copied `6` safe files from the handoff into the publish evidence bundle and reported `remote_check_status: PASS`.
- The publish evidence command is integrated into `scripts/pksp-pre-staging-gate.sh`, `scripts/pksp-staging-package-check.sh`, `scripts/pksp-staging-handoff-bundle.sh`, `scripts/pksp-mvp-acceptance-evidence-runner.sh`, `deploy/staging/README.md`, `deploy/staging/MANIFEST.md`, and the ERPNext deployment/pre-staging runbooks.
- Real staging still needs `PKSP_ERP_APP_GIT_URL=<real-url>` and, optionally, `PKSP_FRAPPE_DOCKER_DIR` to chain into BuildKit preflight.

**2026-06-07**: Next.js staging container package added.

- `Dockerfile` packages the Persian RTL Next.js shell as a multi-stage image: Bun install/build, Next.js standalone output, Node.js 20 Alpine runtime, non-root `nextjs` user, and runtime env supplied externally.
- `.dockerignore` excludes local env files, node modules, build output, test reports, and other non-runtime context.
- `scripts/pksp-nextjs-container-check.sh` validates the container contract without secrets by default and can opt into a real image build with `PKSP_BUILD_NEXTJS_IMAGE=1`.
- `deploy/staging/compose.nextjs.yml` provides a local validation compose path for the frontend container with an uncommitted `deploy/staging/nextjs.env`.
- Codex verification passed for Bash syntax, `git diff --check`, default container package check (`28` passed, `0` failed, `2` skipped), opt-in Docker build and `/login` smoke (`30` passed, `0` failed, `0` skipped), staging package validation (`76` passed, `0` failed, `3` skipped), and the default pre-staging gate (`10` passed, `0` failed, `1` skipped).
- The Docker build currently emits non-fatal Bun worker-thread compatibility warnings during `next build`, but the build completes, exports the standalone app, and the container serves `/login` with HTTP `200`.
- Staging provisioning and real staging smoke remain pending.

**2026-06-07**: Local live download/preview smoke passed with binary-safe ERPNext file serving.

- The Document Control download/preview path now returns a PKSP-owned `serve_document_file` URL instead of Frappe's default `download_file` handler, avoiding Frappe's text-decoding fallback that corrupted binary files such as PNG.
- The backend serve method preserves document read permission checks, version scan-clean gating, attached `File` ownership checks, and direct binary reads from storage.
- Local ERPNext app reinstall completed successfully with `erpnext-app/scripts/install-pksp-app-local.sh`; ERPNext ping returned `pong`.
- Playwright live download/preview smoke passed against `http://localhost:8080`, creating a fresh document, uploading a PNG, verifying not-scanned links are blocked, marking the transient smoke version clean, and asserting valid PNG bytes from both Next.js BFF proxy endpoints.
- Codex verification passed for `erpnext-app/scripts/check-pksp-app.sh` (`134` backend tests, `3` skipped without Frappe on host), frontend lint/typecheck/unit tests (`99` files, `548` tests), production build, fixture RTL Playwright smoke, `git diff --check`, workflow YAML parsing, local stack connectivity, and the full default local PR gate (`7` deterministic checks passed, `13` live checks skipped without staging opt-in).
- External staging live smoke, staging backup/restore rehearsal, and pilot acceptance remain pending.

**2026-06-06**: Document Control MVP UI surface was stabilized for pilot readiness.

- List management panels for custom views, form templates, classification scheme management, and folder CRUD are hidden unless ERPNext source and matching management capability are live.
- Detail panels for OCR, digital stamp, and co-editing are hidden unless ERPNext exposes a real live capability.
- The Persian RTL fixture browser smoke now asserts that deferred MVP panels are absent on document list/detail pages across desktop and mobile.
- Focused screen/component tests, typecheck, lint, and Playwright fixture smoke passed after verification.

**2026-06-06**: Deployment readiness base was added for the Document Control MVP.

- Operations docs now include a secrets matrix, ERPNext production deployment runbook, Next.js deployment runbook, ERPNext backup/restore runbook, and CI smoke-check runbook.
- GitHub Actions smoke workflow was added for backend app checks, frontend lint/typecheck/unit/build, fixture Playwright smoke, and gated live ERPNext smoke.
- Codex verification passed for workflow YAML parsing, `git diff --check`, backend app scaffold checks, frontend lint/typecheck/unit/build, and fixture Playwright smoke.
- Staging and production environments are still not provisioned; the next phase is to use these runbooks to bring up staging and rehearse backup/restore.

**2026-06-06**: MVP acceptance and pilot execution docs were added.

- The [MVP Acceptance Checklist](mvp-acceptance-checklist.md) defines the evidence required before the Document Control MVP can enter pilot use.
- The [Document Control Pilot Test Script](document-control-pilot-test-script.md) defines pilot personas, setup data, user scenarios, defect triage, evidence capture, and go/no-go sign-off.
- Codex verification passed for doc link coverage, `git diff --check`, and the Persian RTL fixture Playwright smoke.

**2026-06-06**: Pre-staging release gate hardened.

- The GitHub Actions workflow now covers the complete Document Control MVP live smoke matrix (health, read, create, download/preview, metadata edit, share/revoke, version restore, workflow controls, exports, bulk tags, bulk archive, retention/disposal, comments, and upload).
- Live smoke is skipped on PR/push and runs only on manual or scheduled workflow events when `PKSP_RUN_LIVE_SMOKE=1` and all required secrets are present, preventing PRs from accidentally mutating a live/staging ERPNext instance.
- The release gate now exports the non-upload `PKSP_E2E_ERPNEXT_*` flags when live smoke is enabled, preventing false-green runs where the workflow executes but individual specs skip themselves.
- Upload mutation tests remain additionally gated by `PKSP_LIVE_DOCUMENTS_UPLOAD=1`.
- The secrets matrix, CI runbook, and acceptance checklist document the new gating flags.
- A local PR-gate helper script (`scripts/pksp-mvp-pr-gate.sh`) provides a single non-destructive command to run the full PR gate locally.
- Codex verification passed for workflow YAML parsing, Bash syntax, `git diff --check`, the full local PR gate, and fixture Playwright smoke; live smoke was correctly skipped because no staging opt-in was provided.

**2026-06-06**: Document Control MVP packaging boundary established.

- The [Document Control MVP Packaging Boundary](document-control-mvp-packaging-boundary.md) defines the canonical artifact inventory that is IN the staging package, deferred artifacts that are present in code but OUT, and a checkpoint sign-off table.
- The boundary maps every acceptance-blocking requirement (DOC-001 through DOC-015, plus bulk tags and bulk archive) to exact backend, frontend, test, and operations artifacts.
- It explicitly lists deferred UI panels (OCR, digital stamp, co-editing, folder CRUD, classification scheme management, custom views, form templates) that exist in the repository but are hidden unless backend capabilities are live.
- The packaging boundary checkpoint (section 4) provides 24 verification items that must pass before the staging package is sealed.
- Repository ignore hygiene now excludes OS/editor and generated artifacts while keeping source docs visible.
- Codex verification passed for `git diff --check`, workflow YAML parsing, Bash syntax, doc reference coverage, and the full local PR gate (`7` deterministic checks passed, `12` live checks skipped because staging opt-in is not configured).

**2026-06-06**: Local ERPNext Document Control smoke passed.

- Local Docker ERPNext stack was running and `erpnext-app/scripts/check-local-stack.sh` passed.
- Local seed was idempotent: e2e user `pksp.e2e@example.com` exists and a sample `PKSP Document` was present.
- `erpnext-app/scripts/smoke-document-control-mvp.sh` passed against `http://localhost:8080`, exercising login, profile, list, create, detail, metadata update, comments, sharing, archive state, final status, bulk tags, bulk archive, retention disposal, filtered list, and cleanup.
- Playwright live health smoke passed through the Next.js BFF with `FRAPPE_BASE_URL=http://localhost:8080`.
- Playwright live documents read smoke passed through the Persian RTL Next.js shell, including login, ERPNext document list, and document detail routing.
- This proves local live ERPNext integration only. External staging live smoke, staging backup/restore rehearsal, and pilot acceptance remain pending.

## Acceptance Gate

An MVP slice is accepted only after Codex verifies the current worktree, not just Kimi output:

1. Backend checks pass for `pksp_erp`.
2. Frontend typecheck and lint pass.
3. Focused unit/component tests pass.
4. Full frontend test/build runs when the change affects shared behavior or deployability.
5. Relevant Playwright E2E runs against live ERPNext pass.
6. User-facing UI is browser-verified in Persian RTL.
7. Status/docs are updated for the accepted slice.

## Immediate Next Actions

1. Keep this status page and the [ERPNext MVP Phased Plan](erpnext-mvp-phased-plan.md) as the active roadmap source.
2. Publish the clean `pksp_erp` app source as a standalone Git repository, then generate `apps.resolved.json` with `PKSP_ERP_APP_GIT_URL=<real-url> PKSP_VALIDATE_REMOTE_APP_SOURCE=1 ./scripts/pksp-erpnext-app-source-handoff.sh`.
3. Run the ERPNext image BuildKit preflight with the real Frappe Docker checkout and resolved apps manifest:

   ```bash
   PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
   PKSP_ERPNEXT_APPS_JSON=/path/to/apps.resolved.json \
   PKSP_ERPNEXT_IMAGE_TAG=pksp/erpnext:staging \
     ./scripts/pksp-erpnext-image-buildkit-preflight.sh
   ```

4. Build and tag the ERPNext staging image with BuildKit secrets in the same environment:

   ```bash
   PKSP_BUILD_ERPNEXT_IMAGE=1 \
   PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
   PKSP_ERPNEXT_APPS_JSON=/path/to/apps.resolved.json \
   PKSP_ERPNEXT_IMAGE_TAG=pksp/erpnext:staging \
     ./scripts/pksp-erpnext-backend-staging-check.sh
   ```
5. Build and smoke the Next.js staging image in the target build environment:

   ```bash
   PKSP_BUILD_NEXTJS_IMAGE=1 \
   PKSP_RUN_NEXTJS_CONTAINER_SMOKE=1 \
   PKSP_NEXTJS_IMAGE_TAG=pksp-ops-web:staging \
     ./scripts/pksp-nextjs-container-check.sh
   ```

6. Capture Next.js registry publish readiness without pushing, then publish only in an authenticated registry environment:

   ```bash
   PKSP_NEXTJS_IMAGE_TAG=pksp-ops-web:staging \
   PKSP_NEXTJS_REGISTRY_IMAGE=<registry>/pksp/pksp-ops-web:staging \
     ./scripts/pksp-nextjs-image-publish-evidence.sh

   PKSP_PUSH_NEXTJS_IMAGE=1 \
   PKSP_NEXTJS_IMAGE_TAG=pksp-ops-web:staging \
   PKSP_NEXTJS_REGISTRY_IMAGE=<registry>/pksp/pksp-ops-web:staging \
     ./scripts/pksp-nextjs-image-publish-evidence.sh
   ```

7. Provision staging environment using the production deployment runbooks and the `deploy/staging/` handoff package.
8. Populate staging secrets from `deploy/staging/*.env.example`, then run the staging inputs doctor to validate all inputs before bring-up:
   ```bash
   PKSP_STAGING_INPUTS_DOCTOR_STRICT=1 \
   PKSP_STAGING_REAL_ENV_ERPNEXT=./path/to/erpnext.env \
   PKSP_STAGING_REAL_ENV_NEXTJS=./path/to/nextjs.env \
   PKSP_STAGING_REAL_ENV_LIVE_SMOKE=./path/to/live-smoke.env \
   PKSP_STAGING_REAL_ENV_PERMISSION_EVIDENCE=./path/to/permission-evidence.env \
   PKSP_ERPNEXT_APPS_JSON=./path/to/apps.resolved.json \
     ./scripts/pksp-staging-inputs-doctor.sh
   ```
9. Run staging live smoke with `PKSP_RUN_LIVE_SMOKE=1` against the staging ERPNext and Next.js URLs.
10. Run a backup/restore rehearsal against staging and wire backup artifacts to encrypted external storage.
11. Execute the [MVP Acceptance Checklist](mvp-acceptance-checklist.md) and [Document Control Pilot Test Script](document-control-pilot-test-script.md) on staging.
12. Capture the MVP readiness evidence report with `./scripts/pksp-mvp-readiness-evidence.sh` and use `next-actions.md` as the remaining staging/pilot command list.
13. Capture the pilot go/no-go decision and open blocker list.
14. Expand to correspondence, tasks, meetings, reports, OCR, and digital stamp only after the first Document Control MVP is deployable.

## Deployment Readiness Status

| Artifact | Status | Location |
|----------|--------|----------|
| Environment distinction docs | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/README.md` |
| Secrets/environment matrix | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/secrets-matrix.md` |
| ERPNext production deployment runbook | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/runbooks/ERPNEXT_PRODUCTION_DEPLOYMENT.md` |
| Next.js deployment runbook | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/runbooks/NEXTJS_DEPLOYMENT.md` |
| Backup/restore runbook | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/runbooks/BACKUP_RESTORE_ERPNEXT.md` |
| CI smoke checks runbook | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/runbooks/CI_SMOKE_CHECKS.md` |
| Pre-staging release gate runbook | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/runbooks/PRE_STAGING_RELEASE_GATE.md` |
| Staging bring-up runbook | ✅ Implemented | `docs/docs/pksp-platform/docs/06-operations/runbooks/STAGING_BRING_UP.md` |
| GitHub Actions workflow | ✅ Implemented | `.github/workflows/pksp-mvp-smoke.yml` |
| Local PR-gate helper script | ✅ Implemented | `scripts/pksp-mvp-pr-gate.sh` |
| Local pre-staging gate helper script | ✅ Passed | `scripts/pksp-pre-staging-gate.sh` |
| Document Control MVP packaging boundary | ✅ Implemented | `docs/docs/pksp-platform/docs/07-pilot-and-roadmap/document-control-mvp-packaging-boundary.md` |
| Repository ignore hygiene | ✅ Implemented | `.gitignore` |
| Local ERPNext Document Control smoke | ✅ Passed | `erpnext-app/scripts/smoke-document-control-mvp.sh` |
| Local Next.js live full smoke matrix | ✅ Passed | `PKSP_RUN_LIVE_SMOKE=1 ./scripts/pksp-mvp-pr-gate.sh` |
| Local ERPNext backup/restore rehearsal | ✅ Passed | `erpnext-app/scripts/backup-restore-rehearsal.sh` |
| Next.js staging container package | ✅ Passed | `Dockerfile` |
| Next.js container package check | ✅ Passed | `scripts/pksp-nextjs-container-check.sh` |
| Next.js image publish evidence | ✅ Dry-run passed | `scripts/pksp-nextjs-image-publish-evidence.sh` |
| ERPNext backend staging package check | ✅ Passed | `scripts/pksp-erpnext-backend-staging-check.sh` |
| Staging package scaffold | ✅ Verified | `deploy/staging/` |
| Staging package validation script | ✅ Passed | `scripts/pksp-staging-package-check.sh` |
| Staging seal check script | ✅ Passed | `scripts/pksp-staging-seal-check.sh` |
| Staging inputs doctor | ✅ Implemented | `scripts/pksp-staging-inputs-doctor.sh` |
| Strict staging seal rehearsal | ✅ Passed | `scripts/pksp-staging-seal-rehearsal.sh` |
| MVP acceptance evidence runner | ✅ Passed | `scripts/pksp-mvp-acceptance-evidence.sh` |
| Persian RTL browser evidence | ✅ Passed | `scripts/pksp-persian-rtl-browser-evidence.sh` |
| Next.js security session evidence | ✅ Passed | `scripts/pksp-nextjs-security-session-evidence.sh` |
| Staging permission evidence runner | ✅ Passed locally (dry-run and seeded opt-in); staging replay pending | `scripts/pksp-staging-permission-evidence.sh` |
| ERPNext app source release handoff | ✅ Passed | `scripts/pksp-erpnext-app-source-handoff.sh` |
| ERPNext app Git-source rehearsal | ✅ Passed | `scripts/pksp-erpnext-app-git-source-rehearsal.sh` |
| ERPNext app source publish evidence | ✅ Passed with local Git-source proof and operator exports | `scripts/pksp-erpnext-app-source-publish-evidence.sh` |
| Safe staging handoff evidence bundle | ✅ Passed | `scripts/pksp-staging-handoff-bundle.sh` |
| MVP readiness evidence report | ✅ Local ready; staging blocked | `scripts/pksp-mvp-readiness-evidence.sh` |
| Staging environment provisioned | ⏳ Pending | Awaiting infrastructure |
| Staging backup/restore rehearsal | ⏳ Pending | Awaiting staging environment |
| Production environment provisioned | ⏳ Pending | Awaiting staging validation |
