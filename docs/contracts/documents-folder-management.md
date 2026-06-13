# Documents Folder Management Contract

Date: 2026-06-03

## Purpose

DOC-013 requires folder management in the document library. ERPNext remains responsible for folder authorization, uniqueness, rename behavior, delete policy, document reassignment, and audit. The Next.js frontend validates command shape, renders Persian locked controls in fixture mode, and submits folder commands only through the authenticated ERPNext session.

## List Capability

`pksp_erp.api.documents.list_documents` may include:

```json
{
  "source": "erpnext",
  "can_manage_folders": true,
  "folders": []
}
```

The frontend also accepts `canManageFolders`. Missing capability defaults to `false`.

## ERPNext Methods

Create folder:

```text
pksp_erp.api.documents.create_folder
```

Payload:

```json
{
  "path": "پروژه‌ها / مخزن غرب"
}
```

Rename folder:

```text
pksp_erp.api.documents.rename_folder
```

Payload:

```json
{
  "path": "جلسات / خرید",
  "new_path": "جلسات / کمیته خرید",
  "reason": "اصلاح ساختار کتابخانه"
}
```

Delete folder:

```text
pksp_erp.api.documents.delete_folder
```

Payload:

```json
{
  "path": "مالی / پرداخت‌ها",
  "reason": "پوشه خالی است"
}
```

## Frontend Rules

- Folder management controls render on `/documents`.
- Controls are enabled only when:
  - list source is `erpnext`
  - `canManageFolders === true`
- Fixture mode shows the controls but keeps them disabled.
- Folder paths are normalized by trimming segments and joining them with ` / `.
- Folder paths reject empty segments, `.` and `..`, backslashes, control characters, and values longer than 240 characters.
- Rename and delete commands require an audit reason.
- Successful mutations revalidate `/documents`.

## ERPNext Rules

ERPNext must:

- verify the acting user's permission to manage document folders
- enforce folder uniqueness and parent existence
- define whether rename moves child folders and document memberships
- define delete policy for non-empty folders
- persist actor, timestamp, old path, new path if any, and reason
- return safe Frappe permission/validation errors without exposing raw implementation details

## Error Policy

The frontend maps Frappe errors through the existing safe error policy. ERPNext validation errors should include Persian-safe user messages when available.

## Next Slice

Continue DOC-013 with file-link/custom-view/tag/sortable-column behaviors after folder commands are stable.
