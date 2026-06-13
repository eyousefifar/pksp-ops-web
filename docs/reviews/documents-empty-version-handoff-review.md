# Documents Empty Version Handoff Review

Date: 2026-06-03

## Scope

This review covers the seventeenth Documents module implementation slice in `pksp-ops-web`: handling newly created document detail records that have metadata but no uploaded file versions yet.

## Source Alignment

- The requirements workbook calls for document repository intake, metadata, file versioning, and controlled lifecycle.
- The previous create-document slice creates the metadata record only; this slice makes the resulting detail page safe and understandable before the first file upload.
- The frontend architecture keeps file upload/versioning as a separate ERPNext operation from metadata creation.

## Simplicity Review

- The version panel now branches on `document.versions.length`.
- Existing table/card rendering is unchanged for documents with versions.
- The empty-version state is a small Persian message inside the existing detail layout.
- The fixture adds a detail-only `DOC-0042` draft document so list behavior does not change.

## Correctness Review

- `DOC-0042` parses as a valid draft detail with `versions: []`.
- The draft detail is available through `buildDocumentDetailFixture` but intentionally absent from the list fixture.
- The page shows `ثبت نشده` and `بدون فایل` summary values where no file metadata exists.
- Workflow history records the initial draft state.
- Activity history records metadata creation.
- The upload panel remains visible as the next operational action.

## Security Review

- No download link is rendered when no version exists.
- `canDownload` remains false for the draft fixture.
- The frontend does not infer a file or version from metadata alone.
- ERPNext must still enforce upload permission before accepting the first version.

## Persian UI Review

- The empty version title is `هنوز نسخه‌ای برای این مستند ثبت نشده است.`
- The helper text points the user to `افزودن نسخه جدید`.
- Desktop and mobile screenshots show no horizontal overflow or console errors.

## Verification

Passed:

- `bun run test -- src/domains/documents/model.test.ts` - 40 focused model tests
- `bun run lint`
- `bun run typecheck`
- `bun run test` - 88 tests
- `bun run build`
- `bun run e2e` - 32 browser tests

Focused coverage added:

- draft detail with no versions parses successfully
- draft detail stays out of the list fixture
- e2e checks the Persian empty-version handoff, initial workflow row, activity row, and upload panel

Contract artifact:

- `docs/contracts/documents-detail-empty-versions.md`

Visual artifacts:

- `artifacts/screenshots/documents-empty-version-handoff-desktop-full.png`
- `artifacts/screenshots/documents-empty-version-handoff-mobile-full.png`

## Residual Risks

- No live ERPNext instance is configured in this workspace, so the empty-version detail state is verified through fixtures, contract documentation, and browser rendering.
- Backend implementation still needs Frappe tests that `get_document_detail` returns `versions: []`, no download capability, and an initial workflow/activity audit row after creation.

## Next Implementation Phase

Build the first-version upload handoff:

- define ERPNext expectations for first upload after metadata creation
- make version upload success revalidate the draft detail into a current-version state
- add browser coverage for the post-upload detail state once live ERPNext test credentials are available
