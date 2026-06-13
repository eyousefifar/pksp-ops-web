# Documents Live Upload Smoke Contract

Date: 2026-06-03

## Purpose

The Documents module needs an opt-in browser smoke that can prove the upload path against a real ERPNext environment without making fixture-mode tests unsafe.

This smoke is intentionally mutating. It uploads a version file to a prepared ERPNext test document and checks that the refreshed detail route shows the uploaded file in version history.

## Command

```bash
bun run e2e:live-documents
```

The command runs only the live upload spec on Chromium.

## Required Environment

The smoke stays skipped unless this flag is set:

```bash
PKSP_LIVE_DOCUMENTS_UPLOAD=1
```

Required values:

- `FRAPPE_BASE_URL`
- `AUTH_SESSION_SECRET`
- `PKSP_E2E_USER`
- `PKSP_E2E_PASSWORD`
- `PKSP_E2E_DOCUMENT_NAME`

Optional values:

- `PKSP_E2E_UPLOAD_FILE_NAME`
- `PKSP_E2E_UPLOAD_COMMENT`
- `PKSP_E2E_UPLOAD_RUN_ID`
- `PKSP_E2E_UPLOAD_REFRESH_TIMEOUT_MS`

## ERPNext Test Data Requirements

`PKSP_E2E_DOCUMENT_NAME` must identify a document that:

- exists in ERPNext
- is readable by `PKSP_E2E_USER`
- has `can_upload_version=true` in the frontend detail response
- can safely receive a test PDF version

The user account must be a low-risk test account with only the roles needed for this smoke.

## Browser Flow

1. Open `/login?next=/documents/[name]`.
2. Log in with the ERPNext test account.
3. Confirm the detail route is RTL and shows the live document name.
4. Confirm the source is `ERPNext`.
5. Confirm the upload action is enabled.
6. Attach a generated PDF file.
7. Submit the Persian upload form.
8. Confirm the Persian success message appears.
9. Confirm the upload form resets to `فایلی انتخاب نشده است`.
10. Confirm the refreshed version history shows the uploaded file name.

## Safety Rules

- Normal `bun run e2e` may include this spec, but it must skip unless explicitly enabled.
- The smoke runs only on Chromium to avoid duplicate live uploads across projects.
- The test must never run against production data.
- The test must never invent version history locally; the final assertion must read the refreshed detail route.

## Failure Meaning

Failures can indicate:

- ERPNext login/session integration is broken.
- The test account lacks document permissions.
- `upload_version` failed or returned an unsafe error.
- The detail route did not refresh after upload.
- ERPNext processes uploaded files asynchronously and needs a polling/follow-up state.
