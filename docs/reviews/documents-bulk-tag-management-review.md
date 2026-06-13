# Documents Bulk Tag Management Review

Date: 2026-06-03

## Scope

This slice adds DOC-013 bulk tag update command plumbing for selected documents. It does not add tag autocomplete, tag dictionary administration, single-document quick tag editing, or optimistic local tag updates.

## Code Changes

- Added `canUpdateTags` to document list capabilities.
- Added bulk tag update validation with `add`, `remove`, and `replace` modes.
- Added ERPNext `bulk_update_tags` method contract and payload builder.
- Added server-only Frappe adapter for bulk tag updates.
- Added a server action that validates first, checks ERPNext/session state, maps safe Frappe errors, and revalidates affected routes.
- Added Persian `برچسب گروهی` form to the selected-actions toolbar.
- Added fixture-mode disabled states and capability badges for tag updates.
- Added focused model/action tests and browser assertions.

## Architecture Alignment

- ERPNext remains the authority for tag assignment, permissions, tag normalization, and audit history.
- The frontend uses the same selected-name normalization as export and bulk archive.
- Bulk tag updates reuse the existing server-action and Frappe adapter pattern.
- Fixture mode remains read-only and conservative.

## Simplicity Review

The slice adds one inline form under the existing bulk toolbar. It avoids a tag picker, modal flow, client store, optimistic mutation, and partial-success UI until ERPNext defines live behavior.

## Correctness Review

Expected behavior:

- Missing `canUpdateTags` defaults to `false`.
- ERPNext `can_update_tags` normalizes to `canUpdateTags`.
- Bulk tag mode accepts only `add`, `remove`, and `replace`.
- Tags are deduplicated and bounded by the same metadata tag limits.
- Update requires selected documents, tags, and an audit reason.
- Successful updates revalidate `/documents` and selected detail pages.

## Security Review

- Validation happens before session reads and before ERPNext calls.
- Unsafe selected document names are dropped.
- Tag count, tag length, and reason length are bounded.
- Row-level eligibility is represented by `canUpdateTags`, but ERPNext still must enforce permission server-side.
- Fixture mode cannot submit bulk tag mutations.

## Persian UI Review

The UI uses compact operational labels:

- `برچسب گروهی`
- `نوع تغییر`
- `افزودن برچسب`
- `حذف برچسب`
- `جایگزینی برچسب‌ها`
- `ثبت برچسب گروهی`

The form stacks cleanly on mobile and uses the existing input/select/textarea/button primitives.

## Verification

Focused command completed successfully:

- focused model/action tests

Focused result:

- 75 tests passed

Full verification completed successfully:

- lint
- typecheck
- full unit/component tests
- production build
- browser e2e
- live documents smoke

Full results:

- Unit/component tests: 154 tests passed
- Browser e2e: 42 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-bulk-tag-management-desktop-full.png`
- `artifacts/screenshots/documents-bulk-tag-management-mobile-full.png`

The production checks used `/documents`, selected `DOC-0008`, confirmed `۱ مورد انتخاب شده`, confirmed the `برچسب گروهی` form rendered, confirmed tag input, reason, and submit were disabled in fixture mode, found four visible `برچسب قفل` badges, and found no console/page errors, blank page, or document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-bulk-tag-management.md`

## Residual Risks

- ERPNext must implement `bulk_update_tags` and audit behavior.
- Partial-denial behavior is intentionally deferred until the backend contract is available.
- Tag autocomplete is still a follow-up usability slice.
