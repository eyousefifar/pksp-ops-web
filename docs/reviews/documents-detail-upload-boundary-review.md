# Documents Detail Upload Boundary Review

Date: 2026-06-02

## Scope

This review covers the second Documents module slice in `pksp-ops-web`: the Persian document detail route at `/documents/[name]`, version history, activity display, upload validation boundary, and safe download API boundary.

## Source Alignment

- The requirements workbook identifies versioning, metadata, secure access, file type handling, and library retrieval as MVP-1 requirements for `DOC`.
- The phase plan requires document detail, metadata form, upload component, attachment/version display, and secure download behavior.
- ERPNext/Frappe remains the backend authority. This frontend slice prepares planned custom methods:
  - `pksp_erp.api.documents.get_document_detail`
  - `pksp_erp.api.documents.upload_version`
  - `pksp_erp.api.documents.get_download_url`

## Simplicity Review

- The detail route stays thin and delegates to `DocumentsDetailScreen`.
- Detail parsing, fixture data, Frappe fetching, upload validation, and UI are separated by domain boundary.
- The upload form is the only client component because it needs `useActionState`.
- No local file storage, fake persistence, or browser-side ERPNext call was added.
- Mobile version history uses simple cards; desktop uses the shared table primitive.

## Correctness Review

- Detail payloads are parsed with Zod.
- Unknown fixture documents render a safe Persian not-found state.
- Upload candidates validate document id, file presence, file size, and extension.
- Allowed extensions are limited to common document/image formats: PDF, Word, Excel, PNG, JPG/JPEG.
- The max upload size is 25 MB.
- Fixture mode disables upload and download instead of pretending to complete file operations.
- Live download URLs must be relative or on the configured ERPNext origin.

## Security Review

- Frappe credentials and session cookies remain server-only.
- Upload posts `FormData` through a server action; the browser never receives ERPNext credentials.
- Download uses a Next route that checks module access before asking ERPNext for a URL.
- Download URLs are origin-restricted to avoid open redirects; the follow-up proxy slice streams the file through Next.js instead of redirecting the browser.
- While ERPNext is not configured, the download route returns `404` and does not expose document details.
- Future production upload must add antivirus/quarantine integration and ERPNext document-level permission enforcement.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 37 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Production visual QA was done with Playwright screenshots:

- `artifacts/screenshots/documents-detail-desktop-full.png`
- `artifacts/screenshots/documents-detail-mobile-full.png`
- `artifacts/screenshots/documents-detail-not-found-mobile-full.png`

## Residual Risks

- The ERPNext methods listed above are not implemented in this repo yet.
- Upload validation does not yet include virus scanning, content sniffing, or checksum handling.
- Metadata edit was intentionally deferred in this slice and implemented in the follow-up metadata edit contract slice.
- Version restore is not implemented yet.
- The follow-up proxy hardening slice replaced direct redirect behavior with server-side file streaming.

## Next Implementation Phase

Build deeper document backend hardening:

- permission-denied detail and download tests
- upload error states for oversize and unsafe extensions in browser flow
- audit event contract for successful download
