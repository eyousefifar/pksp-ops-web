# Documents Retention Disposal Review

Date: 2026-06-05

- **Slice**: DOC-006 retention disposal workflow request
- **Backlog source**: `PKSP01_Requirements_Backlog.xlsx`, row `DOC-006`
- **Contract**: `docs/contracts/documents-retention-disposal.md`

## Scope

This slice adds the frontend read model and ERPNext command hook for requesting document retention disposal. It includes:

- Model support for `canRequestRetentionDisposal` capability with snake_case normalization.
- Validation for retention disposal requests that blocks legal-hold documents and non-inactive archive states.
- ERPNext method contract and adapter for `pksp_erp.api.documents.request_retention_disposal`.
- Server action with validation-before-config/session checks, Persian error messages, and path revalidation.
- Persian RTL detail-page panel with hidden fields, reason textarea, submit button, and conditional disabled states.
- Fixture mode stays disabled with appropriate Persian messaging.

It does not implement the actual deletion behavior, retention policy engine, or ERPNext backend workflow. Those remain backend responsibilities.

## Implementation

- Added `canRequestRetentionDisposal` to document detail schema with conservative `false` defaults.
- Added parsing for `can_request_retention_disposal` from ERPNext snake_case responses.
- Added `validateDocumentRetentionDisposalInput` with frontend guards:
  - Missing document name rejection
  - Legal hold blocking with Persian message
  - Non-inactive archive state blocking with Persian message
  - Required reason with 2000-character cap
  - Nullable retention date with Persian digit normalization
- Added ERPNext method contract `requestRetentionDisposal` and payload builder.
- Added server-only adapter `requestDocumentRetentionDisposal`.
- Added server action `requestDocumentRetentionDisposalAction`.
- Added Persian RTL `درخواست امحای نگهداری` panel on the document detail page.
- Added fixture data with `canRequestRetentionDisposal: false`.

## Simplicity Review

- The feature is scoped to one detail-page panel, one command action, one adapter, and one contract.
- No optimistic UI, local workflow simulator, polling, or backend state guessing was added.
- Existing UI primitives are reused for textareas, buttons, and form status.
- Validation lives in the document domain model alongside other document mutations.

## Correctness Review

- Missing capability flags default to disabled.
- Snake_case ERPNext fields normalize into the frontend detail model.
- Validation rejects legal hold before ERPNext is called.
- Validation rejects non-inactive archive states before ERPNext is called.
- Validation rejects invalid provided retention dates before ERPNext is called.
- Successful commands revalidate both `/documents` and `/documents/{name}`.
- Fixture mode displays the panel while keeping the form disabled.

## Security Review

- The browser never calls ERPNext directly.
- ERPNext session identity is resolved server-side before command dispatch.
- ERPNext must enforce disposal permission, document permission, legal hold rules, and retention policy.
- The frontend does not infer permission from archive state; it requires explicit capability flags.
- Disposal requests always require a reason for auditability.

## Verification

Focused checks:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/request-document-retention-disposal-action.test.ts
```

- 2 files passed
- 101 tests passed

Full verification:

```text
bun run typecheck
bun run lint
bun run test
bun run build
bun run e2e
bun run e2e:live-documents
```

- Full unit: 40 files passed, 217 tests passed
- E2E: 44 passed, 2 skipped
- Live documents smoke: 1 skipped by safety gate

Production visual QA on `http://localhost:3102/documents/DOC-0008`:

- `artifacts/screenshots/documents-retention-disposal-desktop-full.png`
- `artifacts/screenshots/documents-retention-disposal-mobile-full.png`
- `artifacts/screenshots/documents-retention-disposal-desktop-panel.png`
- `artifacts/screenshots/documents-retention-disposal-mobile-panel.png`

Checks covered the visible Persian retention-disposal panel, fixture-mode disabled reason, disabled reason textarea and submit button, no console/page errors, nonblank page text, and no horizontal overflow on desktop or mobile.

## Residual Risks

- ERPNext must implement `pksp_erp.api.documents.request_retention_disposal` and enforce legal-hold and archive-state rules consistently.
- A future live smoke should verify permission errors, successful disposal requests, and legal-hold behavior against a test ERPNext instance.
- The actual deletion or physical disposal workflow is out of scope for this frontend slice.
