# Documents Permission and Audit Contract Review

Date: 2026-06-02

## Scope

This review covers the sixth Documents module hardening slice in `pksp-ops-web`: live document-detail permission behavior, safe download-route error mapping, and the ERPNext method contract for document download audit recording.

## Source Alignment

- The requirements workbook requires permissioned document access, secure retrieval, and audit-ready file handling for `DOC`.
- The saved frontend architecture keeps Next.js as a Persian BFF and ERPNext/Frappe as the final authority for data, permissions, files, and workflow actions.
- The saved Frappe references describe role/session-based permissions and server-side methods, so document visibility and download approval must remain backend-enforced.

## Simplicity Review

- Disabled ERPNext mode still uses deterministic fixture detail for frontend development.
- Enabled ERPNext mode no longer falls back to fixture detail after a live detail fetch failure.
- Download-route error mapping is a small pure helper that translates Frappe `401`, `403`, and `404` failures into safe API responses.
- The audit addition is one adapter and one explicit Frappe method name: `pksp_erp.api.documents.record_download_audit`.
- No local audit table, fake persistence, client-side ERPNext call, or new state library was added.

## Correctness Review

- `getDocumentDetail` now returns `null` after live ERPNext detail errors instead of showing sample data for a record-specific route.
- The download route now maps:
  - ERPNext `401` to `{ error: "login_required" }` with HTTP `401`
  - ERPNext `403` or `404` to `{ error: "not_found" }` with HTTP `404`
  - other download failures to `{ error: "download_unavailable" }` with HTTP `502`
- The download proxy calls the audit method after ERPNext returns an allowed file URL and the upstream file response is available, before returning bytes to the browser.
- Frappe error normalization now provides Persian-safe messages for `401`, `403`, and `404`.

## Security Review

- Live document detail no longer leaks fixture data after backend denial or missing-record failures.
- Download permission failures are hidden as `404` where appropriate, so document existence is not exposed through the BFF.
- The audit call uses the same user-scoped sealed Frappe session id as the download flow.
- Browser code still never receives Frappe credentials, API secrets, or direct file URLs.
- The audit method must still be implemented in ERPNext and must re-check document-level permission server-side.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 51 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Focused tests added/updated:

- `src/domains/documents/usecases/get-document-detail.test.ts`
- `src/domains/documents/adapters/frappe/record-document-download-audit.test.ts`
- `src/domains/documents/model.test.ts`
- `src/lib/frappe/client.test.ts`

Production smoke checks:

- `/api/documents/DOC-0008/download?version=v1.2` returned `404 {"error":"not_found"}` while ERPNext is disabled.
- `artifacts/screenshots/documents-permission-audit-desktop-full.png`
- `artifacts/screenshots/documents-permission-audit-mobile-full.png`
- Both screenshot passes had 0 browser console errors.

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.record_download_audit` is not implemented in this repo yet.
- The audit event currently represents an approved proxy issuance before byte streaming completes; exact client-side download completion still needs a production observability decision.
- Live ERPNext integration tests are still required for detail permission denial, download permission denial, successful audit recording, and successful byte streaming.
- The list route still uses fixture fallback on live fetch failure for frontend continuity; production policy may need to make configured ERPNext list failures explicit instead.

## Next Implementation Phase

Build the field-level metadata permission slice:

- extend the document detail read model with editable metadata field capability
- render disabled/read-only field states per ERPNext response
- add update-action handling for field-level permission denial
- add contract tests for editable field payloads and denied field updates
