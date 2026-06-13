# Documents Version Scan Status Review

Date: 2026-06-03

## Scope

This slice adds file scan/quarantine status to document version history. ERPNext can return a version-level scan status, the frontend renders it in Persian, and download links are offered only for clean versions.

## Code Changes

- Added `documentFileScanStatusSchema` with `not_scanned`, `pending`, `clean`, `quarantined`, and `failed`.
- Added `scanStatus` to `DocumentVersion`, accepting ERPNext snake_case `scan_status`.
- Defaulted missing scan status to `not_scanned`.
- Added `isDocumentVersionDownloadAllowed` to gate downloads on permission, URL, and clean scan status.
- Added scan-status badges in desktop and mobile version history.
- Added Persian scan-status copy.
- Added fixture scan statuses, including a quarantined historical version on the legal-hold document.

## Architecture Alignment

- ERPNext remains the authority for antivirus scanning and quarantine.
- The frontend does not infer file safety from extension, filename, or upload state.
- Download still flows through the existing safe proxy route; this slice only decides whether to show the link.
- Missing backend scan data is treated conservatively.

## Simplicity Review

The change is a read-model/UI addition. No new workflow engine, polling, quarantine action, API route, or client state store was added. The version row/card now shows one small badge and reuses existing badge tones.

## Correctness Review

Covered behavior:

- Existing fixture versions parse with explicit scan status.
- Missing scan status defaults to `not_scanned`.
- ERPNext `scan_status` normalizes to `scanStatus`.
- Download is allowed only for clean versions with document permission and a download URL.
- Browser e2e checks that scan status is visible in version history.

## Security Review

- The conservative default prevents accidental download exposure when ERPNext omits scan state.
- Quarantined, failed, pending, and not-scanned versions do not render download links.
- The frontend still does not authorize downloads; ERPNext and the download proxy remain enforcement layers.
- The contract requires ERPNext to avoid returning file URLs for quarantined or failed versions.

## Persian UI Review

The UI uses short labels that fit in table rows and mobile cards:

- `اسکن نشده`
- `در انتظار اسکن`
- `تایید شده`
- `قرنطینه`
- `اسکن ناموفق`

The status appears in the version-history area where users inspect file versions.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/components/document-version-restore-form.test.tsx`

Focused result:

- 48 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 109 tests passed
- Browser e2e: 32 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-version-scan-status-desktop-full.png`
- `artifacts/screenshots/documents-version-scan-status-mobile-full.png`

The production screenshots had no console/page errors and no document-level horizontal overflow. One desktop overflow issue was found during visual verification and fixed by constraining the detail layout columns and version-history table container.

## Contract Artifact

- `docs/contracts/documents-version-scan-status.md`

## Residual Risks

- Live ERPNext must add `scan_status` to version rows.
- Backend quarantine workflows and scanner integration are outside this frontend slice.
- A future slice may add a release-from-quarantine workflow if the ERPNext process requires one.

## Next Phase

Continue with live scan-status smoke coverage or the next Documents workflow slice.
