# Documents Batch Upload Contract

Date: 2026-06-03

Slice: DOC-010 batch scanned file intake

## Purpose

Records staff need to intake a group of scanned or received files with shared metadata. The frontend collects files and common metadata, validates the command server-side, and sends one multipart request to ERPNext. ERPNext remains the authority for creating document records, naming files, storing binaries, auditing intake, and returning per-file results.

## Frontend Scope

- Render a Persian RTL `ورود گروهی اسکن‌ها` panel on `/documents`.
- Keep all controls disabled in fixture mode or when ERPNext does not return `can_batch_upload`.
- Validate before ERPNext is called:
  - title prefix, category, owner, department, folder, classification, description
  - naming mode: `file_name` or `sequence`
  - reason
  - 1 to 20 files
  - each file max 25 MB
  - total batch max 250 MB
  - extensions: `pdf`, `doc`, `docx`, `xls`, `xlsx`, `png`, `jpg`, `jpeg`
- Use a server action. The browser never receives ERPNext credentials and never calls Frappe directly.

## ERPNext List Capability

`pksp_erp.api.documents.list_documents` may return:

```json
{
  "can_batch_upload": true
}
```

The frontend default is `false` when this field is absent.

## ERPNext Method

Method:

```text
pksp_erp.api.documents.batch_upload
```

The request is multipart `FormData`:

- `metadata`: JSON string
- `files`: repeated file fields

Metadata JSON:

```json
{
  "title_prefix": "اسکن کمیته خرید",
  "naming_mode": "file_name",
  "metadata": {
    "category": "meeting",
    "owner": "دبیرخانه",
    "department": "واحد اداری",
    "project": null,
    "folder": "جلسات / خرید",
    "classification": "داخلی",
    "tags": ["اسکن", "خرید"],
    "description": "ورود گروهی اسکن‌ها",
    "related_record": "MEET-0004",
    "impact_note": null,
    "final_status": "draft",
    "archive_state": "active"
  },
  "reason": "ثبت اسکن‌های دریافتی",
  "files": [
    { "file_name": "scan-001.pdf", "file_size": 1024, "extension": "pdf" }
  ]
}
```

## Response

ERPNext should return a summary plus per-file rows:

```json
{
  "batch_id": "BATCH-001",
  "accepted_count": 1,
  "failed_count": 1,
  "report_href": "/api/method/pksp_erp.api.documents.batch_report?batch_id=BATCH-001",
  "items": [
    {
      "file_name": "scan-001.pdf",
      "document_name": "DOC-0100",
      "document_title": "اسکن کمیته خرید - scan-001",
      "status": "accepted"
    },
    {
      "file_name": "scan-002.exe",
      "status": "failed",
      "error": "unsafe_extension"
    }
  ]
}
```

Supported item status values:

- `accepted`
- `failed`

## Backend Responsibilities

- Enforce user permission for batch intake.
- Re-check file type, file size, malware/quarantine policy, and storage limits.
- Apply naming rules consistently.
- Create one audit event for the batch and one event per accepted/failed file.
- Return safe Persian-compatible messages or stable error codes; do not leak storage paths.
- Ensure rejected files do not create orphan `File` or `Document` records.

## Tests

Current frontend coverage:

- domain validation and ERPNext payload tests in `src/domains/documents/model.test.ts`
- multipart adapter test in `src/domains/documents/adapters/frappe/batch-upload-documents.test.ts`
- server-action error/success tests in `src/domains/documents/usecases/batch-upload-documents-action.test.ts`
- Persian fixture-mode browser assertions in `tests/e2e/design-system.spec.ts`
