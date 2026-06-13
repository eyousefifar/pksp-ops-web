# Documents Field Permissions Review

Date: 2026-06-02

## Scope

This review covers the seventh Documents module hardening slice in `pksp-ops-web`: adding field-level metadata edit permissions to the document detail read model and wiring the Persian metadata form to that ERPNext contract.

## Source Alignment

- The requirements workbook requires configurable document metadata, permissioned access, and role-aware editing for the document repository.
- The frontend architecture requires domain-owned contracts, server-side ERPNext authority, Persian UI, and route screens that do not invent permission logic.
- The prior permission/audit slice identified field-level metadata capability as the next contract needed before production document editing.

## Simplicity Review

- The new contract is one explicit object: `editableMetadataFields`.
- Older ERPNext payloads that only return `canEditMetadata` still parse correctly; missing field-level data defaults all metadata fields from `canEditMetadata`.
- Fixture data remains disabled for real editing and now explicitly sets every metadata field to read-only.
- The metadata form uses small local helpers for field disabling and hidden locked-field values.
- No new permission store, client state manager, API route, or local workflow engine was added.

## Correctness Review

- The document detail schema now normalizes field edit permissions at parse time.
- The metadata form disables individual fields when ERPNext marks them as locked.
- Locked fields in a live partial-edit form still submit their current value through hidden inputs so the server action receives a complete metadata payload.
- The submit button is disabled if ERPNext grants no editable metadata fields.
- Unit tests cover fixture defaults, legacy `canEditMetadata` payloads, and explicit field-level ERPNext permissions.

## Security Review

- Field-level UI locks are display and ergonomics only; ERPNext must still enforce write permission for each metadata field.
- Hidden locked-field values prevent accidental missing-field validation errors but are not trusted as an authorization boundary.
- Browser code still does not receive Frappe credentials or call ERPNext directly.
- Existing server-side metadata validation and Frappe error normalization remain in place before/after the action boundary.

## Persian UI Review

- Locked metadata fields use Persian status text: `این فیلد برای نقش شما قفل است.`
- If no metadata field is editable, the form can show: `مجوز ویرایش برای هیچ فیلدی فعال نیست.`
- Fixture mode still shows the existing Persian disabled reason because ERPNext is not configured.
- Desktop and mobile screenshots show no overlap or spacing regression in the document detail form.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 53 tests
- `bun run build`
- `bun run e2e` - 22 browser tests

Production visual QA was done with Playwright screenshots and console checks:

- `artifacts/screenshots/documents-field-permissions-desktop-full.png`
- `artifacts/screenshots/documents-field-permissions-mobile-full.png`

Both screenshot passes had 0 browser console errors.

## Residual Risks

- Live ERPNext integration tests are still required for partial metadata edit permissions.
- The backend method `pksp_erp.api.documents.update_metadata` must reject unauthorized field updates even when the browser sends hidden locked-field values.
- The frontend does not yet display a live partial-lock fixture because fixture mode intentionally keeps real edits disabled.
- Archive state transitions still need their own permissioned action contract instead of being represented only as read-only metadata.

## Next Implementation Phase

Build the archive-state action contract:

- add ERPNext method contract for document archive state changes
- add server action with reason/retention validation
- render Persian archive controls for active, inactive, and legal-hold states
- add tests for forbidden archive changes and required reason/date validation
