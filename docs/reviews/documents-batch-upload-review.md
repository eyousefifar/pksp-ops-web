# Documents Batch Upload Review

Date: 2026-06-03

- **Slice**: DOC-010 batch scanned file intake
- **Backlog source**: `PKSP01_Requirements_Backlog.xlsx`, row `DOC-010`
- **Contract**: `docs/contracts/documents-batch-upload.md`
- **UI reference note**: `docs/reference/ui-design-inspiration.md`

## Scope

This slice adds the frontend and ERPNext boundary for records staff to upload multiple scanned files with common metadata. It does not implement OCR, scanner device integration, live progress polling, partial retry, or a downloadable batch-report proxy.

## Implementation

- Added `can_batch_upload` parsing on the Documents list response with a conservative `false` default.
- Added server-side validation for batch title prefix, metadata, naming mode, reason, file count, allowed extensions, per-file size, and total batch size.
- Added the explicit Frappe method contract `pksp_erp.api.documents.batch_upload`.
- Added a server-only multipart adapter and a session-scoped server action.
- Added a compact Persian RTL `ورود گروهی اسکن‌ها` panel on `/documents`.
- Added accessible form names for the Documents filter form and bulk action forms to avoid ambiguous operational labels.

## Simplicity Review

- No client state manager, upload queue service, polling abstraction, or fake local persistence was added.
- Batch intake reuses existing UI primitives, server-action patterns, Frappe client boundaries, and document metadata validation limits.
- The fixture UI is complete but locked, matching the existing ERPNext-first pattern.

## Correctness Review

- Invalid batches short-circuit before ERPNext config/session reads.
- The multipart adapter sends one `metadata` JSON field and repeated `files` fields.
- ERPNext response parsing accepts snake_case counts, batch IDs, report hrefs, and per-file result rows.
- The filter form and bulk forms now have accessible names, so repeated labels like `پوشه`, `طبقه‌بندی`, and `برچسب‌ها` remain unambiguous in browser tests.

## Security Review

- The browser never receives ERPNext credentials and never calls Frappe directly.
- File extension and size are validated before backend calls; ERPNext must still re-check file type, malware/quarantine state, permission, and storage policy.
- The UI does not expose a direct `report_href` download link yet; a future proxy should apply the same origin and permission policy as document download/preview.
- Fixture mode cannot mutate records because `canBatchUpload` is false.

## Verification

Passed:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/adapters/frappe/batch-upload-documents.test.ts src/domains/documents/usecases/batch-upload-documents-action.test.ts
```

- 3 files passed
- 88 tests passed

Passed:

```text
bun run typecheck
bun run lint
bun run test
bun run build
bun run e2e
bun run e2e:live-documents
```

- Full unit: 34 files passed, 183 tests passed
- E2E: 44 passed, 2 skipped
- Live documents smoke: 1 skipped by safety gate

Production visual QA on `http://localhost:3102/documents`:

- `artifacts/screenshots/documents-batch-upload-desktop-full.png`
- `artifacts/screenshots/documents-batch-upload-mobile-full.png`

Checks covered visible Persian batch panel, disabled fixture-mode file input and submit button, named filter form, no console/page errors, nonblank page, and no horizontal overflow. The temporary production server was stopped and port `3102` was clear after verification.

## Residual Risks

- ERPNext must implement `batch_upload`, final permission checks, storage/quarantine handling, atomicity rules, and audit persistence.
- The batch error report needs a future secure proxy before exposing direct report downloads.
- Live ERPNext mutation coverage remains gated until test credentials and a prepared ERPNext environment exist.
