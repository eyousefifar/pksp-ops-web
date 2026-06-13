# Documents Structured Exports Review

Date: 2026-06-04

- **Slice**: DOC-015 structured metadata and file-package exports
- **Backlog source**: `PKSP01_Requirements_Backlog.xlsx`, row `DOC-015`
- **Contract**: `docs/contracts/documents-structured-exports.md`

## Scope

This slice extends the existing Documents export path from CSV-only metadata export to two explicit formats: metadata CSV and ERPNext-generated file package. The package mode preserves the same filters and selected document-name allowlist as CSV export.

It does not implement package generation inside Next.js. ERPNext remains responsible for building packages, enforcing file-level permissions, filtering unsafe files, and auditing export activity.

## Implementation

- Added `DocumentsExportFormat` with allowlisted values `csv` and `package`.
- Added `normalizeDocumentsExportFormat`, defaulting invalid or missing formats to `csv`.
- Added `format` to the ERPNext `export_documents` payload.
- Updated `/api/documents/export` to read and normalize the `format` query parameter.
- Added Persian CSV and package actions to the main document export panel.
- Added Persian CSV and package actions to selected-document bulk export.
- Kept fixture mode locked for both export modes.

## Simplicity Review

- The existing export method and proxy route are reused.
- No local ZIP/package generation was added.
- No new state manager, modal, queue UI, or download worker was added.
- CSV links stay backward-compatible while package links add one query parameter.

## Correctness Review

- Invalid export formats normalize to CSV before ERPNext receives them.
- Selected document names still normalize, dedupe, and cap at 100.
- The package payload preserves active filters, sort, and selected names.
- Package export controls follow the same `canExport` capability gate as CSV export.

## Security Review

- The browser still downloads through the Next.js proxy.
- Direct ERPNext file URLs are never exposed.
- Cross-origin export URLs are rejected.
- ERPNext must enforce file-level permission, unsafe-file exclusion, and export audit.
- The frontend does not infer export eligibility beyond explicit `canExport` capability flags.

## Verification

Focused checks passed:

```text
bun run test -- src/domains/documents/model.test.ts
bun run typecheck
```

- Model tests: 1 file passed, 89 tests passed

Passed:

```text
bun run lint
bun run test
bun run build
bun run e2e
bun run e2e:live-documents
```

- Full unit: 38 files passed, 200 tests passed
- E2E: 44 passed, 2 skipped
- Live documents smoke: 1 skipped by safety gate

Production visual QA on `http://localhost:3102/documents`:

- `artifacts/screenshots/documents-structured-exports-desktop-full.png`
- `artifacts/screenshots/documents-structured-exports-mobile-full.png`

Checks covered visible Persian CSV and package export actions, disabled fixture-mode state, selected export controls, no console/page errors, nonblank page text, and no horizontal overflow.

## Residual Risks

- ERPNext must implement `format=package` behavior in `pksp_erp.api.documents.export_documents`.
- Live ERPNext tests are still needed for successful CSV export, successful package export, forbidden export, and audit persistence.
- Large package exports may need a backend asynchronous job/status flow in a future slice.
