# Documents Search and Export Review

Date: 2026-06-02

## Scope

This review covers the ninth Documents module implementation slice in `pksp-ops-web`: retention-date search filters, a permission-aware CSV export control, and a server-side ERPNext export proxy route.

## Source Alignment

- The requirements workbook calls for searchable document retrieval, archive/retention metadata, secure exports, and permissioned document repository behavior.
- The frontend architecture keeps Next.js as a Persian BFF and ERPNext/Frappe as the backend authority for export generation and permissions.
- The prior archive-control slice added retention state/actions; this slice makes retention data searchable from the document library.

## Simplicity Review

- The list filter model gained two optional fields: `retentionFrom` and `retentionTo`.
- Fixture filtering stays deterministic and local for development only.
- Export is one BFF route and one Frappe adapter; no local CSV generation or fake fixture export was added.
- The list screen still uses existing shared `Input`, `Select`, `Button`, `Badge`, `DateDisplay`, and `Table` components.
- No new table library, date-picker package, state manager, or export worker was added.

## Correctness Review

- Persian and Arabic digits in retention filters normalize to ISO-like `YYYY-MM-DD`.
- Invalid retention filter dates are ignored during list-filter normalization.
- Fixture retention filtering compares against the document `retentionAt` date portion.
- The ERPNext export method contract is explicit: `pksp_erp.api.documents.export_documents`.
- The export payload includes normalized filters and `format: "csv"`.
- The `/api/documents/export` route returns `404 {"error":"not_found"}` while ERPNext is disabled.
- The export route proxies only a relative or same-origin ERPNext export URL and streams the file through Next.js.

## Security Review

- Browser users never receive ERPNext credentials or direct cross-origin export URLs.
- The export route checks module access before asking ERPNext for an export.
- The proxy sends only the sealed user `sid` cookie to ERPNext.
- Unsafe upstream headers are stripped by the existing file proxy header helper.
- ERPNext must still enforce row-level document visibility and export permission before returning an export URL.

## Persian UI Review

- The list now exposes Persian retention filters:
  - `نگهداری از`
  - `نگهداری تا`
- The helper text uses Persian digits: `قالب تاریخ: ۲۰۳۱-۰۶-۰۲`.
- The export control is visible but disabled in fixture mode with Persian explanatory text.
- The date filters use text inputs instead of browser-native date inputs, avoiding English placeholders.
- Desktop and mobile screenshots show no overlap or broken RTL layout.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 61 tests
- `bun run build`
- `bun run e2e` - 26 browser tests

Focused coverage added:

- retention filter normalization with Persian digits
- fixture filtering by retention date range
- ERPNext export payload shape
- export URL origin safety
- disabled-mode export API response
- browser coverage for retention filters and disabled CSV export controls

Production smoke and visual QA:

- `/api/documents/DOC-0008/download?version=v1.2` returned `404 {"error":"not_found"}` while ERPNext is disabled.
- `/api/documents/export?retentionFrom=2031-06-02` returned `404 {"error":"not_found"}` while ERPNext is disabled.
- `artifacts/screenshots/documents-search-export-desktop-full.png`
- `artifacts/screenshots/documents-search-export-mobile-full.png`
- Both screenshot passes had 0 browser console errors.
- The screenshot helper confirmed no native English date placeholder is visible.

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.export_documents` is not implemented in this repo yet.
- Live ERPNext integration tests are still required for successful CSV export, forbidden export, and row-level permission filtering.
- The frontend currently supports CSV export only; future formats should be backend-driven and permission-checked.
- Date filters are plain text for Persian/RTL cleanliness; a Jalali picker can be added once the backend date contract and pilot UX are final.

## Next Implementation Phase

Build the document bulk-selection/action slice:

- add selectable document rows/cards
- add permission-aware bulk archive/export affordances
- keep fixture bulk actions disabled
- add browser tests for selected-state layout and disabled bulk-action safety
