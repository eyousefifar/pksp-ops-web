# Documents Bulk Selection Review

Date: 2026-06-02

## Scope

This review covers the tenth Documents module implementation slice in `pksp-ops-web`: selectable document rows/cards, disabled fixture-mode bulk actions, selected-document export payload support, and RTL layout hardening for dense document grids.

## Source Alignment

- The requirements workbook calls for document repository operations, controlled exports, archive state management, and permissioned access.
- The frontend architecture keeps Next.js as the Persian BFF and ERPNext/Frappe as the backend authority for permissions and mutations.
- This slice prepares the operator workflow for bulk export/archive without pretending fixture data can perform real backend actions.

## Simplicity Review

- Selection state is local to the documents list component and uses one `Set<string>` with direct handlers.
- The list screen delegates row/card rendering to `DocumentsSelectableList`; the server screen still owns data loading, filters, and access checks.
- No state manager, table library, optimistic mutation helper, or client-side permission cache was added.
- Bulk export reuses the existing `/api/documents/export` route and Frappe adapter.
- Shared `Table` now allows dense tables to stay inside their own horizontal scroll region.

## Correctness Review

- Desktop rows and mobile cards both expose a visible checkbox per document.
- Selected count uses Persian numerals.
- Fixture mode keeps selected export and archive actions disabled.
- ERPNext mode can pass selected document names to export while preserving current filters.
- Selected export names are normalized, deduplicated, restricted to safe characters, and capped at 100 before ERPNext receives them.
- The Documents page frame and filter grid now use shrink-safe CSS so RTL desktop layouts do not create body-level horizontal overflow.

## Security Review

- Fixture bulk actions cannot call a fake export/archive endpoint.
- User-controlled `names` query values are sanitized before building the ERPNext export payload.
- The export route still checks module access and ERPNext runtime state before calling Frappe.
- Bulk archive remains disabled because the ERPNext backend contract for multi-document archive mutation is not implemented yet.
- ERPNext must still enforce row-level visibility and export/archive permission for every selected document.

## Persian UI Review

- Bulk controls are fully Persian:
  - `اقدام‌های گروهی`
  - `هنوز مستندی انتخاب نشده است.`
  - `۱ مورد انتخاب شده`
  - `خروجی انتخاب‌شده`
  - `بایگانی گروهی`
- The selected row/card state is visible without adding non-Persian helper text.
- Dense desktop tables stay scroll-contained; mobile uses cards and does not expose a hidden wide table.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 63 tests
- `bun run build`
- `bun run e2e` - 28 browser tests

Focused coverage added:

- selected document name normalization and 100-name cap
- selected export payload shape
- browser coverage for fixture-mode bulk selection
- browser coverage that selected export/archive remain disabled while ERPNext is unavailable
- export API safety with a mixed safe/unsafe `names` query

Production smoke and visual QA:

- `http://127.0.0.1:3102/documents` rendered the bulk toolbar in production mode.
- Selecting `DOC-0008` showed `۱ مورد انتخاب شده`.
- Selected export and bulk archive were disabled in fixture mode.
- Desktop screenshot: `artifacts/screenshots/documents-bulk-selection-desktop-full.png`
- Mobile screenshot: `artifacts/screenshots/documents-bulk-selection-mobile-full.png`
- Desktop overflow check: `width=1440`, `scrollWidth=1440`.
- Mobile overflow check: `width=390`, `scrollWidth=390`.
- Both screenshot passes had 0 browser console errors.

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.export_documents` is not implemented in this repo yet.
- Bulk archive has no backend contract yet, so the UI intentionally keeps that action disabled.
- Live ERPNext integration tests are still required for successful selected export, forbidden selected export, and row-level permission filtering.

## Next Implementation Phase

Build the backend-ready document bulk archive contract:

- define the Frappe method payload for multi-document archive state changes
- keep field validation in the Next.js boundary
- add disabled/forbidden/success integration tests once ERPNext exposes the method
