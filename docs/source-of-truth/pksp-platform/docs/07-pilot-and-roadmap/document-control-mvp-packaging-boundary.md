# Document Control MVP Packaging Boundary

- **Last updated**: 2026-06-07
- **Scope freeze date**: 2026-06-06
- **First deployable MVP**: Document Control vertical slice
- **Backend**: ERPNext / Frappe
- **Frontend**: Persian RTL Next.js

## Purpose

This document is the **canonical packaging boundary** for the Document Control MVP checkpoint before staging. It maps every acceptance-blocking requirement to the exact artifacts that must be present in the staging package, and it explicitly lists deferred artifacts that exist in the repository but are **excluded** from the staging deploy.

Use this boundary as the source of truth when:
- Building the staging deploy artifact
- Reviewing what code is included vs. hidden
- Auditing scope compliance before go/no-go

---

## 1. Artifact Inventory — What Is IN the Staging Package

### 1.1 Backend — `pksp_erp` Custom Frappe App

| Artifact | Path | Requirement | Notes |
|----------|------|-------------|-------|
| App manifest | `pksp-erp/apps/pksp_erp/pyproject.toml` | App installability | |
| App hooks | `pksp-erp/apps/pksp_erp/pksp_erp/hooks.py` | App lifecycle | |
| Modules list | `pksp-erp/apps/pksp_erp/pksp_erp/modules.txt` | App registration | |
| Setup scripts | `pksp-erp/apps/pksp_erp/pksp_erp/setup/install.py` | Fresh-site setup | |
| Seed data | `pksp-erp/apps/pksp_erp/pksp_erp/setup/seed_local.py` | Local/test data | |
| **PKSP Document DocType** | `pksp-erp/apps/pksp_erp/pksp_erp/pksp_erp/doctype/pksp_document/` | DOC-001, DOC-002 | Core document entity |
| **PKSP Document Version DocType** | `pksp-erp/apps/pksp_erp/pksp_erp/pksp_erp/doctype/pksp_document_version/` | DOC-005 | Version history child table |
| **PKSP Document Share DocType** | `pksp-erp/apps/pksp_erp/pksp_erp/pksp_erp/doctype/pksp_document_share/` | DOC-008 | Share records child table |
| **PKSP Document Comment DocType** | `pksp-erp/apps/pksp_erp/pksp_erp/pksp_erp/doctype/pksp_document_comment/` | DOC-009 | Comments child table |
| Documents API | `pksp-erp/apps/pksp_erp/pksp_erp/api/documents.py` | DOC-001…DOC-015 | All whitelisted document methods, including binary-safe `serve_document_file` |
| Documents mapping | `pksp-erp/apps/pksp_erp/pksp_erp/api/documents_mapping.py` | DOC-001…DOC-015 | Response builders and validators |
| Auth API | `pksp-erp/apps/pksp_erp/pksp_erp/api/auth.py` | Auth/session bridge | |
| Auth mapping | `pksp-erp/apps/pksp_erp/pksp_erp/api/auth_mapping.py` | Auth/session bridge | |
| Backend unit tests | `pksp-erp/apps/pksp_erp/pksp_erp/tests/test_*.py` | Verification gate | Mapping helpers, auth mapping, document API imports |
| App check script | `pksp-erp/scripts/check-pksp-app.sh` | PR gate | JSON + compile + unit test + structure |
| Backup/restore rehearsal script | `pksp-erp/scripts/backup-restore-rehearsal.sh` | Deployment readiness | Local proof that SQL/public/private backups restore into a disposable ERPNext site |
| ERPNext app source release handoff | `scripts/pksp-erpnext-app-source-handoff.sh` | Release artifact | Packages clean `pksp_erp` source into a versioned handoff with checksums, `apps.template.json`, optional `apps.resolved.json`, and `summary.json` |

### 1.2 Frontend — Next.js BFF and UI

