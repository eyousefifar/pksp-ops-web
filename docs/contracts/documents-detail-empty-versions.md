# Documents Detail Empty Versions Contract

Date: 2026-06-03

## Method

ERPNext method:

```text
pksp_erp.api.documents.get_document_detail
```

## Use Case

After `pksp_erp.api.documents.create_document`, the document metadata record may exist before any file version is uploaded. The frontend must receive a valid detail response with an empty version history.

## Response Shape

```json
{
  "source": "erpnext",
  "generatedAt": "2026-06-03T10:30:00.000Z",
  "document": {
    "name": "DOC-0042",
    "title": "سند کنترل کیفیت",
    "finalStatus": "draft",
    "archiveState": "active",
    "version": "ثبت نشده",
    "fileType": "بدون فایل",
    "fileSizeLabel": "بدون فایل",
    "can_upload_version": 1,
    "can_download": 0,
    "versions": [],
    "workflow_history": [
      {
        "name": "DOC-0042-WF-0001",
        "from_status": null,
        "to_status": "draft",
        "actor": "quality@example.com",
        "at": "2026-06-03T10:30:00+03:30",
        "reason": "Initial metadata record created."
      }
    ],
    "activity": [
      {
        "id": "DOC-0042-created",
        "title": "Document created",
        "actor": "quality@example.com",
        "at": "2026-06-03T10:30:00+03:30",
        "description": "Initial metadata record created."
      }
    ]
  }
}
```

## Rules

- `versions` must be an empty array when no file version exists.
- `can_download` should be false until a downloadable version exists.
- `can_upload_version` may be true if the current user can attach the first version.
- `version`, `fileType`, and `fileSizeLabel` must still be present because the list/detail summary shows them.
- The first workflow row should record the initial `draft` state.
- The first activity row should record metadata creation.

## Frontend Behavior

When `versions` is empty, the detail page shows a Persian handoff state instructing the user to upload the first file version from `افزودن نسخه جدید`.
