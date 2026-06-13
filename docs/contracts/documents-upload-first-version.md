# Documents Upload First Version Contract

Date: 2026-06-03

## Method

ERPNext method:

```text
pksp_erp.api.documents.upload_version
```

The same method handles normal version uploads and the first file upload after metadata-only document creation.

## Request

The frontend calls the method with `multipart/form-data`.

Required fields:

```text
document_name=DOC-0042
file=<binary file>
is_first_version=1
```

Optional fields:

```text
comment=نسخه اول مستند
```

For later versions, `is_first_version=0`.

## Field Rules

- `document_name` must identify a document readable by the current session.
- `file` is required.
- Allowed file extensions are `pdf`, `doc`, `docx`, `xls`, `xlsx`, `png`, `jpg`, and `jpeg`.
- Maximum frontend upload size is 25 MB. ERPNext should enforce the same or stricter limit.
- `is_first_version=1` means the document currently has no version rows and this upload should become the current version.

## Response

ERPNext should return created version metadata in `message`:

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

Required response fields:

- `name` or `id`
- `version`
- `is_current`

Optional response fields:

- `file_name`
- `uploaded_at`

For backwards compatibility, an empty response is accepted as success, but the frontend can only show the created version line when metadata is returned.

## Permission Rules

- ERPNext must enforce upload permission for the current session.
- If `is_first_version=1` but the document already has a version, ERPNext should reject the request or treat it as a normal version according to backend workflow policy.
- The frontend disables the upload form when ERPNext is unavailable or the detail response says `can_upload_version` is false.

## Frontend Revalidation

After a successful upload, the frontend revalidates:

- `/documents`
- `/documents/[name]`

This lets a metadata-only draft detail refresh into a current-version state.