| Artifact | Path | Requirement | Notes |
|----------|------|-------------|-------|
| App shell / layout | `pksp-ops-web/src/app/` | Persian RTL, auth | App router, session middleware, RTL root layout |
| Auth domain | `pksp-ops-web/src/domains/auth/` | Auth/session bridge | Login/logout, session cookie, Frappe bridge |
| Platform domain | `pksp-ops-web/src/domains/platform/` | Work desk, navigation | Module access, permissions, work-desk screen |
| **Documents list screen** | `pksp-ops-web/src/domains/documents/screens/documents-list-screen.tsx` | DOC-001, DOC-013 | Filterable, sortable document library |
| **Documents detail screen** | `pksp-ops-web/src/domains/documents/screens/documents-detail-screen.tsx` | DOC-001, DOC-002 | Metadata, versions, shares, comments |
| **Documents create screen** | `pksp-ops-web/src/domains/documents/screens/documents-create-screen.tsx` | DOC-001 | Create new document with metadata |
| Document model | `pksp-ops-web/src/domains/documents/model.ts` | DOC-002 | Schemas, types, validators |
| Documents adapters | `pksp-ops-web/src/domains/documents/adapters/frappe/` | DOC-001…DOC-015 | BFF route handlers and Frappe client calls |
| Documents usecases | `pksp-ops-web/src/domains/documents/usecases/` | DOC-001…DOC-015 | Server actions / business logic orchestration |
| Documents components | `pksp-ops-web/src/domains/documents/components/` | DOC-001…DOC-015 | UI forms, panels, lists |
| Documents fixtures | `pksp-ops-web/src/domains/documents/fixtures/documents-fixture.ts` | PR gate fixture smoke | Fixture data for non-live browser tests |
| **Archive state form** | `pksp-ops-web/src/domains/documents/components/document-archive-state-form.tsx` | DOC-006 | Archive/unarchive with retention date |
| **Batch upload form** | `pksp-ops-web/src/domains/documents/components/document-batch-upload-form.tsx` | DOC-010 | Multi-file intake |
| **Comments panel** | `pksp-ops-web/src/domains/documents/components/document-comments-panel.tsx` | DOC-009 | Add, list, resolve comments |
| **Digital stamp panel** | `pksp-ops-web/src/domains/documents/components/document-digital-stamp-panel.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| **OCR panel** | `pksp-ops-web/src/domains/documents/components/document-ocr-panel.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| **Co-editing panel** | `pksp-ops-web/src/domains/documents/components/document-coediting-panel.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| **Folder management** | `pksp-ops-web/src/domains/documents/components/document-folder-management.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| **Classification management** | `pksp-ops-web/src/domains/documents/components/document-classification-management.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| **Custom view management** | `pksp-ops-web/src/domains/documents/components/document-custom-view-management.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| **Form template management** | `pksp-ops-web/src/domains/documents/components/document-form-template-management.tsx` | *Deferred UI* | Panel exists but is **hidden** unless backend capability is live |
| Share form | `pksp-ops-web/src/domains/documents/components/document-share-form.tsx` | DOC-008 | Create/revoke internal shares |
| Upload form | `pksp-ops-web/src/domains/documents/components/document-upload-form.tsx` | DOC-005 | Upload new versions |
| Version restore form | `pksp-ops-web/src/domains/documents/components/document-version-restore-form.tsx` | DOC-005 | Restore previous version |
| Metadata form | `pksp-ops-web/src/domains/documents/components/document-metadata-form.tsx` | DOC-002 | Edit document metadata |
| Final status form | `pksp-ops-web/src/domains/documents/components/document-final-status-form.tsx` | DOC-006 | Draft / in-review / final / obsolete |
| Retention/disposal form | `pksp-ops-web/src/domains/documents/components/document-retention-disposal-form.tsx` | DOC-006 | Request disposal for inactive docs |
| Selectable list | `pksp-ops-web/src/domains/documents/components/documents-selectable-list.tsx` | DOC-013, bulk ops | Bulk selection for tags/archive |
| BFF routes | `pksp-ops-web/src/app/api/` | Proxy, auth, export | `/api/auth/session`, `/api/documents/[name]/download`, `/api/documents/[name]/preview`, `/api/documents/export`, `/api/erpnext/health` |

### 1.3 Tests and Verification

