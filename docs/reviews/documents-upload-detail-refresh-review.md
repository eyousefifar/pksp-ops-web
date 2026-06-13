# Documents Upload Detail Refresh Review

Date: 2026-06-03

## Scope

This slice completes the post-upload refresh path for the Documents detail screen. The server action already revalidated `/documents` and `/documents/[name]`; the upload form now requests a client route refresh after a successful action state so the visible detail route can pull fresh ERPNext data.

## Code Changes

- Added `useRouter().refresh()` to `DocumentUploadForm` after successful uploads.
- Reset the form controls after success so the file label returns to `فایلی انتخاب نشده است`.
- Kept Persian success/version feedback visible while the refresh is requested.
- Added a focused component test for the refresh behavior.
- Added a dedicated refresh contract artifact.

## Architecture Alignment

- ERPNext remains the source of truth for version history.
- The server action remains the only upload entry point.
- The client refresh only re-reads the current route after the server action revalidates cache paths.
- The UI does not synthesize a version-history row from local file input.

## Simplicity Review

The change is intentionally local to the upload form. No global state, polling, optimistic cache mutation, or custom event bus was added. A ref tracks the last successful action state so the refresh is not repeatedly triggered by ordinary rerenders.

## Correctness Review

Covered behavior:

- No refresh occurs for idle or error states.
- A successful action state triggers exactly one route refresh for that state.
- File/comment controls reset after success.
- Persian upload success and returned-version metadata remain visible.
- Server-side `revalidatePath` behavior remains covered in the action tests.

## Security Review

- The browser still cannot upload directly to ERPNext.
- The refresh does not expose credentials or backend URLs.
- The client does not trust selected-file metadata as a persisted document version.
- Failed validation, disabled ERPNext, missing login, and ERPNext permission errors do not trigger a refresh.

## Persian UI Review

The form continues to use the existing Persian labels and messages:

- `نسخه اول فایل برای ERPNext ارسال شد.`
- `نسخه ثبت‌شده: {version}`
- `نسخه جاری`
- `فایلی انتخاب نشده است`

The reset state is consistent with the existing upload control and avoids leaving a stale selected filename visible after success.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/components/document-upload-form.test.tsx src/domains/documents/usecases/upload-document-version-action.test.ts src/domains/documents/adapters/frappe/upload-document-version.test.ts src/domains/documents/model.test.ts`

Full commands completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Focused result:

- 49 tests passed

Full results:

- Unit/component tests: 97 passed
- Browser e2e tests: 32 passed

Visual production screenshots:

- `artifacts/screenshots/documents-upload-detail-refresh-desktop-full.png`
- `artifacts/screenshots/documents-upload-detail-refresh-mobile-full.png`

The production visual check found no console/page errors and no document-level horizontal overflow.

## Contract Artifact

- `docs/contracts/documents-upload-detail-refresh.md`
- `docs/contracts/documents-upload-version-response.md`

## Residual Risks

- Live ERPNext smoke testing is still required to prove that the backend returns updated version history immediately after upload.
- If the backend performs asynchronous file processing, the detail route may refresh before the version appears; that should be handled in a later live-mode integration slice if observed.

## Next Phase

Move to live-mode upload smoke planning or the next Documents workflow slice.
