# Documents Sortable Columns Contract

Date: 2026-06-03

## Purpose

DOC-013 includes sortable document library columns. ERPNext remains responsible for applying the sort to the permission-filtered document list. The Next.js frontend validates sort route state, renders Persian sortable table headers, and preserves sort state across filters and exports.

## List Filter Fields

`pksp_erp.api.documents.list_documents` accepts optional sort fields inside the same filter object used by the list route:

```json
{
  "sortBy": "updatedAt",
  "sortDir": "desc"
}
```

Allowed `sortBy` values:

- `name`
- `title`
- `category`
- `owner`
- `version`
- `finalStatus`
- `archiveState`
- `retentionAt`
- `updatedAt`

Allowed `sortDir` values:

- `asc`
- `desc`

If `sortBy` is invalid, the frontend drops the sort request. If `sortBy` is valid and `sortDir` is invalid or missing, the frontend sends `sortDir: "asc"`.

## Export Behavior

`pksp_erp.api.documents.export_documents` receives the same normalized `filters` object. ERPNext should preserve the active sort in CSV export unless PKSP later defines a separate export order.

## Frontend Rules

- Desktop table headers render as links for sortable columns.
- Header links preserve current filters and replace only `sortBy` and `sortDir`.
- Clicking an inactive column sorts ascending.
- Clicking an ascending active column switches to descending.
- Clicking a descending active column switches to ascending.
- Active sorted headers expose `aria-sort`.
- Current sort state is preserved when applying the filter form.

## ERPNext Rules

ERPNext must:

- apply sorting after permission filtering
- allow only the documented sort field names
- place null date values last for `retentionAt` unless PKSP defines a different rule
- use a stable secondary sort, preferably document name
- avoid exposing raw SQL field names to the frontend contract

## Error Policy

Invalid sort route state is normalized away on the frontend. ERPNext should still validate the received sort fields defensively.
