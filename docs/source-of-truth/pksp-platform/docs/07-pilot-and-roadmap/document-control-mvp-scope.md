# Document Control MVP Scope Freeze

- **Last updated**: 2026-06-06
- **Scope freeze date**: 2026-06-06
- **First deployable MVP**: Document Control vertical slice
- **Backend**: ERPNext / Frappe
- **Frontend**: Persian RTL Next.js

## What This Freeze Means

The first deployable MVP is **Document Control**, not the full ERP or the broader MVP-1 office automation suite. This document maps every DOC requirement from the backlog to one of three states:

- **MVP included and acceptance-blocking** — must pass review, tests, and browser verification before the MVP is accepted.
- **MVP included as already-supported / partial capability** — already implemented and live-tested, but not expanded further before MVP acceptance.
- **Post-MVP / deferred** — explicitly out of scope for the first deployable MVP.

## In Scope — Acceptance-Blocking

These capabilities must be verified before the Document Control MVP is accepted.

| Requirement | ID | What must be true |
|-------------|----|-------------------|
| Central secure document repository | DOC-001 | Create, upload, list, detail, download, and preview documents stored in ERPNext/Frappe. Files are not orphaned. |
| Document indexing and metadata | DOC-002 | Required MVP metadata fields are enforced; metadata can be edited; list filters work. Type-specific dynamic metadata configuration is post-MVP unless already backed by Frappe configuration. |
| Advanced search and filters | DOC-004 | Permission-safe keyword and metadata filters in the document list. Content OCR search is out. |
| Version control and restore | DOC-005 | Each upload/edit creates a version; history shows author, date, and comment; restore creates a new version. |
| Fine-grained access control | DOC-007 | View, edit, share, action, and download capability gates are enforced; unauthorized users cannot see search results or download. Delete controls are post-MVP unless explicitly implemented and tested. |
| Secure internal sharing | DOC-008 | Share creates a permissioned internal access record/link; revoke works; access is auditable. Notification delivery is post-MVP unless explicitly implemented and tested. |
| Document library management | DOC-013 | List, detail, folder metadata, tags, sortable columns, and download links work. Full folder CRUD and custom views are post-MVP. |
| Common file format support | DOC-014 | Configurable allowed extensions; unsafe executables are restricted; preview and download work for supported formats. |

## In Scope — Already Supported / Partial

These are live and tested but will not be expanded before MVP acceptance.

| Requirement | ID | What is live now |
|-------------|----|------------------|
| Archive state and retention disposal | DOC-006 | Archive/unarchive, legal hold, retention date, final status, and retention/disposal request are wired. Full configurable retention/delete workflow is post-MVP. |
| Document comments and collaboration | DOC-009 | Comments with author/time, resolve state; permissioned users can view. |
| Batch scanned file intake | DOC-010 | Batch upload exists and is live-tested. If unstable, it must be hidden and not block MVP acceptance. |
| Structured exports | DOC-015 | Metadata list and file package export are implemented and live-tested. Export audit and deeper reporting are post-MVP. |
| Bulk tags | — | Bulk tag update is implemented and live-tested. |
| Bulk archive | — | Bulk archive state update is implemented and live-tested. |

## Out of Scope — Post-MVP / Deferred

These are explicitly deferred until after the first Document Control MVP is deployable.

| Requirement | ID | Why it is deferred |
|-------------|----|--------------------|
| Archive classification schemes | DOC-003 | Admin-defined classification scheme management is not exposed beyond classification-as-metadata/filter. |
| OCR-ready scanning | DOC-011 | No real `request_ocr` backend method; OCR panel is disabled/future. |
| Digital stamp | DOC-012 | No digital stamp backend method; stamp panel is disabled/future. |
| Custom document/request forms | DOC-016 | Form builder and form-template management are disabled/future. |
| Simultaneous editing | DOC-017 | Co-editing panel is disabled/future; versioned edit/upload is the current path. |
| Correspondence | — | Fixture-backed placeholder; not wired to ERPNext backend for MVP. |
| Tasks | — | Placeholder/future module. |
| Meetings | — | Placeholder/future module. |
| Reports | — | Placeholder/future module. |
| Full global search | — | Defer until search architecture covers multiple modules. |
| BPMS, procurement, finance, HR, QHSE | — | Defer to later ERP phases. |
| Folder CRUD | — | Not exposed beyond folder metadata on documents. |
| Classification scheme management | — | Not exposed beyond metadata filter. |
| Custom view management | — | Disabled/future panel. |

## Verification Gates

1. Backend checks pass for `pksp_erp`.
2. Frontend typecheck and lint pass.
3. Focused unit/component tests pass.
4. Full frontend test/build runs when shared behavior or deployability is affected.
5. Relevant Playwright E2E runs against live ERPNext pass.
6. User-facing UI is browser-verified in Persian RTL.
7. This scope-freeze document and linked status pages are up to date.

## What "Live" Means

- **Backend-supported / live-tested**: The ERPNext backend exposes a whitelisted API method; the Next.js BFF calls it; a Playwright E2E test exercises it against a live ERPNext instance.
- **UI scaffold / future**: A frontend panel or route exists but depends on a disabled capability flag, a missing backend method, or fixture data only. It is not acceptance-blocking.

## Related Documents

- [ERPNext MVP Status](status.md) — current implementation state and next actions.
- [Document Control MVP Packaging Boundary](document-control-mvp-packaging-boundary.md) — canonical artifact inventory for the staging package.
- [ERPNext MVP Phased Plan](erpnext-mvp-phased-plan.md) — broader multi-phase plan; the first deployable MVP is narrower.
- [ERPNext And Next.js System Design Base](../01-architecture/erpnext-nextjs-system-design-base.md) — system invariants and boundaries.
