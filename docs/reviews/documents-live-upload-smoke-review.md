# Documents Live Upload Smoke Review

Date: 2026-06-03

## Scope

This slice adds an opt-in browser smoke for the live ERPNext Documents upload path. The normal fixture e2e suite remains safe; the live smoke runs only when explicitly enabled with test ERPNext credentials and a prepared test document.

## Code Changes

- Added `bun run e2e:live-documents`.
- Added `tests/e2e/documents-live-upload.spec.ts`.
- Added live smoke environment variables to `.env.example`.
- Added a dedicated live smoke contract artifact.

## Architecture Alignment

- ERPNext remains the backend authority for login, permissions, upload, and version history.
- The smoke uses the real Persian UI instead of calling adapters directly.
- The final assertion reads the refreshed document detail route; it does not trust local file input as persisted state.
- The default e2e suite remains fixture-safe and non-mutating.

## Simplicity Review

The smoke is a single Playwright spec with local helpers. No new runtime app code, global test service, or fake ERPNext layer was added. The command is separate so live runs are intentional and easy to audit.

## Correctness Review

Covered behavior:

- Login form is enabled only when ERPNext and session secret are configured.
- The test follows the real login route into `/documents/[name]`.
- The detail route must show `ERPNext`, not fixture-only state.
- Upload must be enabled for the prepared document.
- The generated PDF file is submitted through the existing Persian upload form.
- The success message and reset file label are checked.
- The uploaded file name must appear in refreshed version history.

## Security Review

- The smoke is skipped unless `PKSP_LIVE_DOCUMENTS_UPLOAD=1`.
- The live upload is restricted to the Chromium project to avoid duplicate writes.
- Credentials are read only from environment variables.
- No credentials or session cookies are logged by the test.
- The contract requires a low-risk ERPNext test account and prepared test document.

## Persian UI Review

The smoke exercises the actual Persian UI labels:

- `ورود به سامانه`
- `ایمیل`
- `رمز عبور`
- `بارگذاری نسخه`
- `فایلی انتخاب نشده است`

This protects the RTL/user-facing flow while still proving ERPNext integration.

## Verification

Commands completed successfully:

- `bun run e2e:live-documents`
- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`

Results:

- Live upload smoke default safety gate: 1 skipped, 0 mutations
- Unit/component tests: 97 passed
- Browser e2e tests: 32 passed, 2 skipped

Visual production screenshots:

- `artifacts/screenshots/documents-live-upload-smoke-default-desktop-full.png`
- `artifacts/screenshots/documents-live-upload-smoke-default-mobile-full.png`

The production visual check found no console/page errors and no document-level horizontal overflow.

## Contract Artifact

- `docs/contracts/documents-live-upload-smoke.md`

## Residual Risks

- The live smoke cannot prove upload behavior until real ERPNext credentials and a prepared test document are supplied.
- If ERPNext processes uploads asynchronously, the final version-history assertion may need a polling state in a later slice.
- The smoke must not be run against production data.

## Next Phase

Continue with the next Documents workflow or live integration slice. When a test ERPNext document and credentials are available, run `PKSP_LIVE_DOCUMENTS_UPLOAD=1 bun run e2e:live-documents`.
