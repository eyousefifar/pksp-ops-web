# Documents Comments Review

- **Slice**: DOC-009 document comments
- **Date**: 2026-06-03
- **Frontend**: Persian RTL Next.js
- **Backend**: ERPNext / Frappe contract

## Scope

This slice adds the first document collaboration surface: readable comments on the document detail page, plus ERPNext-backed actions for adding and resolving comments. It does not add rich text, threaded replies, live mention notifications, or optimistic local updates.

## Implementation Summary

- Added `documentCommentSchema` and default-locked comment permissions to document detail parsing.
- Added validation for creating comments and resolving comments.
- Added Frappe contract methods:
  - `pksp_erp.api.documents.add_comment`
  - `pksp_erp.api.documents.resolve_comment`
- Added server-only adapters and server actions for comment writes.
- Added Persian `نظرها` UI to the document detail page.
- Added read-only fixture comments on `DOC-0008`.
- Added unit/action tests and browser assertions.

## Simplicity Review

- Kept comments as a detail-page component, not a generic collaboration framework.
- Reused existing `Textarea`, `Button`, `Badge`, and `DateDisplay` components.
- Kept actions as small server functions following the existing sharing pattern.
- Kept mention handling minimal: extract safe `@name` tokens for payload hints, while ERPNext remains authoritative.

## Correctness Review

- Missing ERPNext comment fields default to an empty list and locked permissions.
- Snake-case Frappe fields normalize into the frontend read model.
- Add-comment validation trims text, rejects empty body, caps size, and dedupes mentions.
- Resolve-comment validation requires document id, comment id, and reason.
- Successful writes revalidate both list and detail pages.

## Security Review

- Fixture mode displays sample comments but cannot submit mutations.
- The frontend never decides final access to comments; it only renders the ERPNext detail response.
- Server actions check ERPNext runtime and authenticated session before calling Frappe.
- Raw Frappe exceptions are mapped to safe Persian messages.
- Mention extraction does not grant notification permission or validate recipients; ERPNext must enforce both.

## Tests

Completed:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/add-document-comment-action.test.ts src/domains/documents/usecases/resolve-document-comment-action.test.ts
```

Result:

```text
3 files passed
85 tests passed
```

Completed:

```text
bun run typecheck
```

Result: passed.

Completed:

```text
bun run lint
```

Result: passed.

Completed:

```text
bun run test
```

Result:

```text
31 files passed
168 tests passed
```

Completed:

```text
bun run build
```

Result: passed.

Completed:

```text
bun run e2e
```

Result:

```text
42 passed
2 skipped
```

Completed:

```text
bun run e2e:live-documents
```

Result:

```text
1 skipped
```

Production screenshot verification:

- `artifacts/screenshots/documents-comments-desktop-full.png`
- `artifacts/screenshots/documents-comments-mobile-full.png`

The production checks used `/documents/DOC-0008`, confirmed `نظرها`, the open comment body, `@secretariat`, disabled `متن نظر`, disabled `دلیل حل نظر`, disabled `ثبت نظر`, and disabled `حل نظر`. The checks found no console/page errors, blank page, or document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Residual Risks

- ERPNext still needs to implement final comment permission checks, mention recipient validation, notification delivery, and audit persistence.
- The current UI is intentionally flat; threaded replies can be added later if the business process needs them.
- Comment text is plain text only in this slice.
