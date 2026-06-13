# Documents Validation Negative Flow Review

Date: 2026-06-02

## Scope

This review covers the fifth Documents module hardening slice in `pksp-ops-web`: explicit Persian validation-policy display, stronger upload/metadata/download negative-flow tests, and removal of browser-native English file input text from the Persian document detail screen.

## Source Alignment

- The requirements workbook requires secure document repository behavior, permissioned file handling, metadata indexing, and searchable retrieval for `DOC`.
- The saved frontend architecture requires Persian-only UI copy, thin routes, domain-owned validation, server-only Frappe calls, and browser coverage for user-visible behavior.
- The saved Frappe references keep ERPNext/Frappe as the backend authority for authentication, permissions, files, and DocType behavior.

## Simplicity Review

- Upload and metadata limits remain in the existing document domain validator.
- The upload and metadata forms only display policy hints; they do not add fake fixture mutations or browser-side ERPNext calls.
- The visible file picker is a small client wrapper around the real file input, so the existing server action still receives the selected file through `FormData`.
- No new validation library, state manager, mock live mode, storage layer, or API route was added.

## Correctness Review

- Upload validation now has tests for unsafe extensions, missing extensions, and files just above the 25 MB cap.
- Metadata validation now has tests for too many tags and overlong tags.
- Download proxy tests now assert the safe fallback content type when ERPNext does not provide one.
- Browser tests now assert the Persian upload policy, metadata limits, Persian file picker labels, and disabled fixture-state messages.
- The document detail UI still disables real upload and metadata writes while ERPNext is not configured.

## Security Review

- Browser users still cannot call ERPNext directly.
- The hidden native file input remains subject to server-side validation before any upload reaches ERPNext.
- The UI policy text mirrors the server validation boundary, reducing accidental unsafe file submissions without treating frontend checks as authoritative.
- The download proxy still strips unsafe upstream headers and defaults to `application/octet-stream` when needed.
- ERPNext must still enforce document-level permissions, antivirus/quarantine, and audit logging for live uploads/downloads.

## Persian UI Review

- The visible upload file picker now uses Persian text:
  - `انتخاب فایل`
  - `فایلی انتخاب نشده است`
- The browser-native English `Choose File` and `No file chosen` strings are visually hidden.
- The upload policy avoids mixed English/Persian ordering problems by using Persian file type names.
- Desktop and mobile screenshots show no overlap or broken RTL layout in the document detail screen.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 46 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Production visual QA was done with Playwright screenshots and console checks:

- `artifacts/screenshots/documents-validation-policy-desktop-full.png`
- `artifacts/screenshots/documents-validation-policy-mobile-full.png`

The screenshot helper also confirmed:

- 0 browser console errors
- native English file input text not visible

## Residual Risks

- Live ERPNext upload/download behavior still needs integration tests once the `pksp_erp.api.documents.*` methods exist.
- Antivirus/quarantine remains an ERPNext backend requirement before production upload.
- The proxy still needs an audit-event contract for successful downloads.
- Field-level metadata permissions still need to be displayed once ERPNext returns per-field edit capability.

## Next Implementation Phase

Build the document audit and permission-contract slice:

- ERPNext contract tests for permission-denied detail/update/download responses
- backend audit event contract for successful document download
- frontend handling for ERPNext permission-denied responses on metadata update and upload
- field-level edit capability display after the backend returns editable metadata fields
