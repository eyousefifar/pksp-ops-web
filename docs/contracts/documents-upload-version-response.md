# Documents Upload Version Response Contract

Date: 2026-06-03

## Method

ERPNext method:

```text
pksp_erp.api.documents.upload_version
```

## Response Metadata

After a successful upload, ERPNext should return the created version metadata in `message`.

```json
{
  "message": {
    "name": "DOC-0042-V1",
    "version": "v1.0",
    "is_current": 1,
    "file_name": "quality.pdf",
    "uploaded_at": "2026-06-03T11:00:00+03:30"
  }
}
```

Required fields:

- `name` or `id`
- `version`
- `is_current`

Optional fields:

- `file_name`
- `uploaded_at`

## Frontend Behavior

- The upload server action parses this response at the Frappe adapter boundary.
- If metadata is returned, the Persian upload form can show `نسخه ثبت‌شده: {version}` and `نسخه جاری`.
- Empty responses remain accepted for backwards compatibility, but no version detail line is displayed.
- Malformed non-empty metadata should fail parsing and surface as a safe ERPNext/server error.

## Revalidation

After success, the frontend revalidates:

- `/documents`
- `/documents/[name]`

The upload form also requests a client route refresh after a successful action state. This lets the detail page refresh from a first-version upload state into a current-version state without inventing version-history rows in local client state.
