# ERPNext Documents List Capability Contract

Date: 2026-06-02

## Method

`pksp_erp.api.documents.list_documents`

The method is called server-side from Next.js through the Frappe client. The browser must not call ERPNext directly.

## Request Payload

```json
{
  "query": "پرداخت",
  "category": "financial",
  "archiveState": "active",
  "owner": "مدیر مالی",
  "retentionFrom": "2031-06-02",
  "retentionTo": "2036-06-02"
}
```

All request fields are optional. Dates are Gregorian ISO `YYYY-MM-DD` strings after Persian digit normalization in Next.js.

## Response Shape

```json
{
  "source": "erpnext",
  "generatedAt": "2026-06-02T12:00:00.000Z",
  "filters": {
    "query": "پرداخت",
    "category": "financial"
  },
  "documents": [
    {
      "name": "DOC-0008",
      "title": "صورتجلسه کمیته خرید",
      "category": "meeting",
      "owner": "دبیرخانه",
      "department": "واحد اداری",
      "project": null,
      "folder": "جلسات / خرید",
      "classification": "داخلی",
      "tags": ["جلسه", "خرید"],
      "finalStatus": "final",
      "archiveState": "active",
      "version": "v1.2",
      "fileType": "PDF",
      "fileSizeLabel": "۲.۴ MB",
      "updatedAt": "2026-06-02T09:15:00+03:30",
      "retentionAt": "2031-06-02T00:00:00+03:30",
      "href": "/documents/DOC-0008",
      "capabilities": {
        "canDownload": true,
        "canExport": true,
        "canChangeArchiveState": false
      }
    }
  ]
}
```

## Capability Fields

Preferred response:

```json
{
  "capabilities": {
    "canDownload": true,
    "canExport": true,
    "canChangeArchiveState": false
  }
}
```

Accepted compatibility response:

```json
{
  "can_download": 1,
  "can_export": true,
  "can_change_archive_state": false
}
```

Accepted nested snake_case response:

```json
{
  "capabilities": {
    "can_download": 1,
    "can_export": true,
    "can_change_archive_state": false
  }
}
```

Missing capability values default to `false` in the Next.js parser.

## Security Rules

- ERPNext must filter the list to documents the current user can read.
- ERPNext must calculate capability fields per document for the current user and current document state.
- Next.js uses capabilities only to disable UI actions; ERPNext must still enforce permission inside:
  - `pksp_erp.api.documents.export_documents`
  - `pksp_erp.api.documents.get_download_url`
  - `pksp_erp.api.documents.update_archive_state`
  - `pksp_erp.api.documents.bulk_update_archive_state`
- Legal hold documents should usually return `canChangeArchiveState: false` unless the user has the explicit legal/DCC authority.

## Frontend Behavior

- Selected export is enabled only when every selected document has `canExport: true`.
- Bulk archive is enabled only when every selected document has `canChangeArchiveState: true`.
- Unknown selected names and missing capability fields are treated as blocked.
