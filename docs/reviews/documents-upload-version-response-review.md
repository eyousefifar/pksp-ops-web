# Documents Upload Version Response Review

Date: 2026-06-03

## Scope

This slice teaches the Documents module to consume version metadata returned by ERPNext after a version upload. The goal is to avoid treating uploads as a blind success: when ERPNext returns the created version, the frontend parses it, carries it through the server action, and shows a concise Persian confirmation.

## Code Changes

- Added `documentUploadedVersionSchema` to normalize ERPNext/Frappe response fields into frontend-safe camelCase data.
- Updated the Frappe upload adapter to return `DocumentUploadedVersion | null` after parsing the backend response.
- Updated the upload server action to include `uploadedVersion` in successful action state.
- Updated the Persian upload form to show the uploaded version number and whether ERPNext marked it as the current version.
- Added an upload-version response contract so backend/frontend expectations are explicit.
- Extended model, adapter, and server-action tests around response normalization and empty response handling.

## Architecture Alignment

The change keeps the module boundary intact:

- ERPNext field names are accepted only at the adapter/schema boundary.
- UI components receive normalized domain data and Persian copy keys.
- The upload form remains a small client component using a server action instead of direct ERPNext calls.
- The backend contract remains documented separately from implementation details.

This keeps the Next.js frontend simple while preserving ERPNext as the source of truth for document version identity and current-version state.

## Simplicity Review

The implementation is intentionally small:

- No optimistic version list mutation was added in this slice.
- No separate state manager was introduced.
- Empty ERPNext responses are accepted as `null` for compatibility with endpoints that acknowledge upload without returning metadata.
- The UI only displays returned metadata when it exists.

## Correctness Review

Covered behavior:

- `name` is normalized to `id`.
- `is_current` is normalized to `isCurrent`.
- `file_name` and `uploaded_at` are optional.
- Upload form data still sends `document`, `file`, `version_note`, and `is_first_version`.
- A successful upload can return parsed version metadata.
- An empty upload response remains a successful upload without metadata.

## Security Review

- File upload still flows through the server action and Frappe adapter, not from the browser directly to ERPNext.
- Returned backend data is schema-validated before it reaches UI state.
- The frontend does not trust client-provided version numbers.
- No new public secrets, credentials, or direct ERPNext browser calls were introduced.

## Persian UI Review

The success details are short and localized:

- `نسخه ثبت‌شده: {version}`
- `نسخه جاری`

The text only appears after a successful upload response with metadata, so existing empty-version and disabled states remain uncluttered.

## Verification

Commands completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/adapters/frappe/upload-document-version.test.ts src/domains/documents/usecases/upload-document-version-action.test.ts`
- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Result counts:

- Focused tests: 47 passed
- Full unit/component tests: 95 passed
- Browser e2e tests: 32 passed

Visual production screenshots:

- `artifacts/screenshots/documents-upload-version-response-desktop-full.png`
- `artifacts/screenshots/documents-upload-version-response-mobile-full.png`

The production visual check found no console/page errors and no document-level horizontal overflow.

## Contract Artifact

- `docs/contracts/documents-upload-version-response.md`
- `docs/contracts/documents-upload-first-version.md`

## Residual Risks

- Live ERPNext behavior still needs smoke testing with real credentials and a real document upload endpoint.
- Backend response shape must remain aligned with the documented contract.
- The version history list is not refreshed from live data in this slice; that belongs to the next integration slice.

## Next Phase

Implement the post-upload detail refresh:

1. Revalidate the document detail route after upload.
2. Ensure the latest version history is visible after successful upload.
3. Add a live-mode smoke checklist for ERPNext upload and returned version metadata.
