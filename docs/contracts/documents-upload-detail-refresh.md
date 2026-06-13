# Documents Upload Detail Refresh Contract

Date: 2026-06-03

## Purpose

After a document version upload succeeds, the detail route must request fresh server data so ERPNext's current version and version history can replace the stale pre-upload view.

This matters most for metadata-only draft documents. A draft with `versions: []` should move from the first-version handoff state into the normal version-history state after ERPNext accepts the first file.

## Frontend Flow

1. The upload form submits through `uploadDocumentVersionAction`.
2. The server action validates input, sends the file to ERPNext, and calls:
   - `revalidatePath("/documents")`
   - `revalidatePath("/documents/[name]")`
3. When the client receives a successful action state, the upload form:
   - resets the file/comment controls
   - restores the selected-file label to `فایلی انتخاب نشده است`
   - calls `router.refresh()` for the current route
4. The refreshed route reads document detail through `getDocumentDetail(name)`.

## UI Rules

- Keep the Persian success message visible while the refresh is requested.
- If ERPNext returned uploaded version metadata, keep showing the uploaded version line until the refreshed detail replaces the view.
- Do not refresh on validation errors, ERPNext errors, disabled-backend errors, or login-required errors.
- Do not fake a version-history row in the client. ERPNext remains the source of truth for version history.

## Security Rules

- The client refresh must not bypass the server action.
- The client must not build or trust version history from local file input.
- The uploaded file remains sent only through the server action and Frappe adapter.

## Test Expectations

- A successful upload action revalidates the documents list and the affected detail route.
- The upload form calls `router.refresh()` only after a successful action state.
- The upload form keeps localized success/version feedback visible after requesting refresh.
- The disabled fixture-mode upload UI remains disabled in browser e2e tests.
