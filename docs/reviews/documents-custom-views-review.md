# Documents Custom Views Review

Date: 2026-06-03

## Scope

This slice adds DOC-013 custom view read/navigation support. It does not add custom view create, update, delete, pinning, or sharing mutations.

## Code Changes

- Added `DocumentCustomView` list read model.
- Accepted ERPNext `custom_views`, snake_case counts, boolean flags, and nested snake_case filter keys.
- Added normalized `view` route/list/export filter with constrained ASCII ids.
- Added fixture custom views with effective filter restoration and permission-neutral counts.
- Added Persian `نماهای سفارشی` panel on `/documents`.
- Preserved selected view state through the filter form, sorting, and export links.

## Architecture Alignment

- ERPNext remains the source of truth for custom view visibility and saved filter definitions.
- The frontend treats custom views as a read model, not local browser state.
- Route state, fixture behavior, list payloads, and export payloads use one normalized filter shape.
- Explicit route filters can override a selected fixture view, matching the expected ERPNext effective-filter response.

## Simplicity Review

The slice only restores saved list states. Mutation, ownership controls, and share management stay out of this pass so the MVP foundation remains small and testable.

## Correctness Review

Expected behavior:

- Missing `customViews` parse as `[]`.
- ERPNext snake_case view payloads normalize to the frontend model.
- `/documents?view=purchase-review` restores the `خرید` tag filter in fixture mode.
- Selecting `نمای آزاد` clears the view and returns to the base document list.
- List and export payloads preserve `view`.

## Security Review

- Custom view route ids are limited to ASCII-safe identifiers before use.
- Backend permission checks remain authoritative for view visibility and document membership.
- The frontend does not infer access from view counts.
- Custom view mutation is deferred to separate audited ERPNext endpoints.

## Persian UI Review

The UI uses compact operational labels:

- `نماهای سفارشی`
- `نمای آزاد`
- `بازبینی خرید`
- `{count} مستند`

The panel uses fixed minimum heights and responsive grid tracks so Persian labels and descriptions do not resize the list layout.

## Verification

Focused command completed successfully:

- focused model tests

Focused result:

- 67 tests passed

Full verification completed successfully:

- lint
- typecheck
- full unit/component tests
- production build
- browser e2e
- live documents smoke

Full results:

- Unit/component tests: 142 tests passed
- Browser e2e: 42 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-custom-views-desktop-full.png`
- `artifacts/screenshots/documents-custom-views-mobile-full.png`

The production checks used `/documents?view=purchase-review`, confirmed the active custom view had `aria-current="page"`, confirmed the visible tag filter value was `خرید`, confirmed `DOC-0008` was visible and `DOC-0012` was hidden, and found no console/page errors, blank page, or document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-custom-views.md`

## Residual Risks

- ERPNext must implement custom view response fields and permission-filtered counts.
- Custom view mutations are still deferred.
