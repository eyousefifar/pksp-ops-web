# Documents Custom View Management Review

Date: 2026-06-03

## Scope

This slice adds DOC-013 custom view create, update, and delete command plumbing. It does not add tag mutation, default-view pinning, column visibility settings, or custom-view sharing administration beyond the `isShared` flag.

## Code Changes

- Added `canManageCustomViews` to the Documents list read model.
- Added custom view create/update/delete validation.
- Added Frappe method constants and payload builders for custom view mutations.
- Added server-only Frappe adapters for custom view create/update/delete.
- Added a server action boundary that validates first, checks ERPNext/session state, maps safe Frappe errors, and revalidates `/documents`.
- Added Persian `مدیریت نماها` panel with disabled fixture controls.
- Added focused model/action tests and browser assertions for fixture-mode lockout.

## Architecture Alignment

- ERPNext remains the authority for ownership, sharing, uniqueness, permissions, and audit history.
- The frontend sends only normalized list filter snapshots.
- The active route `view` id is removed before saving a custom view to avoid recursive saved-state behavior.
- Mutations follow the same action/adapter/revalidate pattern as folder management.

## Simplicity Review

The slice avoids a modal, local optimistic state, client-side dynamic form binding, and a custom view builder. It only saves the current list state, which is the smallest useful MVP operation after read/navigation.

## Correctness Review

Expected behavior:

- Missing `canManageCustomViews` defaults to `false`.
- ERPNext `can_manage_custom_views` normalizes to `canManageCustomViews`.
- Create/update require a label and at least one filter or sort field.
- Update/delete require a safe `viewId` and an audit reason.
- Successful mutations revalidate `/documents`.

## Security Review

- Validation happens before ERPNext calls.
- View ids are constrained to safe ASCII identifiers.
- Labels, descriptions, and reasons are bounded.
- Fixture mode cannot submit custom view mutations.
- ERPNext permission errors are mapped to Persian-safe messages.

## Persian UI Review

The UI uses compact operational labels:

- `مدیریت نماها`
- `ذخیره نما`
- `به‌روزرسانی نما`
- `حذف نما`
- `دلیل تغییر نما`

The management panel uses predictable form controls and remains visibly disabled until ERPNext and permission state are available.

## Verification

Focused command completed successfully:

- focused model/action tests

Focused result:

- 73 tests passed

Full verification completed successfully:

- lint
- typecheck
- full unit/component tests
- production build
- browser e2e
- live documents smoke

Full results:

- Unit/component tests: 148 tests passed
- Browser e2e: 42 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-custom-view-management-desktop-full.png`
- `artifacts/screenshots/documents-custom-view-management-mobile-full.png`

The production checks used `/documents?tag=خرید`, confirmed the `مدیریت نماها` panel rendered, confirmed create/update/delete custom view buttons were disabled in fixture mode, confirmed the visible tag filter value was `خرید`, confirmed `DOC-0008` was visible and `DOC-0012` was hidden, and found no console/page errors, blank page, or document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-custom-view-management.md`

## Residual Risks

- ERPNext must implement the three custom view mutation methods and audit behavior.
- The update form does not dynamically populate fields when selecting a different view client-side; that can be improved after live ERPNext behavior is available.
