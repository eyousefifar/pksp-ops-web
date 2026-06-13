# Documents Folder Management Review

Date: 2026-06-03

## Scope

This slice adds DOC-013 folder create, rename, and delete command plumbing. It does not implement drag and drop, parent-folder tree editing, document move flows, custom views, or backend folder policies.

## Code Changes

- Added `canManageFolders` list capability with safe default `false`.
- Added folder create, rename, and delete validators.
- Added Frappe method names and payload builders.
- Added thin Frappe adapters for folder mutations.
- Added server actions for create, rename, and delete.
- Added Persian folder management controls to `/documents`.
- Kept fixture mode locked.

## Architecture Alignment

- ERPNext remains the source of truth for folder permissions and mutations.
- The frontend performs shape validation only; authorization is backend-owned.
- Commands follow the existing Documents mutation pattern: validate, check runtime/session, call ERPNext, revalidate `/documents`.
- The UI uses existing form controls, buttons, spacing, and Persian RTL layout.

## Simplicity Review

The implementation avoids a tree widget and file move behavior. A flat command panel is enough for the MVP command contract and can support the future tree once ERPNext folder IDs or parent contracts are introduced.

## Correctness Review

Expected behavior:

- Missing `canManageFolders` keeps management disabled.
- ERPNext `can_manage_folders: 1` enables the capability after parsing.
- Folder paths normalize segment whitespace.
- Unsafe paths such as `../secret` are rejected.
- Rename and delete require reasons.
- Successful mutations revalidate `/documents`.

## Security Review

- Folder management requires ERPNext configuration and an authenticated session.
- The frontend rejects traversal-like paths and control characters before sending commands.
- The frontend does not infer authorization from fixture data.
- ERPNext must verify permissions, uniqueness, and delete policy.
- Backend errors are mapped through the existing safe Frappe error policy.

## Persian UI Review

The UI uses compact operational labels:

- `مدیریت پوشه‌ها`
- `مسیر پوشه جدید`
- `تغییر نام پوشه`
- `حذف پوشه`
- `دلیل تغییر پوشه`

The controls stack on mobile and remain disabled in fixture mode with an explicit Persian reason.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/manage-document-folder-action.test.ts`

Focused result:

- 66 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 137 tests passed
- Browser e2e: 36 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-folder-management-desktop-full.png`
- `artifacts/screenshots/documents-folder-management-mobile-full.png`

The production screenshots had no console/page errors, were not blank, and had no document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-folder-management.md`

## Residual Risks

- ERPNext must implement `create_folder`, `rename_folder`, and `delete_folder`.
- Backend folder delete policy for non-empty folders must be finalized.
- Stable folder IDs and recursive folder trees remain deferred.
