# Documents List Review

Date: 2026-06-02

## Scope

This review covers the first Documents module slice in `pksp-ops-web`: the Persian metadata/library list route at `/documents`.

## Source Alignment

- The requirements workbook marks `DOC` as MVP-1 and defines the module as document management and digital archive.
- The first slice targets `DOC-001`, `DOC-002`, `DOC-004`, `DOC-005`, `DOC-007`, `DOC-013`, and `DOC-014`: central repository, metadata/indexing, search filters, version visibility, access-aware library surface, and safe file-type display.
- The digital archive workflow asks for upload/capture, metadata indexing, classification, retention/archive state, and search/retrieve. This slice implements the list/search/retrieve entry point, not file transfer yet.
- ERPNext/Frappe remains the backend authority. The planned frontend boundary calls `pksp_erp.api.documents.list_documents`.
- The saved UI reference was refreshed for enterprise dashboard direction: quiet layout, compact tables, 4px sizing, reusable filters, and Persian RTL first.

## Simplicity Review

- The route file only maps URL search params into `DocumentsListScreen`.
- The domain has one model, one fixture builder, one Frappe adapter, one use case, one copy file, and one screen.
- No client-side state manager or table framework was added.
- Filters use GET query params and existing `Input`, `Select`, `Button`, `Badge`, `Table`, and `StateBlock` primitives.
- Desktop uses the shared table primitive; mobile uses simple repeated cards.

## Correctness Review

- URL filters are normalized before use. Empty strings are dropped and unknown category/archive states are ignored.
- Frappe responses are parsed with Zod before rendering.
- Fixture filtering covers query, category, archive state, and owner.
- The list shows document identity, title, category, owner, version, final status, archive state, file type/size, and last update.
- Mobile cards show status, archive state, category, deduplicated tags, owner, version, and update date.
- Empty filtered results render a Persian empty state.

## Security Review

- Browser code never calls ERPNext directly.
- Frappe credentials and sealed session material remain server-only.
- Raw Frappe errors are not exposed to the browser. Failed live reads fall back to fixture data for frontend continuity.
- The route guard controls display/navigation only; ERPNext must enforce document-level permissions for live data.
- Upload/download must be implemented through server-side use cases with file type/size validation, permission checks, and audit logging before production use.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 33 tests
- `bun run build`
- `bun run e2e` - 16 browser tests

Production visual QA was done with Playwright screenshots:

- `artifacts/screenshots/documents-list-desktop-full.png`
- `artifacts/screenshots/documents-list-mobile-full.png`
- `artifacts/screenshots/documents-list-empty-mobile-full.png`

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.list_documents` is not implemented in this repo yet.
- The route links to future detail pages, but `/documents/[name]` is not implemented yet.
- Upload, download, preview, metadata editing, permission exceptions, version restore, quarantine, and audit events are future slices.
- Production policy should decide whether live read failures should show a safe error instead of fixture fallback.

## Next Implementation Phase

Build the document detail/upload core:

- detail model and Frappe adapter
- Persian detail route `/documents/[name]`
- metadata and version history panels
- upload form with file type/size validation
- permission-checked download/proxy route decision
- unit tests for validation and parsing
- browser tests for detail, empty, forbidden, and upload validation states