| Artifact | Path | Gate | Notes |
|----------|------|------|-------|
| Fixture smoke | `pksp-ops-web/tests/e2e/documents-fixture-smoke.spec.ts` | PR gate | Asserts deferred panels are absent |
| Live health smoke | `pksp-ops-web/tests/e2e/erpnext-health-smoke.spec.ts` | Live smoke | |
| Live read smoke | `pksp-ops-web/tests/e2e/erpnext-documents-read-smoke.spec.ts` | Live smoke | |
| Live create smoke | `pksp-ops-web/tests/e2e/erpnext-document-create-smoke.spec.ts` | Live smoke | |
| Live download/preview smoke | `pksp-ops-web/tests/e2e/erpnext-document-download-preview-smoke.spec.ts` | Live smoke | Exercises upload plus BFF download/preview proxy routes |
| Live metadata edit smoke | `pksp-ops-web/tests/e2e/erpnext-document-metadata-edit-smoke.spec.ts` | Live smoke | |
| Live share/revoke smoke | `pksp-ops-web/tests/e2e/erpnext-document-share-revoke-smoke.spec.ts` | Live smoke | |
| Live version restore smoke | `pksp-ops-web/tests/e2e/erpnext-document-version-restore-smoke.spec.ts` | Live smoke | |
| Live workflow controls smoke | `pksp-ops-web/tests/e2e/erpnext-document-workflow-controls-smoke.spec.ts` | Live smoke | |
| Live exports smoke | `pksp-ops-web/tests/e2e/erpnext-document-exports-smoke.spec.ts` | Live smoke | |
| Live bulk tags smoke | `pksp-ops-web/tests/e2e/erpnext-document-bulk-tags-smoke.spec.ts` | Live smoke | |
| Live bulk archive smoke | `pksp-ops-web/tests/e2e/erpnext-document-bulk-archive-smoke.spec.ts` | Live smoke | |
| Live retention/disposal smoke | `pksp-ops-web/tests/e2e/erpnext-document-retention-disposal-smoke.spec.ts` | Live smoke | |
| Live comments smoke | `pksp-ops-web/tests/e2e/erpnext-document-comments-smoke.spec.ts` | Live smoke | |
| Live upload smoke | `pksp-ops-web/tests/e2e/documents-live-upload.spec.ts` | Live smoke + `PKSP_LIVE_DOCUMENTS_UPLOAD=1` | |
| Live batch upload smoke | `pksp-ops-web/tests/e2e/documents-live-batch-upload.spec.ts` | Live smoke + `PKSP_LIVE_DOCUMENTS_UPLOAD=1` | |
| Local backend API smoke | `pksp-erp/scripts/smoke-document-control-mvp.sh` | Local live smoke | Exercises core whitelisted Document Control endpoints against local ERPNext |
| Unit tests (frontend) | `pksp-ops-web/src/**/*.test.ts{x}` | PR gate | 548 tests verified locally on 2026-06-07 |
| Unit tests (backend) | `pksp-erp/apps/pksp_erp/pksp_erp/tests/test_*.py` | PR gate | 134 tests verified locally on 2026-06-07 |

### 1.4 CI/CD and Automation

| Artifact | Path | Purpose |
|----------|------|---------|
| GitHub Actions workflow | `.github/workflows/pksp-mvp-smoke.yml` | PR gate, live smoke, fixture smoke |
| Local PR gate script | `scripts/pksp-mvp-pr-gate.sh` | One-command local verification |
| Local pre-staging gate script | `scripts/pksp-pre-staging-gate.sh` | One-command repository readiness gate before staging |
| Staging package validation script | `scripts/pksp-staging-package-check.sh` | Verifies staging package scaffold, env examples, and doc references |
| Staging seal check script | `scripts/pksp-staging-seal-check.sh` | Validates real staging inputs (env files, apps.json) are present and non-placeholder before deploy |
| ERPNext backend staging package check | `scripts/pksp-erpnext-backend-staging-check.sh` | ERPNext env, app scaffold, compose pinning, doc references, optional app/compose/live checks |
| Backend check script | `pksp-erp/scripts/check-pksp-app.sh` | JSON, compile, unit test, structure |
| Local backup/restore rehearsal | `pksp-erp/scripts/backup-restore-rehearsal.sh` | Local backup and restore proof before staging |
| MVP acceptance evidence runner | `scripts/pksp-mvp-acceptance-evidence-runner.sh` | Automates acceptance checklist checks and produces timestamped evidence bundle |

### 1.5 Operations Documentation

