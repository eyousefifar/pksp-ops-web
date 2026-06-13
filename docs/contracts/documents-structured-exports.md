# Documents Structured Exports Contract

Date: 2026-06-04

Slice: DOC-015 structured metadata and file-package exports

## Purpose

Managers and records staff need exports that preserve active document filters and permission boundaries. The frontend exposes two export formats: metadata CSV and a file package. ERPNext remains responsible for row-level visibility, file eligibility, export audit, archive package creation, and final download authorization.

## Frontend Route

```text
GET /api/documents/export
```

Accepted query parameters:

```text
view=purchase-review
query=pump
category=meeting
archiveState=active
owner=user@example.com
folder=جلسات / خرید
tag=خرید
classification=داخلی
retentionFrom=2031-06-02
retentionTo=2036-12-31
sortBy=updatedAt
sortDir=desc
names=DOC-0008,DOC-0012
format=package
```

Format values:

- `csv`: metadata list export, default when missing or invalid
- `package`: permitted file package export

Selected names are normalized, deduplicated, restricted to safe document-name characters, and capped at 100 before ERPNext receives them.

## ERPNext Method

Method:

```text
pksp_erp.api.documents.export_documents
```

Payload for metadata CSV:

```json
{
  "filters": {
    "tag": "خرید",
    "sortBy": "updatedAt",
    "sortDir": "desc"
  },
  "format": "csv"
}
```

Payload for selected file package:

```json
{
  "filters": {
    "tag": "خرید",
    "sortBy": "updatedAt",
    "sortDir": "desc"
  },
  "format": "package",
  "names": ["DOC-0008", "DOC-0012"]
}
```

Expected response:

```json
{
  "url": "/private/files/document-export-2026-06-04.zip"
}
```

The URL may be relative or on the configured ERPNext origin. Cross-origin URLs are rejected by the frontend proxy.

## Frontend Rules

- The browser never receives ERPNext file URLs directly.
- The browser never calls ERPNext directly.
- The export route requires Documents module access and an authenticated ERPNext session.
- CSV links omit `format` for backward compatibility; ERPNext still receives `format: "csv"`.
- Package links include `format=package`.
- Fixture mode keeps both export actions disabled.
- Selected package export is enabled only when every selected document has `canExport: true`.

## Backend Rules

ERPNext must:

- apply document read/export permission to every exported row and file
- exclude files that are quarantined, unsafe, or not exportable for the current user
- audit actor, timestamp, filters, selected names, format, result count, and package/file identifiers
- generate package files server-side, preferably asynchronously if package size can be large
- return a safe same-origin or relative file URL only after the package is ready
- avoid leaking inaccessible document names through error details

## Tests

Current frontend coverage:

- `src/domains/documents/model.test.ts`
- `tests/e2e/design-system.spec.ts`
