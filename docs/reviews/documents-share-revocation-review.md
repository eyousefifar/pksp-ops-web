# Documents Share Revocation Review

Date: 2026-06-03

## Scope

This slice extends secure document sharing with active-share visibility and revocation. The detail page now renders active shares, and each share can be revoked through a permission-aware server action when ERPNext enables the capability.

## Code Changes

- Added `DocumentShare` read model.
- Accepted ERPNext `active_shares`, `shared_by`, `shared_at`, and `expires_at`.
- Added `canRevokeDocumentShare` with conservative default `false`.
- Added `validateDocumentShareRevokeInput`.
- Added `pksp_erp.api.documents.revoke_document_share` contract helpers.
- Added `revokeDocumentShare` Frappe adapter.
- Added `revokeDocumentShareAction` server action.
- Extended the Persian sharing panel with active-share cards and revoke forms.
- Added fixture active-share data while keeping fixture revoke locked.

## Architecture Alignment

- ERPNext remains the authority for share records, permission checks, expiry, revocation enforcement, and audit.
- The frontend does not grant or revoke access directly; it submits one validated command to ERPNext.
- Missing share data and missing revoke capability are safe defaults.
- The implementation follows the same Documents mutation flow as metadata edit, archive, final-status, restore, and share creation.

## Simplicity Review

This slice intentionally avoids public links, share search, notification UI, and a full share-management page. It adds one list and one revoke command in the existing detail context.

## Correctness Review

Expected behavior:

- Missing share lists parse as `[]`.
- ERPNext snake_case active shares normalize to the frontend shape.
- Missing revoke capability defaults to locked.
- Revocation requires document id, share id, and reason.
- Successful revocation revalidates `/documents` and `/documents/[name]`.
- Fixture mode displays active shares but disables revoke.

## Security Review

- Revocation requires ERPNext configuration and an authenticated session.
- The frontend validates input shape but does not authorize revocation.
- ERPNext must verify that the share belongs to the requested document.
- ERPNext must enforce revoked state on every read/download/preview path.
- Raw backend errors are mapped through the existing safe Frappe error policy.

## Persian UI Review

The UI uses compact operational labels:

- `اشتراک‌های فعال`
- `دلیل لغو اشتراک`
- `لغو اشتراک`
- `لغو اشتراک پس از اتصال ERPNext و مجوز لغو اشتراک فعال می‌شود.`

The share list sits in the existing sidebar sharing panel and stacks naturally on mobile.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/revoke-document-share-action.test.ts`

Focused result:

- 62 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 129 tests passed
- Browser e2e: 34 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-share-revocation-desktop-full.png`
- `artifacts/screenshots/documents-share-revocation-mobile-full.png`

The production screenshots had no console/page errors and no document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-share-revocation.md`

## Residual Risks

- ERPNext must implement `revoke_document_share`.
- ERPNext must add `active_shares` and `can_revoke_document_share` to detail responses.
- Notification behavior for revoked shares remains a backend/product decision.

## Next Phase

Continue with library/folder management.
