# Documents Library Folders Review

Date: 2026-06-03

## Scope

This slice adds the read/navigation base for DOC-013 folder library management. It does not add folder create, rename, delete, move, or file mutation flows.

## Code Changes

- Added `DocumentFolder` list read model.
- Accepted ERPNext folder variants such as `folder_path` and `document_count`.
- Added a normalized `folder` route/list/export filter.
- Added fixture folder counts from existing document metadata.
- Added exact fixture filtering by selected folder.
- Added a compact Persian folder panel on `/documents`.
- Added a visible `پوشه` filter field so route state and export state stay consistent.

## Architecture Alignment

- ERPNext remains the folder authority.
- The frontend reads a simple folder list and submits only a folder path filter.
- Folder navigation lives on the Documents list screen, where the table, bulk actions, export, and filters already share the same list contract.
- Fixture behavior mirrors the future ERPNext shape without enabling mutations.

## Simplicity Review

The slice avoids a tree widget, drag and drop, folder mutation dialogs, recursive browsing, and custom view persistence. A flat folder panel is enough to validate the contract and user route shape before adding commands.

## Correctness Review

Expected behavior:

- Missing `folders` parse as `[]`.
- ERPNext snake_case folder metadata normalizes to `path`, `label`, and `documentCount`.
- Folder route filters are trimmed and preserved in export payloads.
- Selecting `جلسات / خرید` shows only `DOC-0008` in fixture mode.
- Clearing folder navigation keeps other filters intact.

## Security Review

- Folder visibility and folder membership are backend responsibilities.
- The frontend does not infer permissions from folder counts.
- Folder mutation controls remain absent in fixture mode.
- Raw backend errors continue through the existing safe Frappe error policy.

## Persian UI Review

The UI uses compact operational labels:

- `کتابخانه پوشه‌ها`
- `همه پوشه‌ها`
- `پوشه`
- `{count} مستند`

The panel uses existing design tokens, wraps to mobile, and keeps long folder paths truncated inside stable link rows.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts`

Focused result:

- 60 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 131 tests passed
- Browser e2e: 36 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-library-folders-desktop-full.png`
- `artifacts/screenshots/documents-library-folders-mobile-full.png`

The production screenshots had no console/page errors, were not blank, and had no document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-library-folders.md`

## Residual Risks

- ERPNext must implement the `folders` list response.
- Parent-folder recursion and stable folder IDs are deferred until folder mutation design.
