# Documents OCR Processing Review

Date: 2026-06-03

- **Slice**: DOC-011 OCR-ready scanning hook
- **Backlog source**: `PKSP01_Requirements_Backlog.xlsx`, row `DOC-011`
- **Contract**: `docs/contracts/documents-ocr-processing.md`

## Scope

This slice adds the frontend read model and request hook for OCR-ready scanned documents. It exposes OCR status, confidence, language, last processing time, a safe extracted-text excerpt, manual metadata fallback guidance, and an ERPNext-backed request action.

It does not implement OCR execution, scanner device integration, full extracted-text display, retry progress polling, or search indexing. Those remain ERPNext/backend responsibilities.

## Implementation

- Added document-level OCR statuses: `disabled`, `not_requested`, `pending`, `ready`, `failed`, and `manual_required`.
- Added OCR parsing for nested `ocr` objects and flat ERPNext snake_case fields.
- Added `can_request_ocr` capability parsing with a conservative `false` default.
- Added `pksp_erp.api.documents.request_ocr` contract and payload builder.
- Added a server-only adapter and session-scoped server action.
- Added a Persian RTL `پردازش OCR` panel on document detail.
- Added fixture OCR text for `DOC-0008` and manual fallback states for other fixture documents.

## Simplicity Review

- The OCR feature is one detail-page panel, one action, one adapter, and one contract.
- No client polling, queue abstraction, optimistic local state, OCR text editor, or search mock was added.
- The UI reuses existing badge, textarea, button, and date display primitives.

## Correctness Review

- Missing OCR metadata defaults to disabled.
- ERPNext snake_case fields normalize to the frontend detail model.
- Request validation requires a document name and audit reason before config/session reads.
- Successful requests revalidate both `/documents` and `/documents/{name}`.
- Fixture mode shows OCR status and text but keeps request controls disabled.

## Security Review

- The browser never calls ERPNext directly.
- The frontend only displays a short excerpt; ERPNext should store and index the full OCR text server-side.
- ERPNext must enforce OCR request permission and document-level read permission.
- OCR should only run on supported, safe, non-quarantined current versions.
- Manual metadata fallback remains visible so failed or disabled OCR does not encourage weak metadata.

## Verification

Passed:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/adapters/frappe/request-document-ocr.test.ts src/domains/documents/usecases/request-document-ocr-action.test.ts
```

- 3 files passed
- 91 tests passed

Passed:

```text
bun run typecheck
bun run lint
bun run test
bun run build
bun run e2e
bun run e2e:live-documents
```

- Full unit: 36 files passed, 191 tests passed
- E2E: 44 passed, 2 skipped
- Live documents smoke: 1 skipped by safety gate

Production visual QA on `http://localhost:3102/documents/DOC-0008`:

- `artifacts/screenshots/documents-ocr-desktop-full.png`
- `artifacts/screenshots/documents-ocr-mobile-full.png`

Checks covered visible Persian OCR panel, ready status, extracted-text excerpt, disabled fixture-mode request fields, no console/page errors, nonblank page, and no horizontal overflow. The temporary production server was stopped and port `3102` was clear after verification.

## Residual Risks

- ERPNext must implement `request_ocr`, queue processing, full text storage, indexing, confidence calculation, and audit persistence.
- A future backend-backed search slice should prove permission-filtered OCR content search.
- A future live smoke can verify OCR request behavior once a test ERPNext OCR service is available.
