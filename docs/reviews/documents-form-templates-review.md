# Documents Form Templates Review

Date: 2026-06-05

- **Slice**: DOC-016 custom document/request form templates
- **Backlog source**: `PKSP01_Requirements_Backlog.xlsx`, row `DOC-016`
- **Contract**: `docs/contracts/documents-form-templates.md`

## Scope

This slice adds the ERPNext-backed command base for document/request form templates. It keeps the existing Persian inspection surface and adds create, update, and retire flows for admins when ERPNext returns `can_manage_form_templates`.

It does not add a drag/drop builder, multi-section editing, dynamic runtime form submission, workflow launch, or client-side expression execution. Those remain separate slices because ERPNext must own final validation, permission checks, versioning, and audit.

## Implementation

- Added typed validation for form-template create, update, and retire requests.
- Added explicit Frappe method contracts:
  - `pksp_erp.api.documents.create_form_template`
  - `pksp_erp.api.documents.update_form_template`
  - `pksp_erp.api.documents.retire_form_template`
- Added server-only Frappe adapters and server actions.
- Wired the Persian `طراح فرم مستند` surface to `useActionState` forms.
- Kept fixture and missing-permission mode disabled while still rendering the template read model.
- Documented the structured template payload with one section and one field per command form.

## Simplicity Review

- The command UI supports one section and one field instead of introducing a complex builder state machine.
- Existing Documents patterns are reused: model validation, central contract builders, server-only adapters, server actions, and `useActionState`.
- No new dependency, JSON editor, drag/drop library, local persistence layer, or browser-to-ERPNext call was added.

## Correctness Review

- Validation trims text and rejects empty template labels, section labels, field labels, invalid category/status/type values, unsafe template IDs, oversized text, too many options, and select fields without options.
- Update and retire require a reason.
- Payloads convert camelCase frontend fields to the snake_case ERPNext boundary.
- Successful mutations revalidate `/documents`.
- Fixture mode remains disabled through the existing `source === "erpnext" && canManageFormTemplates` gate.

## Security Review

- Browser code submits only to Next.js server actions.
- Server actions validate input before ERPNext config/session reads.
- Missing ERPNext config and missing sessions return safe Persian messages.
- Frappe errors are mapped through `toSafeFrappeError`.
- ERPNext must still enforce final permissions, version policy, expression validation, and audit persistence.

## Verification

Focused checks passed:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/manage-document-form-template-action.test.ts
bun run typecheck
bun run lint
```

- Focused tests: 2 files passed, 96 tests passed

Full checks passed:

```text
bun run test
bun run build
bun run e2e
bun run e2e:live-documents
```

- Full unit: 39 files passed, 207 tests passed
- E2E: 44 passed, 2 skipped
- Live documents smoke: 1 skipped by safety gate

Production browser QA on `http://localhost:3102/documents`:

- `artifacts/screenshots/documents-form-template-commands-desktop-full.png`
- `artifacts/screenshots/documents-form-template-commands-mobile-full.png`
- `artifacts/screenshots/documents-form-template-commands-desktop-panel.png`
- `artifacts/screenshots/documents-form-template-commands-mobile-panel.png`

Browser checks covered the Persian form-template panel, disabled fixture-mode create/update/retire buttons, visibility-rule display, usage-label copy, no console errors, no horizontal overflow, and desktop/mobile layout.

## Residual Risks

- ERPNext must implement and audit the three form-template methods.
- The one-section/one-field UI is intentionally a command base, not the final full builder.
- Live mutation coverage requires a configured ERPNext test instance with a low-risk admin/test account.
