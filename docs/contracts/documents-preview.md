# Documents Preview Contract

Date: 2026-06-03

## Purpose

The Documents module needs a safe preview path for common files without exposing direct ERPNext file URLs to the browser.

ERPNext remains responsible for document permission, version permission, file safety, and any conversion required for non-browser-native formats. The Next.js frontend only shows preview links that ERPNext declares in the document detail response, and the preview API only proxies safe inline content types.

## Detail Response Field

Each version row in `pksp_erp.api.documents.get_document_detail` may include:

```json
{
  "id": "DOC-0008-current",
  "version": "v1.2",
  "file_name": "DOC-0008.pdf",
  "scan_status": "clean",
  "preview_href": "/api/documents/DOC-0008/preview?version=v1.2",
  "download_href": "/api/documents/DOC-0008/download?version=v1.2"
}
```

The frontend also accepts camelCase `previewHref`.

Missing `preview_href` defaults to `null`, which means the version is not previewable in the frontend.

## ERPNext Method

The preview route calls:

```text
pksp_erp.api.documents.get_preview_url
```

Payload:

```json
{
  "name": "DOC-0008",
  "version": "v1.2"
}
```

Expected response:

```json
{
  "url": "/private/files/DOC-0008.pdf"
}
```

The URL may be relative or on the configured ERPNext origin. Cross-origin URLs are rejected by the frontend proxy.

## Frontend Rules

- Preview links are shown only when:
  - the user can download/access the version
  - the version has `preview_href`
  - `scan_status === "clean"`
- Missing preview data does not create a preview link.
- Non-clean versions must not show preview links.
- The frontend does not infer previewability from file extension alone for live ERPNext data.

## Preview Proxy Rules

The Next.js route is:

```text
GET /api/documents/:name/preview?version=v1.2
```

The route:

- requires the same Documents module route access as download
- requires an authenticated ERPNext session
- hides forbidden/missing records as `404 {"error":"not_found"}`
- forwards only the ERPNext `sid` cookie to the upstream file request
- strips upstream cookies and authorization headers
- sends `Cache-Control: no-store`
- sends `X-Content-Type-Options: nosniff`
- sends `Content-Disposition: inline`

Allowed preview content types:

- `application/pdf`
- `image/png`
- `image/jpeg`

Unsupported content types return:

```json
{
  "error": "unsupported_preview"
}
```

with HTTP status `415`.

## Backend Rules

- ERPNext must not return preview URLs for quarantined, failed, pending, or not-scanned versions.
- ERPNext must not return preview URLs for users without document/version access.
- ERPNext should return converted preview assets for DOCX/XLSX only after conversion is safe and permission-checked.
- ERPNext should audit preview access or expose a dedicated audit method before production rollout.
