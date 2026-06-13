# Documents Download Proxy Hardening Review

Date: 2026-06-02

## Scope

This review covers the fourth Documents module hardening slice in `pksp-ops-web`: replacing direct ERPNext file redirects with a server-side download proxy and adding safe response-header filtering.

## Source Alignment

- The requirements workbook requires secure document repository behavior, permissioned access, safe file handling, and audit-ready download behavior for `DOC`.
- Previous slices prepared the `/api/documents/[name]/download` route and identified direct ERPNext file redirects as a residual risk.
- This slice keeps ERPNext/Frappe as the file authority while ensuring the browser receives file bytes through the Next.js backend-for-frontend.

## Simplicity Review

- The route still asks ERPNext for the permitted file URL through `pksp_erp.api.documents.get_download_url`.
- URL origin validation remains in the existing Frappe adapter.
- The new proxy helper only builds the user-session file request headers and filters upstream response headers.
- No local file persistence, caching layer, or storage abstraction was added.

## Correctness Review

- The download route now fetches the ERPNext file server-side with the sealed user session id.
- Relative ERPNext file URLs and same-origin ERPNext absolute URLs are accepted.
- Cross-origin file URLs are rejected by the existing origin check.
- If ERPNext is not configured, the route still returns `404` and hides document availability.
- If ERPNext returns no file body or a failed response, the route returns a safe `502` JSON error.

## Security Review

- Browser users no longer follow direct Frappe file links from the frontend route.
- The proxy sends only `sid=<session>` to ERPNext.
- The response strips unsafe upstream headers such as `Set-Cookie` and `Authorization`.
- The browser receives only safe file headers: content type, content length, content disposition, `Cache-Control: no-store`, and `X-Content-Type-Options: nosniff`.
- ERPNext still must enforce document-level download permission before returning a file URL.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 42 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Production visual QA was done with Playwright screenshots:

- `artifacts/screenshots/documents-detail-proxy-hardening-desktop-full.png`
- `artifacts/screenshots/documents-detail-proxy-hardening-mobile-full.png`
- `artifacts/screenshots/documents-detail-not-found-mobile-full.png`

## Residual Risks

- Live ERPNext proxy behavior still needs integration testing once `pksp_erp.api.documents.get_download_url` exists.
- The proxy does not yet emit an audit event after a successful byte stream.
- Antivirus/quarantine remains an upload-side backend requirement.
- Large-file streaming behavior should be tested against production infrastructure limits.

## Next Implementation Phase

Build deeper negative-flow coverage:

- permission-denied ERPNext contract fixtures for detail/update/download
- browser-visible upload validation states for unsafe extension and oversize files
- audit event contract for successful download
- field-level edit capability display once ERPNext returns editable metadata fields
