# Documents Tag Navigation Review

Date: 2026-06-03

## Scope

This slice adds DOC-013 tag navigation and exact tag filtering. It does not add tag mutation, tag autocomplete, saved views, or bulk tag assignment.

## Code Changes

- Added `DocumentTagSummary` list read model.
- Accepted ERPNext tag variants such as `tag` and `document_count`.
- Added normalized `tag` route/list/export filter.
- Added fixture tag counts from existing document metadata.
- Added exact fixture filtering by selected tag.
- Added Persian tag panel on `/documents`.
- Added visible `برچسب` filter field.

## Architecture Alignment

- ERPNext remains the authority for tag assignment and tag visibility.
- Tag filters share the same route/list/export state as folders and sorting.
- Fixture behavior mirrors the future ERPNext response shape.
- Tag navigation keeps the current filters when selecting or clearing a tag.

## Simplicity Review

The slice avoids tag editing and autocomplete. A count-based tag panel is enough for the library navigation MVP and creates a useful saved-view input later.

## Correctness Review

Expected behavior:

- Missing `tags` parse as `[]`.
- ERPNext snake_case tag counts normalize to `label` and `documentCount`.
- Tag route filters are trimmed and preserved in export payloads.
- Selecting `خرید` shows only `DOC-0008` in fixture mode.
- Clearing tag navigation keeps other filters intact.

## Security Review

- Tag visibility and document membership are backend responsibilities.
- The frontend does not infer permissions from tag counts.
- The tag filter is text-normalized before reaching ERPNext.
- Raw backend errors continue through the existing safe Frappe error policy.

## Persian UI Review

The UI uses compact operational labels:

- `برچسب‌های مستندات`
- `همه برچسب‌ها`
- `برچسب`
- `{count} مستند`

The tag chips wrap on desktop and mobile without resizing the table or cards.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts`

Focused result:

- 65 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 140 tests passed
- Browser e2e: 40 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-tag-navigation-desktop-full.png`
- `artifacts/screenshots/documents-tag-navigation-mobile-full.png`

The production checks used `/documents?tag=خرید`, confirmed the visible tag filter value was `خرید`, confirmed `DOC-0008` was visible and `DOC-0012` was hidden, and found no console/page errors, blank page, or document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-tag-navigation.md`

## Residual Risks

- ERPNext must implement the `tags` list response.
- Tag assignment and bulk tag updates are deferred.
