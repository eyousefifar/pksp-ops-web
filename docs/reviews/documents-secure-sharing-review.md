# Documents Secure Sharing Review

Date: 2026-06-03

## Scope

This slice adds the first secure internal sharing path for Documents. The Persian detail page shows a sharing panel, validates recipient/expiry/message input server-side, and submits a permission-aware share request to ERPNext.

## Code Changes

- Added `canShareDocument` to the document detail read model.
- Accepted ERPNext snake_case `can_share_document`.
- Defaulted missing share capability to `false`.
- Added `validateDocumentShareInput`.
- Added `pksp_erp.api.documents.share_document` contract helpers.
- Added `shareDocument` Frappe adapter.
- Added `shareDocumentAction` server action.
- Added `DocumentShareForm` and the Persian sidebar sharing panel.
- Added fixture-mode disabled sharing state.

## Architecture Alignment

- ERPNext remains the authority for document sharing permission, notification, expiry enforcement, revocation, and audit.
- The frontend never creates public links.
- The server action follows the existing Documents mutation pattern: validate, require ERPNext config, require session, call adapter, revalidate list/detail.
- Missing backend capabilities stay locked by default.

## Simplicity Review

This slice implements share creation only. It does not add share lists, revocation, notification UI, public link generation, or a client state store. Those belong in later slices once ERPNext exposes the underlying records.

## Correctness Review

Expected behavior:

- Invalid recipients are rejected before ERPNext is called.
- Persian expiry dates normalize to ASCII `YYYY-MM-DD`.
- Invalid expiry dates are rejected.
- Optional message is trimmed and length-limited.
- Sharing is disabled in fixture mode.
- Successful shares revalidate `/documents` and `/documents/[name]`.

## Security Review

- Sharing requires ERPNext configuration and an authenticated session.
- The frontend validates shape but does not authorize the share.
- ERPNext must re-check acting user permission and recipient identity.
- Share access, expiry, and future revocation must be enforced by ERPNext on every read/download/preview.
- Raw backend errors are mapped through the existing safe Frappe error policy.

## Persian UI Review

The UI uses short operational labels:

- `اشتراک امن`
- `گیرنده`
- `تاریخ انقضا`
- `پیام اشتراک`
- `ثبت اشتراک`

The policy text explains that permission, notification, and audit are controlled by ERPNext.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/share-document-action.test.ts`

Focused result:

- 58 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 121 tests passed
- Browser e2e: 34 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-secure-sharing-desktop-full.png`
- `artifacts/screenshots/documents-secure-sharing-mobile-full.png`

The production screenshots had no console/page errors and no document-level horizontal overflow. The browser pass caught an ambiguous date-help locator after adding the sharing expiry help text; the e2e assertion was tightened to the exact archive help text and the suite passed. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-secure-sharing.md`

## Residual Risks

- ERPNext must implement `share_document`.
- ERPNext must add `can_share_document` to document detail responses.
- Share revocation and share-list visibility are future slices.
- Notification delivery depends on the platform notification channel.

## Next Phase

Continue with share revocation/listing or library/folder management.
