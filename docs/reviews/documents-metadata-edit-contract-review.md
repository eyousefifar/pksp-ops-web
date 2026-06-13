# Documents Metadata Edit Contract Review

Date: 2026-06-02

## Scope

This review covers the third Documents module slice in `pksp-ops-web`: the Persian metadata edit panel on `/documents/[name]`, server-side metadata validation, metadata update server action, and explicit ERPNext method contract helpers.

## Source Alignment

- The requirements workbook includes metadata/indexing, configurable fields, required fields, versioning, permissioned access, and searchable retrieval for `DOC`.
- This slice focuses on metadata fields that are safe to expose before workflow/archive policy is finalized: title, category, owner, department, folder, classification, project, related record, tags, description, and impact note.
- ERPNext/Frappe remains the backend authority. The planned metadata update method is `pksp_erp.api.documents.update_metadata`.

## Simplicity Review

- The edit form is a small client component because it needs `useActionState`.
- The server action validates and forwards metadata; it does not persist anything locally.
- Method names and payload builders live in one `contracts.ts` file.
- The detail screen still owns layout only; validation and Frappe I/O remain in domain/use case/adapter code.
- Fixture mode renders the form disabled so the frontend shape is reviewable without pretending edits succeeded.

## Correctness Review

- Metadata validation trims text, normalizes blank optional fields to `null`, and parses Persian/English comma-separated tags.
- Required fields are enforced before ERPNext is called.
- Unknown categories are rejected.
- Tags are deduplicated.
- Metadata update revalidates both `/documents` and `/documents/[name]`.
- Unit tests cover valid metadata, incomplete metadata, oversized metadata, and ERPNext payload shape.

## Security Review

- Browser code never receives Frappe credentials.
- Metadata update runs through a server action and requires a sealed user session.
- Disabled fixture mode prevents accidental fake mutation.
- Field length caps prevent forwarding oversized text to ERPNext:
  - short metadata fields: 240 characters
  - long text fields: 2,000 characters
  - tags: 20 max, 50 characters each
- ERPNext must still enforce document-level write permission in production.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 41 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Production visual QA was done with Playwright screenshots:

- `artifacts/screenshots/documents-detail-metadata-edit-desktop-full.png`
- `artifacts/screenshots/documents-detail-metadata-edit-mobile-full.png`
- `artifacts/screenshots/documents-detail-not-found-mobile-full.png`

## Residual Risks

- The ERPNext method `pksp_erp.api.documents.update_metadata` is not implemented in this repo yet.
- Browser tests do not submit a successful metadata edit because fixture mode correctly disables mutation.
- Field-level permission differences are not represented yet; ERPNext must decide whether a user can edit title, classification, tags, archive metadata, or impact note independently.
- Archive state and retention policy editing remain out of scope until PKSP confirms retention/legal-hold rules.

## Next Implementation Phase

Build document backend hardening and negative flows:

- ERPNext contract fixtures for permission-denied detail/update/download responses
- browser validation states for unsafe upload extensions and oversized files through a test-only enabled fixture or mocked live mode
- audit event contract for successful proxied downloads
- metadata field-level permission display once ERPNext returns editable field capabilities
