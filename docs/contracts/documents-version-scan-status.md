# Documents Version Scan Status Contract

Date: 2026-06-03

## Purpose

Document versions must expose file safety state so the frontend can distinguish clean files from pending, failed, or quarantined files.

ERPNext remains responsible for antivirus scanning, quarantine decisions, and final download authorization. The Next.js frontend only renders the status and refuses to offer download links unless a version is explicitly clean.

## Detail Response Field

Each version row in `pksp_erp.api.documents.get_document_detail` may include:

```json
{
  "id": "DOC-0008-current",
  "version": "v1.2",
  "file_name": "DOC-0008.pdf",
  "scan_status": "clean",
  "download_href": "/api/documents/DOC-0008/download?version=v1.2"
}
```

Accepted values:

- `not_scanned`
- `pending`
- `clean`
- `quarantined`
- `failed`

The frontend also accepts camelCase `scanStatus`.

## Frontend Rules

- Missing scan status defaults to `not_scanned`.
- Version history shows the scan status in Persian.
- Download links are shown only when:
  - document detail says download is allowed
  - the version has a download URL
  - `scan_status === "clean"`
- Non-clean versions must not show a download link.
- The frontend must not infer scan status from file extension, filename, or upload state.

## Security Rules

- ERPNext must perform and persist the actual scan/quarantine decision.
- ERPNext must continue to enforce document and version-level download permission.
- Quarantined or failed versions should never return a file URL from `get_download_url`.
- Scan status should be included in audit/workflow data when a file is quarantined or released.

## UI Copy

Persian labels:

- `اسکن نشده`
- `در انتظار اسکن`
- `تایید شده`
- `قرنطینه`
- `اسکن ناموفق`