| Artifact | Path | Purpose |
|----------|------|---------|
| Secrets matrix | `pksp-platform/docs/06-operations/secrets-matrix.md` | Environment variable checklist |
| Pre-staging release gate | `pksp-platform/docs/06-operations/runbooks/PRE_STAGING_RELEASE_GATE.md` | Canonical staging readiness checklist |
| CI smoke checks | `pksp-platform/docs/06-operations/runbooks/CI_SMOKE_CHECKS.md` | CI philosophy and commands |
| ERPNext deployment runbook | `pksp-platform/docs/06-operations/runbooks/ERPNEXT_PRODUCTION_DEPLOYMENT.md` | Staging/production ERPNext deploy |
| Next.js deployment runbook | `pksp-platform/docs/06-operations/runbooks/NEXTJS_DEPLOYMENT.md` | Staging/production Next.js deploy |
| Backup/restore runbook | `pksp-platform/docs/06-operations/runbooks/BACKUP_RESTORE_ERPNEXT.md` | Backup and restore rehearsal |
| MVP acceptance checklist | `pksp-platform/docs/07-pilot-and-roadmap/mvp-acceptance-checklist.md` | Evidence-based acceptance |
| Pilot test script | `pksp-platform/docs/07-pilot-and-roadmap/document-control-pilot-test-script.md` | Business-user pilot execution |
| Staging package scaffold | `deploy/staging/` | Non-secret env templates and manifest for staging handoff |

---

## 2. Deferred Artifacts — Present in Code but OUT of Staging

These artifacts exist in the repository but are **explicitly excluded** from the staging package because they depend on deferred backend capabilities or are behind disabled UI flags.

| Artifact | Path | Deferred Capability | Why Excluded |
|----------|------|---------------------|--------------|
| OCR adapter | `pksp-ops-web/src/domains/documents/adapters/frappe/request-document-ocr.ts` | DOC-011 | No real `request_ocr` backend method |
| Digital stamp adapter | `pksp-ops-web/src/domains/documents/adapters/frappe/apply-document-digital-stamp.ts` | DOC-012 | No real digital stamp backend method |
| Co-editing adapter | *(no standalone adapter; panel only)* | DOC-017 | No backend co-editing capability |
| Folder CRUD adapters | `pksp-ops-web/src/domains/documents/adapters/frappe/create-document-folder.ts` | Folder CRUD | Backend exposes folder only as metadata field |
| Classification scheme adapters | `pksp-ops-web/src/domains/documents/adapters/frappe/create-document-classification.ts` | Classification scheme management | Backend does not expose admin CRUD for schemes |
| Custom view adapters | `pksp-ops-web/src/domains/documents/adapters/frappe/create-document-custom-view.ts` | Custom view management | Backend does not expose view CRUD |
| Form template adapters | `pksp-ops-web/src/domains/documents/adapters/frappe/create-document-form-template.ts` | DOC-016 | Backend does not expose form-template CRUD |
| Correspondence domain | `pksp-ops-web/src/domains/correspondence/` (if present) | Correspondence | Fixture-backed placeholder only |
| Tasks domain | `pksp-ops-web/src/domains/tasks/` (if present) | Tasks | Placeholder/future module |
| Meetings domain | `pksp-ops-web/src/domains/meetings/` (if present) | Meetings | Placeholder/future module |
| Reports domain | `pksp-ops-web/src/domains/reports/` (if present) | Reports | Placeholder/future module |

> **Rule**: A deferred artifact may be present in the build output, but it must not be reachable through the UI unless the corresponding backend capability is live and explicitly enabled. The fixture smoke test asserts this for Document Control screens.

---

## 3. Scope-to-Artifact Traceability Matrix

