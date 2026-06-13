# Documents First Version Upload Handoff Review

Date: 2026-06-03

## Scope

This review covers the eighteenth Documents module implementation slice in `pksp-ops-web`: first-version upload handoff after metadata-only document creation.

## Source Alignment

- The requirements workbook calls for document intake, versioning, and controlled file repository behavior.
- The previous empty-version handoff slice made metadata-only documents render safely; this slice makes the upload operation aware that the next file is the first version.
- The frontend architecture keeps upload/version creation as a server-side ERPNext operation.

## Simplicity Review

- The existing upload form is reused with one `isFirstVersion` prop.
- Normal version upload behavior remains unchanged.
- The server action now calls a small Frappe adapter instead of embedding Frappe client details.
- First-version copy is limited to the draft/no-version state.

## Correctness Review

- Upload validation now preserves `isFirstVersion`.
- The Frappe upload request sends `is_first_version=1` for metadata-only documents and `0` otherwise.
- First-version uploads return a specific Persian success message.
- Successful uploads revalidate both `/documents` and `/documents/[name]`.
- The draft detail e2e test verifies first-version policy text and disabled submit text in fixture mode.

## Security Review

- Upload validation still rejects missing files, unsafe extensions, and files over 25 MB before ERPNext calls.
- Disabled ERPNext and missing sessions still block before adapter calls.
- ERPNext permission errors are converted to safe Persian messages.
- ERPNext remains responsible for enforcing whether a document may accept a first version.

## Persian UI Review

- First-version helper text is `برای تکمیل مستند، نسخه اول فایل را بارگذاری کنید. پس از ثبت، تاریخچه نسخه‌ها به‌روزرسانی می‌شود.`
- The disabled fixture-mode button reads `بارگذاری نسخه اول`.
- Desktop and mobile screenshots show no horizontal overflow or console errors.

## Verification

Passed:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/upload-document-version-action.test.ts` - 44 focused tests
- `bun run lint`
- `bun run typecheck`
- `bun run test` - 92 tests
- `bun run build`
- `bun run e2e` - 32 browser tests

Focused coverage added:

- upload validation normalizes the first-version marker
- missing file blocks before ERPNext config/session lookup
- disabled ERPNext blocks before session lookup
- ERPNext permission errors return safe Persian messages
- first-version uploads call the adapter with `isFirstVersion: true`
- successful first-version uploads revalidate list and detail
- e2e checks first-version policy and disabled submit text

Contract artifact:

- `docs/contracts/documents-upload-first-version.md`

Visual artifacts:

- `artifacts/screenshots/documents-first-version-upload-handoff-desktop-full.png`
- `artifacts/screenshots/documents-first-version-upload-handoff-mobile-full.png`

## Residual Risks

- No live ERPNext instance is configured in this workspace, so multipart upload behavior is verified through server-action tests and contract documentation, not a real backend upload.
- Backend implementation still needs Frappe tests for `is_first_version`, permission enforcement, and current-version promotion.

## Next Implementation Phase

Build the post-upload version state:

- define response parsing for uploaded version metadata
- update action state to expose the created version when ERPNext returns it
- add live-mode browser coverage once ERPNext test credentials are available
