# Documents Archive Control Review

Date: 2026-06-02

## Scope

This review covers the eighth Documents module implementation slice in `pksp-ops-web`: adding a Persian archive-state control panel, archive transition validation, and the ERPNext method contract for changing document archive state.

## Source Alignment

- The requirements workbook calls for document retention, archive state, permissioned access, and audit-ready document handling.
- The frontend architecture keeps Next.js as a Persian BFF and ERPNext/Frappe as the backend authority for document state changes.
- The previous field-permission slice left archive state as read-only metadata; this slice adds the first action boundary for archive-state transitions.

## Simplicity Review

- The archive action is one server action, one adapter, one contract helper, and one client form.
- Fixture mode renders the controls disabled and does not fake a state change.
- Archive validation lives in the document domain model with the rest of the document form validation.
- The form uses existing shared `Input`, `Select`, `Textarea`, and `Button` components.
- No local state machine, optimistic state, local persistence, or new library was added.

## Correctness Review

- The ERPNext method contract is explicit: `pksp_erp.api.documents.update_archive_state`.
- The outbound payload is:
  - `name`
  - `archive_state`
  - `retention_at`
  - `reason`
- All archive changes require a reason.
- `active`, `semi_active`, and `inactive` require a retention date.
- `legal_hold` may be submitted without a retention date.
- Persian and Arabic digits in the retention date are normalized before validation.
- Invalid dates are rejected before ERPNext is called.

## Security Review

- Browser code still never calls ERPNext directly.
- Archive changes require a sealed user session before calling ERPNext.
- ERPNext permission failures are returned as Persian-safe messages and raw Frappe errors are not exposed.
- Frontend disabled controls are only UX guidance; ERPNext must still enforce document-level archive permission and audit the transition server-side.
- Fixture mode cannot mutate archive state.

## Persian UI Review

- Archive controls use Persian labels and helper text:
  - `وضعیت جدید`
  - `تاریخ نگهداری`
  - `دلیل تغییر`
- The date field avoids the browser-native English `mm/dd/yyyy` placeholder.
- The helper text uses Persian digits: `تاریخ را با قالب ۲۰۳۱-۰۶-۰۲ وارد کنید.`
- Desktop and mobile screenshots show no overlap or broken RTL layout.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 59 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Focused coverage added:

- archive-state validation for required reason
- archive-state validation for required retention date
- invalid retention date rejection
- Persian digit date normalization
- legal hold without retention date
- forbidden ERPNext archive change returns a Persian-safe error
- archive payload contract shape

Production smoke and visual QA:

- `/api/documents/DOC-0008/download?version=v1.2` returned `404 {"error":"not_found"}` while ERPNext is disabled.
- `artifacts/screenshots/documents-archive-control-desktop-full.png`
- `artifacts/screenshots/documents-archive-control-mobile-full.png`
- Both screenshot passes had 0 browser console errors.
- The screenshot helper confirmed the native English date placeholder is not visible.

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.update_archive_state` is not implemented in this repo yet.
- Live ERPNext integration tests are still required for successful archive changes, forbidden archive changes, and backend audit event creation.
- The frontend uses a text retention-date field for Persian UI cleanliness; a production Jalali date picker may be added after the backend date contract is finalized.
- Archive transition rules may need stricter backend policies, such as forbidding legal-hold removal without a legal role.

## Next Implementation Phase

Build the document search/export slice:

- add advanced search filters for archive state, category, owner, and retention date
- add server-side export contract through ERPNext
- render Persian export controls with permission-aware disabled states
- add contract and browser tests for filtered search/export behavior
