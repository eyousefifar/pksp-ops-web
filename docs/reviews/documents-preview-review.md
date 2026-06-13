# Documents Preview Review

Date: 2026-06-03

## Scope

This slice adds a safe preview affordance for document versions. ERPNext can expose a version-level preview link, the Persian detail UI renders preview availability, and the Next.js preview API proxies only safe inline file content.

## Code Changes

- Added `previewHref` to `DocumentVersion`.
- Accepted ERPNext snake_case `preview_href`.
- Defaulted missing preview links to `null`.
- Added `isDocumentVersionPreviewAllowed`.
- Added `pksp_erp.api.documents.get_preview_url` contract helpers.
- Added `fetchDocumentPreviewUrl` and same-origin preview URL validation.
- Added `/api/documents/[name]/preview`.
- Added preview proxy headers with PDF/JPEG/PNG content-type allow-list.
- Added Persian preview UI state in version history.
- Added fixture preview links for browser-native PDF/image examples only.

## Architecture Alignment

- ERPNext remains the authority for permission, scan state, and preview conversion.
- The frontend does not infer previewability for live data from file extension alone.
- Preview uses a server-side proxy so direct ERPNext private file URLs are not exposed as page links.
- The route mirrors the existing download boundary: route access check, session check, same-origin URL check, no-store response, and safe error mapping.

## Simplicity Review

The change is intentionally small: a version read-model field, one Frappe adapter, one proxy route, and a compact action area in the existing version history. No embedded viewer, polling, document conversion service, or extra client store was introduced.

## Correctness Review

Expected behavior:

- Missing preview links parse as `null`.
- ERPNext `preview_href` normalizes to `previewHref`.
- Preview actions are available only for clean versions with permission and a preview URL.
- DOCX/XLSX fixture versions do not pretend to be browser-previewable.
- Fixture mode shows disabled preview state and the API stays closed.

## Security Review

- Forbidden and missing live records are hidden as not found.
- Preview URLs must be relative or on the configured ERPNext origin.
- The proxy forwards only the ERPNext session cookie to the upstream request.
- Upstream cookies, authorization headers, and attachment disposition are not forwarded to the browser.
- Preview is restricted to `application/pdf`, `image/png`, and `image/jpeg`.
- Quarantined, failed, pending, and not-scanned versions do not render preview links.

## Persian UI Review

The UI uses short version-action labels:

- `پیش‌نمایش`
- `پیش‌نمایش فعال نیست`
- `پیش‌نمایش برای این نوع فایل فعال نیست`
- `پیش‌نمایش تا تایید اسکن امنیتی فعال نیست`

The action area wraps in the desktop table and stacks in mobile cards.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/components/document-version-restore-form.test.tsx`

Focused result:

- 53 tests passed

Full verification completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Full results:

- Unit/component tests: 114 tests passed
- Browser e2e: 34 tests passed, 2 skipped
- Live upload smoke: 1 skipped by default safety gate, 0 live mutations

Production visual checks:

- `artifacts/screenshots/documents-preview-desktop-full.png`
- `artifacts/screenshots/documents-preview-mobile-full.png`

The production screenshots had no console/page errors and no document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Contract Artifact

- `docs/contracts/documents-preview.md`

## Residual Risks

- ERPNext must implement `get_preview_url`.
- ERPNext must add `preview_href` to previewable version rows.
- Office document preview requires safe backend conversion before the frontend should show it.
- Preview audit should be implemented in ERPNext before production rollout.

## Next Phase

Continue with secure sharing or library/folder management.
