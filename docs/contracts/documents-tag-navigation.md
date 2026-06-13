# Documents Tag Navigation Contract

Date: 2026-06-03

## Purpose

DOC-013 includes tags as part of document library management. ERPNext remains responsible for tag assignment, tag visibility, and permission-filtered counts. The Next.js frontend renders a tag summary, validates tag route state, and sends an exact tag filter through the same list/export contracts as folders and sorting.

## List Response Fields

`pksp_erp.api.documents.list_documents` may include:

```json
{
  "source": "erpnext",
  "filters": {
    "tag": "خرید"
  },
  "tags": [
    {
      "label": "خرید",
      "documentCount": 12
    }
  ],
  "documents": []
}
```

The frontend also accepts ERPNext-friendly variants:

- `tag`
- `name`
- `document_count`
- `count`

Missing `tags` defaults to `[]`.

## List Filter

The list and export methods accept an optional normalized exact tag filter:

```json
{
  "tag": "خرید"
}
```

ERPNext should match the tag value exactly after applying user permissions.

## Frontend Rules

- `/documents` renders a compact Persian tag panel.
- Selecting a tag links to `/documents?tag=<label>`.
- The "all tags" link removes only the tag filter and preserves other filters.
- The filter form exposes the current `برچسب` value and preserves sort state.
- Export links preserve the active tag filter.

## ERPNext Rules

ERPNext must:

- return only tags visible through readable documents
- compute counts after permission filtering
- apply the selected tag filter before returning documents
- avoid exposing raw tag IDs unless PKSP defines a separate tag-id contract
- validate tag inputs defensively even though the frontend normalizes route state

## Error Policy

Invalid or inaccessible tags should return an empty list or a safe Frappe permission/validation error. The frontend never exposes raw backend exceptions.

## Next Slice

Custom views can now save and restore query, folder, tag, retention, category, archive-state, and sort route state.
