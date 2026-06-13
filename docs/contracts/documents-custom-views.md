# Documents Custom Views Contract

Date: 2026-06-03

## Purpose

DOC-013 needs saved list states for document library work. ERPNext remains the authority for creating, sharing, permission-filtering, and applying custom views. The Next.js frontend renders readable custom views, accepts a safe `view` route id, and keeps the selected view in list/export payloads.

## List Response Fields

`pksp_erp.api.documents.list_documents` may include:

```json
{
  "source": "erpnext",
  "filters": {
    "view": "purchase-review",
    "tag": "خرید",
    "sortBy": "updatedAt",
    "sortDir": "desc"
  },
  "customViews": [
    {
      "id": "purchase-review",
      "label": "بازبینی خرید",
      "description": "پیگیری مصوبه‌های خرید",
      "filters": {
        "tag": "خرید",
        "sortBy": "updatedAt",
        "sortDir": "desc"
      },
      "documentCount": 12,
      "isDefault": false,
      "isShared": true
    }
  ],
  "documents": []
}
```

The frontend also accepts ERPNext-friendly variants:

- `custom_views`
- `name` or `view_id` for the view id
- `document_count` or `count`
- `is_default`
- `is_shared`
- nested filter keys such as `archive_state`, `retention_from`, `sort_by`, and `sort_dir`

Missing `customViews` defaults to `[]`.

## Route Filter

The frontend accepts a normalized custom view id:

```json
{
  "view": "purchase-review"
}
```

Allowed ids are ASCII letters, numbers, `_`, `.`, and `-`, capped at 80 characters. Unsafe ids are ignored before reaching ERPNext.

## Frontend Rules

- `/documents` renders a compact Persian `نماهای سفارشی` panel.
- Selecting a view links to `/documents?view=<id>` and restores that saved state.
- Selecting `نمای آزاد` returns to `/documents`.
- Filter form submissions preserve the selected `view` with a hidden field.
- Export links preserve the selected view and the effective filters returned by the list response.

## ERPNext Rules

ERPNext must:

- return only views visible to the current user
- apply view filters after permission checks
- return `filters` as the effective state used for the list
- compute `documentCount` after permissions
- reject inaccessible or deleted view ids with a safe empty list or permission/validation error
- keep custom view mutation in separate audited endpoints

## Error Policy

Invalid route ids are dropped by the frontend. Valid but inaccessible ids must be handled by ERPNext without exposing raw backend exceptions.

## Next Slice

After read/navigation is stable, custom view create/update/delete can add audited mutations against ERPNext.
