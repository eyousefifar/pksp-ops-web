# Documents Sortable Columns Review

Date: 2026-06-03

## Scope

This slice adds DOC-013 sortable document list columns. It does not add saved custom views, column visibility settings, drag-reorder columns, or backend indexes.

## Code Changes

- Added `sortBy` and `sortDir` to normalized document list state.
- Added a sort-field allowlist.
- Added fixture-side stable sorting.
- Routed sort state through `/documents` and `/api/documents/export`.
- Added desktop sortable table headers with Persian accessible labels.
- Preserved active sort state when applying filters.

## Architecture Alignment

- Sorting is part of the ERPNext list contract, not a client-only table transformation.
- The frontend validates route state before it reaches adapters.
- Exports reuse the same normalized list state as the visible table.
- Desktop table headers are route links, so the sorted list is shareable and refresh-safe.

## Simplicity Review

The slice avoids a table library and keeps the existing table component. Sorting is expressed as two route fields and a small sortable header helper.

## Correctness Review

Expected behavior:

- Invalid `sortBy` values are ignored.
- Invalid `sortDir` defaults to ascending when `sortBy` is valid.
- Fixture sorting by `name desc` returns `DOC-0030` first.
- Null retention dates sort last.
- Header links preserve filters and toggle direction.
- Export payloads preserve active sort fields.

## Security Review

- Sort fields are an enum allowlist; arbitrary route field names are not sent to ERPNext.
- ERPNext must still validate sort fields before applying database ordering.
- Sorting is applied to already permission-filtered data.

## Persian UI Review

The table headers keep compact labels and expose Persian accessible names such as:

- `مرتب‌سازی شماره صعودی`
- `مرتب‌سازی آخرین تغییر نزولی`

The icon-only direction cue is paired with accessible text and `aria-sort`.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts`

Focused result:

- 64 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 139 tests passed
- Browser e2e: 38 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-sortable-columns-desktop-full.png`
- `artifacts/screenshots/documents-sortable-columns-mobile-full.png`

The production checks used `/documents?sortBy=name&sortDir=desc` and confirmed `DOC-0030` was the first visible document. The screenshots had no console/page errors, were not blank, and had no document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-sortable-columns.md`

## Residual Risks

- ERPNext must implement the same sort allowlist and stable ordering.
- Mobile saved-sort controls may become useful once custom views are added.
