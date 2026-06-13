# Documents Bulk Tag Management Contract

Date: 2026-06-03

## Purpose

DOC-013 tag navigation needs a controlled mutation path for assigning tags to multiple documents. ERPNext remains responsible for document visibility, tag write permission, tag normalization, assignment policy, and audit history. The Next.js frontend validates selected names, tag text, mutation mode, and reason before submitting through an authenticated ERPNext session.

## List Capability

Document rows may include a tag update capability:

```json
{
  "capabilities": {
    "can_update_tags": true
  }
}
```

The frontend also accepts `canUpdateTags`. Missing values default to `false`.

## Method

The frontend calls:

```text
pksp_erp.api.documents.bulk_update_tags
```

Payload:

```json
{
  "names": ["DOC-0008", "DOC-0012"],
  "mode": "add",
  "tags": ["خرید", "مصوبه"],
  "reason": "دسته‌بندی گروهی"
}
```

## Modes

- `add`: add the given tags to each selected document without removing existing tags
- `remove`: remove the given tags from each selected document
- `replace`: replace the tag set on each selected document with the given tags

## Frontend Validation

- Selected document names are normalized, deduplicated, restricted to safe document-name characters, and capped at 100.
- `mode` must be `add`, `remove`, or `replace`.
- At least one tag is required.
- Tags are parsed from Persian commas, English commas, or new lines.
- Tags are deduplicated.
- Tags are capped at 20 items and 50 characters per tag.
- `reason` is required and capped at 2000 characters.

## Frontend UI Rules

- `/documents` renders a Persian `برچسب گروهی` section inside the selected-actions toolbar.
- The form is enabled only when:
  - the list source is ERPNext
  - at least one document is selected
  - every selected document has `canUpdateTags`
- Fixture mode renders the form disabled and never pretends local mutations succeeded.
- Successful actions revalidate `/documents` and every selected detail route.

## ERPNext Rules

ERPNext must:

- re-check document read/write permission for every selected document
- enforce tag update permission per document
- apply mode semantics atomically or return a safe partial-denial policy response
- validate tag limits server-side
- audit actor, timestamp, selected names, mode, tags, and reason
- return safe permission/validation errors without exposing raw tracebacks

## Error Policy

The server action returns Persian-safe validation errors before calling ERPNext. ERPNext permission and validation failures pass through the existing safe Frappe error mapper.

## Next Slice

Tag autocomplete can use the existing `tags` list response to improve tag entry in filter, metadata, create, and bulk tag forms.
