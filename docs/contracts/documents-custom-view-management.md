# Documents Custom View Management Contract

Date: 2026-06-03

## Purpose

DOC-013 custom views need audited create, update, and delete commands after read/navigation is available. ERPNext remains responsible for custom view ownership, sharing, permission checks, uniqueness, and audit history. The Next.js frontend validates command shape, renders Persian locked controls in fixture mode, and submits only normalized filter snapshots through authenticated ERPNext sessions.

## List Capability

`pksp_erp.api.documents.list_documents` may include:

```json
{
  "can_manage_custom_views": true
}
```

The frontend also accepts `canManageCustomViews`. Missing values default to `false`.

## Create Method

The frontend calls:

```text
pksp_erp.api.documents.create_custom_view
```

Payload:

```json
{
  "label": "بازبینی خرید",
  "description": "مصوبه‌های خرید",
  "filters": {
    "tag": "خرید",
    "sortBy": "updatedAt",
    "sortDir": "desc"
  },
  "is_shared": true
}
```

## Update Method

The frontend calls:

```text
pksp_erp.api.documents.update_custom_view
```

Payload:

```json
{
  "view_id": "purchase-review",
  "label": "بازبینی خرید",
  "description": "مصوبه‌های خرید",
  "filters": {
    "tag": "خرید",
    "sortBy": "updatedAt",
    "sortDir": "desc"
  },
  "is_shared": false,
  "reason": "اصلاح فیلترهای نما"
}
```

## Delete Method

The frontend calls:

```text
pksp_erp.api.documents.delete_custom_view
```

Payload:

```json
{
  "view_id": "purchase-review",
  "reason": "نمای تکراری است"
}
```

## Frontend Validation

- `view_id` uses the safe custom-view id contract: ASCII letters, numbers, `_`, `.`, and `-`, capped at 80 characters.
- `label` is required and capped at 80 characters.
- `description` is optional and capped at 240 characters.
- `reason` is required for update/delete and capped at 2000 characters.
- Saved filters are normalized through the document list filter schema.
- The active route `view` id is removed from saved filters so a view never recursively saves itself.
- At least one saved filter or sort field is required for create/update.

## Frontend UI Rules

- `/documents` renders `مدیریت نماها`.
- Controls are disabled unless the list source is ERPNext and `canManageCustomViews` is true.
- Create/update commands save the current effective filter/sort state.
- Update/delete commands require an existing custom view.
- Fixture mode shows the disabled reason and never pretends local mutations succeeded.

## ERPNext Rules

ERPNext must:

- enforce custom view ownership and sharing permissions
- validate filters again server-side
- audit create/update/delete with actor, timestamp, and reason where provided
- keep deleted views from being selectable or applied
- return safe permission/validation errors without exposing raw tracebacks

## Error Policy

The server action returns Persian-safe validation errors before calling ERPNext. ERPNext permission and validation failures pass through the existing safe Frappe error mapper.

## Next Slice

Tag autocomplete or tag assignment can build on the same normalized list/tag contract after custom view management is stable.