| Requirement | ID | Backend Artifacts | Frontend Artifacts | Tests |
|-------------|----|-------------------|--------------------|-------|
| Central secure document repository | DOC-001 | `pksp_document` DocType, `documents.py` (list, detail, create, upload, download, preview) | List screen, detail screen, create screen, upload form, download proxy, preview proxy | Fixture smoke, live read/create/download-preview |
| Document indexing and metadata | DOC-002 | `pksp_document.json` schema, `update_metadata` | Metadata form, model schemas | Live metadata edit smoke |
| Advanced search and filters | DOC-004 | `list_documents` with ORM filters | List screen filters, query params | Fixture smoke (filter UI), live read smoke |
| Version control and restore | DOC-005 | `pksp_document_version` DocType, `upload_version`, `restore_version` | Upload form, version restore form, version list | Live version restore smoke |
| Archive state and retention | DOC-006 | `update_archive_state`, `request_retention_disposal`, `update_final_status` | Archive form, final-status form, retention/disposal form | Live retention/disposal smoke, workflow controls smoke |
| Fine-grained access control | DOC-007 | Frappe permission engine, `has_permission` checks in every API method | Permission-gated UI buttons, BFF auth checks | Security checks in acceptance checklist |
| Secure internal sharing | DOC-008 | `pksp_document_share` DocType, `share_document`, `revoke_document_share` | Share form, shares list | Live share/revoke smoke |
| Document comments | DOC-009 | `pksp_document_comment` DocType, `add_comment`, `resolve_comment` | Comments panel | Live comments smoke |
| Batch scanned file intake | DOC-010 | `batch_upload` | Batch upload form | Live batch upload smoke (gated) |
| Document library management | DOC-013 | `list_documents` with sorting/capabilities | List screen, selectable list, sortable columns | Fixture smoke, live read smoke |
| Common file format support | DOC-014 | `validate_upload_file_metadata` (extension allowlist) | Upload form validation, safe preview/download proxy | Live download/preview smoke, live upload smoke (gated) |
| Structured exports | DOC-015 | `export_documents` | Export button/link | Live exports smoke |
| Bulk tags | — | `bulk_update_tags` | Bulk tag UI | Live bulk tags smoke |
| Bulk archive | — | `bulk_update_archive_state` | Bulk archive UI | Live bulk archive smoke |

---

## 4. Packaging Boundary Checkpoint

Before the staging artifact is built, verify each row below. Every row must be ✅ before the package is sealed.

| # | Checkpoint | Verification Command / Evidence | Status |
|---|-----------|--------------------------------|--------|
| 4.1 | Pre-staging gate passes locally | `./scripts/pksp-pre-staging-gate.sh` exits 0 | ☐ |
| 4.1a | PR gate passes locally | `./scripts/pksp-mvp-pr-gate.sh` exits 0; covered by the pre-staging gate | ☐ |
| 4.2 | `git diff --check` is clean | `git diff --check` returns nothing | ☐ |
| 4.3 | No secrets in diff history | `git log --all --source --remotes --oneline -S "password" -- pksp-ops-web/.env pksp-erp/` is clean | ☐ |
| 4.4 | CI workflow YAML is valid | `ruby -e 'require "yaml"; YAML.load_file(".github/workflows/pksp-mvp-smoke.yml")'` succeeds | ☐ |
| 4.5 | All acceptance-blocking DocTypes have valid JSON | `pksp-erp/scripts/check-pksp-app.sh` JSON validation step | ☐ |
| 4.6 | Backend compiles without errors | `python3 -m compileall pksp-erp/apps/pksp_erp/pksp_erp` succeeds | ☐ |
| 4.7 | Backend unit tests pass | `python3 -m unittest discover -s pksp-erp/apps/pksp_erp/pksp_erp/tests -p "test_*.py"` exits 0 | ☐ |
| 4.8 | Frontend installs with frozen lockfile | `cd pksp-ops-web && bun install --frozen-lockfile` exits 0 | ☐ |
| 4.9 | Frontend lint passes | `cd pksp-ops-web && bun run lint` exits 0 | ☐ |
| 4.10 | Frontend typecheck passes | `cd pksp-ops-web && bun run typecheck` exits 0 | ☐ |
| 4.11 | Frontend unit tests pass | `cd pksp-ops-web && bun run test` exits 0 | ☐ |
| 4.12 | Frontend production build succeeds | `cd pksp-ops-web && bun run build` exits 0 | ☐ |
| 4.13 | Fixture smoke passes | `cd pksp-ops-web && FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bun run e2e -- tests/e2e/documents-fixture-smoke.spec.ts` exits 0 | ☐ |
| 4.14 | Deferred panels are absent in fixture smoke | Fixture smoke assertions for OCR, stamp, co-editing, folder, classification, custom view, form-template headings pass | ☐ |
| 4.15 | Local backend API smoke passes | `cd pksp-erp && ./scripts/smoke-document-control-mvp.sh` exits 0 | ☐ |
| 4.16 | Local Next.js live smoke matrix passes | `PKSP_RUN_LIVE_SMOKE=1 ./scripts/pksp-mvp-pr-gate.sh` passes with local ERPNext env, including health, read, create, download/preview, metadata edit, share/revoke, version restore, workflow controls, exports, bulk tags, bulk archive, retention/disposal, and comments | ☐ |
| 4.17 | Download/preview validates binary bytes | `e2e:erpnext-document-download-preview` passes with local ERPNext env and validates binary bytes through the BFF | ☐ |
| 4.18 | Local backup/restore rehearsal passes | `PKSP_RUN_BACKUP_RESTORE_REHEARSAL=1 ./scripts/pksp-pre-staging-gate.sh` creates SQL/public/private backups, restores to a disposable site, verifies `pksp_erp` and `PKSP Document` count, and cleans up | ☐ |
| 4.19 | Scope freeze document is current | `document-control-mvp-scope.md` preserves the 2026-06-06 scope-freeze decision and reflects any later verification notes | ☐ |
| 4.20 | Acceptance checklist is current | `mvp-acceptance-checklist.md` references this boundary | ☐ |
| 4.21 | Pre-staging gate is current | `PRE_STAGING_RELEASE_GATE.md` references this boundary | ☐ |
| 4.22 | Status page reflects checkpoint | `status.md` references this boundary and shows pre-staging state | ☐ |
| 4.23 | Staging seal check is current | `pksp-staging-seal-check.sh` exists, is executable, and validates real inputs without printing secrets | ☐ |

