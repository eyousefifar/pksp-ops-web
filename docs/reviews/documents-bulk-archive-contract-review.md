# Documents Bulk Archive Contract Review

Date: 2026-06-02

## Scope

This review covers the eleventh Documents module implementation slice in `pksp-ops-web`: backend-ready bulk archive validation, a Frappe method contract, a server action, and a Persian inline bulk archive form on the document list.

## Source Alignment

- The requirements workbook calls for document repository operations, retention/archive state control, and permissioned access.
- The frontend architecture keeps Next.js as the Persian BFF and ERPNext/Frappe as the backend authority for permissions and mutations.
- This slice prepares bulk archive mutation without enabling fake fixture writes or bypassing ERPNext permission checks.

## Simplicity Review

- Bulk archive uses the same flow as the single-document archive action: validate form data, require ERPNext runtime, require a session, call Frappe, then revalidate affected pages.
- The Frappe method contract is one explicit method: `pksp_erp.api.documents.bulk_update_archive_state`.
- The list toolbar stays local-state only; no global store or optimistic mutation layer was added.
- The inline form uses existing `Input`, `Select`, `Textarea`, and `Button` primitives.
- The form is disabled in fixture mode and enabled only when ERPNext is active and at least one document is selected.

## Correctness Review

- Bulk selected names are normalized, deduplicated, restricted to safe document-name characters, and capped at 100.
- Bulk archive requires at least one valid selected document.
- Archive status, reason, and retention-date rules match the single-document archive validator.
- Legal hold can omit retention date; other archive states require it.
- A successful server action revalidates `/documents` and every selected document detail route.
- Persian browser tests confirm the fixture-mode bulk archive contract stays visible but disabled.

## Security Review

- User-crafted form values are validated before any ERPNext call.
- The action returns a Persian validation error before reading the session when no valid selected document exists.
- The action returns a safe disabled-runtime error before reading the session when ERPNext is not configured.
- The Frappe adapter sends only sanitized selected names and archive fields.
- ERPNext must still enforce row-level document visibility and archive permission for every selected document.

## Persian UI Review

- The list now exposes Persian bulk archive fields:
  - `قرارداد بایگانی گروهی`
  - `وضعیت گروهی`
  - `تاریخ نگهداری گروهی`
  - `دلیل بایگانی گروهی`
  - `بایگانی گروهی`
- Fixture mode explains why the action is disabled.
- Desktop keeps the form inline with the toolbar; mobile stacks the fields without horizontal overflow.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 69 tests
- `bun run build`
- `bun run e2e` - 28 browser tests

Focused coverage added:

- bulk archive validation with sanitized and deduplicated names
- rejection when no valid selected document is present
- explicit ERPNext bulk archive method contract
- Frappe payload shape for bulk archive
- server-action disabled-runtime guard
- server-action forbidden ERPNext error handling
- server-action revalidation of list and selected detail routes
- browser coverage for visible Persian bulk archive fields and disabled fixture mode

Production smoke and visual QA:

- `http://127.0.0.1:3102/documents` rendered the bulk archive contract in production mode.
- Selecting `DOC-0008` showed `۱ مورد انتخاب شده`.
- Selected export and bulk archive stayed disabled in fixture mode.
- Desktop screenshot: `artifacts/screenshots/documents-bulk-archive-desktop-full.png`
- Mobile screenshot: `artifacts/screenshots/documents-bulk-archive-mobile-full.png`
- Desktop overflow check: `width=1440`, `scrollWidth=1440`.
- Mobile overflow check: `width=390`, `scrollWidth=390`.
- Both screenshot passes had 0 browser console errors.

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.bulk_update_archive_state` is not implemented in this repo yet.
- Live ERPNext integration tests are still required for successful bulk archive, forbidden bulk archive, partial-denial behavior, and audit logging.
- The current UI has no confirmation dialog; ERPNext should still require server-side permission and audit every selected document.

## Next Implementation Phase

Build the document permissions/ownership list slice:

- expose per-row capabilities from ERPNext when available
- disable selected actions when selected records are not mutually eligible
- keep fixture mode conservative until live ERPNext permission data exists
