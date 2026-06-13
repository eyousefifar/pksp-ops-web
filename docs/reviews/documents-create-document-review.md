# Documents Create Document Review

Date: 2026-06-03

## Scope

This review covers the sixteenth Documents module implementation slice in `pksp-ops-web`: document creation/intake metadata validation, the ERPNext `create_document` contract, a server action, and the Persian `/documents/new` intake page.

## Source Alignment

- The requirements workbook calls for a controlled document repository with metadata, ownership, classification, lifecycle, and audit-ready workflows.
- The frontend architecture keeps ERPNext/Frappe as the backend authority and Next.js as the typed Persian UI.
- The previous workflow-history slice exposed audit rows; this slice creates the initial metadata record that can later receive files, versions, and workflow transitions.

## Simplicity Review

- Creation reuses the same metadata constraints as metadata editing.
- File upload is intentionally not part of the create action; it remains a separate version operation.
- The create page is a single focused form under `/documents/new`.
- The form has no extra client state beyond the server-action result.
- The list page adds one clear entry point using the existing button and icon pattern.

## Correctness Review

- Required create fields are validated before ERPNext is called.
- Short fields are capped at 240 characters.
- `description` and `impactNote` are capped at 2000 characters.
- Tags are normalized, deduplicated, capped at 20, and limited to 50 characters each.
- New documents are explicitly created as `draft` and `active`.
- ERPNext create responses are normalized from `{ name }`, `{ document_name }`, or a string response.
- Successful creates revalidate `/documents` and the created document detail path.

## Security Review

- Invalid metadata is rejected before config, auth, or adapter calls.
- The form is disabled in fixture mode and when ERPNext is not configured.
- The server action requires an ERPNext session id before creation.
- ERPNext permission errors are converted to safe Persian messages.
- The frontend create affordance is not treated as authorization; ERPNext must enforce create permission.

## Persian UI Review

- The intake page title is `ایجاد مستند`.
- Helper copy explains that file upload and versions happen after creation.
- The disabled fixture state is visible and explicit.
- Desktop and mobile screenshots show no horizontal overflow or console errors.

## Verification

Passed:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/create-document-action.test.ts` - 43 focused tests
- `bun run lint`
- `bun run typecheck`
- `bun run test` - 87 tests
- `bun run build`
- `bun run e2e` - 30 browser tests

Focused coverage added:

- create-document validation accepts normalized metadata
- missing title and invalid category are rejected
- ERPNext create responses normalize to a document name
- Frappe method map and create payload contract include `create_document`
- server action blocks invalid input and disabled ERPNext before adapter calls
- server action returns safe ERPNext permission errors
- server action returns the created document link and revalidates pages
- e2e checks the list entry point and disabled Persian intake form

Contract artifact:

- `docs/contracts/documents-create-document.md`

Visual artifacts:

- `artifacts/screenshots/documents-create-desktop-full.png`
- `artifacts/screenshots/documents-create-mobile-full.png`

## Residual Risks

- No live ERPNext instance is configured in this workspace, so actual creation is verified through typed contracts, mocked action tests, and fixture-mode browser rendering.
- Backend implementation still needs Frappe tests for create permission, name generation, initial lifecycle state, and audit row creation.

## Next Implementation Phase

Build the document create-success/detail handoff slice:

- add backend contract expectations for created-document audit/activity rows
- make the detail page show a clear initial draft state after creation
- add live-mode smoke coverage once ERPNext test credentials are available