---

## 5. Staging Package Seal

When all checkpoints above are ✅, the staging package is sealed with this manifest:

```
pksp-erp/
  apps/pksp_erp/                         → Custom Frappe app (backend)
  scripts/check-pksp-app.sh              → Backend verification script
  scripts/backup-restore-rehearsal.sh    → Local backup/restore proof

scripts/
  pksp-mvp-pr-gate.sh                   → Local PR/live-smoke gate helper
  pksp-pre-staging-gate.sh              → Local pre-staging readiness gate helper
  pksp-staging-package-check.sh         → Staging package scaffold validation
  pksp-nextjs-container-check.sh        → Next.js container package validation
  pksp-erpnext-backend-staging-check.sh → ERPNext backend staging package validation

pksp-ops-web/
  src/                     → Next.js source (frontend + BFF)
  tests/e2e/               → Playwright E2E tests
  package.json / bun.lock  → Dependency lock
  next.config.*            → Build configuration

.github/workflows/
  pksp-mvp-smoke.yml       → CI/CD pipeline

scripts/
  pksp-mvp-pr-gate.sh      → Local PR/live-smoke gate helper
  pksp-pre-staging-gate.sh → Local pre-staging readiness gate helper
  pksp-staging-package-check.sh → Staging package scaffold validation
  pksp-staging-seal-check.sh → Staging seal validation (real inputs, no placeholders)

deploy/staging/
  README.md                → Staging package purpose and sequence
  erpnext.env.example      → ERPNext staging env template
  nextjs.env.example       → Next.js staging env template
  live-smoke.env.example   → Live smoke opt-in template
  MANIFEST.md              → Staging artifact checklist

pksp-platform/docs/        → Operations and acceptance docs
```

**Excluded from seal**:
- Any `.env` or `.env.local` files with real credentials
- `node_modules/`, `.next/`, build artifacts (produced at deploy time)
- `pksp-website/` (separate platform, separate lifecycle)
- `architecture/skills/` (agent reference, not runtime)
- Archive docs under `pksp-platform/docs/archive/`

---

## 6. Related Documents

- [Document Control MVP Scope Freeze](document-control-mvp-scope.md) — authoritative in/out-of-scope decisions
- [Pre-Staging Release Gate Runbook](../06-operations/runbooks/PRE_STAGING_RELEASE_GATE.md) — staging readiness process
- [MVP Acceptance Checklist](mvp-acceptance-checklist.md) — evidence-based acceptance criteria
- [Document Control Pilot Test Script](document-control-pilot-test-script.md) — business-user pilot execution
- [ERPNext MVP Status](status.md) — current implementation state
- [CI Smoke Checks Runbook](../06-operations/runbooks/CI_SMOKE_CHECKS.md) — CI philosophy and troubleshooting
