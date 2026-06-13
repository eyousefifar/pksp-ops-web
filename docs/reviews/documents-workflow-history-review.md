# Documents Workflow History Review

Date: 2026-06-02

## Scope

This review covers the fifteenth Documents module implementation slice in `pksp-ops-web`: typed workflow transition history on the document detail page, fixture data for Persian UI testing, and an ERPNext response contract for `get_document_detail`.

## Source Alignment

- The requirements workbook calls for controlled document lifecycle and traceable repository actions.
- The frontend architecture keeps ERPNext/Frappe as the workflow authority and the Next.js app as a typed UI layer.
- The previous final-status control slice added the transition action; this slice exposes the audit trail that proves those transitions.

## Simplicity Review

- Workflow history is a small, explicit detail-field model: `workflowHistory`.
- It reuses the existing `Timeline` component instead of introducing a new audit widget.
- The UI panel is read-only and does not add client state.
- Parser compatibility is handled at the Zod boundary, not inside React components.

## Correctness Review

- Workflow transition rows require stable `id`, `toStatus`, `actor`, `at`, and `reason`.
- `fromStatus` may be `null` for the first workflow state.
- Status values are restricted to the existing document final-status enum.
- Missing `workflowHistory` defaults to an empty list for backwards compatibility.
- ERPNext snake_case fields are normalized: `workflow_history`, `from_status`, `to_status`, and Frappe row `name`.
- Fixture detail data now includes realistic newest-first workflow transitions.

## Security Review

- The frontend only renders rows returned by ERPNext; it does not infer hidden workflow events.
- Malformed or unknown status values fail parsing instead of displaying unsafe state text.
- The contract requires ERPNext to filter both the document and workflow rows by the current user's permission.
- Workflow transition authorization still belongs to `pksp_erp.api.documents.update_final_status`.

## Persian UI Review

- The panel title is `تاریخچه گردش کار`.
- Transition titles render as readable Persian lifecycle text, for example `پیش نویس به در بررسی`.
- The reason is shown inline with each transition so audit context is visible without opening another page.
- Desktop and mobile production screenshots show no horizontal overflow or console errors.

## Verification

Passed:

- `bun run test -- src/domains/documents/model.test.ts` - 36 focused model tests
- `bun run lint`
- `bun run typecheck`
- `bun run test` - 80 tests
- `bun run build`
- `bun run e2e` - 28 browser tests

Focused coverage added:

- fixture detail includes workflow history
- missing workflow history defaults to an empty list
- ERPNext snake_case workflow rows parse to camel-case domain fields
- e2e checks the Persian workflow-history panel, transition title, and reason text

Contract artifact:

- `docs/contracts/documents-detail-workflow-history.md`

Visual artifacts:

- `artifacts/screenshots/documents-workflow-history-desktop-full.png`
- `artifacts/screenshots/documents-workflow-history-mobile-full.png`

## Residual Risks

- No live ERPNext instance is configured in this workspace, so workflow rows are verified through contract tests, fixtures, and browser rendering.
- Backend implementation still needs Frappe tests for permission-filtered workflow audit rows and newest-first ordering.

## Next Implementation Phase

Build the document creation/intake slice:

- define required ERPNext create-document method contract
- add Persian create-document form with metadata validation
- keep upload/version and workflow transitions as separate follow-up actions
