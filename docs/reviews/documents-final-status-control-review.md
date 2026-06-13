# Documents Final Status Control Review

Date: 2026-06-02

## Scope

This review covers the fourteenth Documents module implementation slice in `pksp-ops-web`: a permission-aware final-status workflow control on the document detail page, backed by a server action and an explicit ERPNext method contract.

## Source Alignment

- The requirements workbook calls for controlled document lifecycle and repository status handling.
- The frontend architecture keeps ERPNext/Frappe as the workflow authority and the Next.js app as a typed Persian UI layer.
- The previous capability-contract slice made permission defaults conservative; this slice keeps final-status workflow permission explicit and closed by default.

## Simplicity Review

- The final-status path mirrors the existing archive-control path: domain validator, Frappe payload builder, tiny adapter, server action, and client form.
- No client-side workflow engine was introduced.
- The detail page receives one additional sidebar panel instead of a broader layout rewrite.
- Persian labels are unique enough for accessibility and browser testing.

## Correctness Review

- Final statuses are restricted to `draft`, `in_review`, `final`, and `obsolete`.
- A reason is required before ERPNext is called.
- Overlong reasons are rejected with a Persian message.
- The Frappe method payload is explicit: `{ name, final_status, reason }`.
- Detail permissions parse camelCase, snake_case, and numeric Frappe booleans.
- Missing `canChangeFinalStatus` defaults to `false`, independent of metadata or archive permissions.
- Successful server actions revalidate `/documents` and `/documents/[name]`.

## Security Review

- Fixture mode and missing ERPNext config keep the form disabled.
- The server action validates input before reading auth/session state.
- ERPNext session id is passed only through the server-side adapter.
- ERPNext permission errors are converted to safe Persian messages.
- The frontend permission flag is only a UI affordance; ERPNext must still enforce workflow transition authorization.

## Persian UI Review

- The new panel title is `کنترل وضعیت نهایی`.
- Disabled helper copy explains that ERPNext connection and workflow permission are required.
- The form is visible in fixture mode but cannot submit.
- Desktop and mobile screenshots show no horizontal overflow or console errors.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 78 tests
- `bun run build`
- `bun run e2e` - 28 browser tests

Focused checks added:

- final-status validator accepts normalized valid input
- invalid final status and missing reason are rejected
- detail parser accepts snake_case/numeric ERPNext workflow permissions
- Frappe method map and payload contract include `update_final_status`
- server action blocks invalid input and disabled ERPNext before adapter calls
- server action returns safe ERPNext permission errors
- server action revalidates document list/detail on success
- e2e checks the Persian final-status panel and disabled fixture controls

Visual artifacts:

- `artifacts/screenshots/documents-final-status-control-desktop-full.png`
- `artifacts/screenshots/documents-final-status-control-mobile-full.png`

## Residual Risks

- No live ERPNext instance is configured in this workspace, so the workflow transition is verified through typed contracts, mocked server-action tests, and browser fixture tests.
- Backend implementation still needs Frappe-side workflow permission tests and transition audit logging.

## Next Implementation Phase

Connect document workflow activity/audit history to ERPNext:

- define the backend response contract for workflow transition audit rows
- show workflow actor, transition, reason, and timestamp in the document activity timeline
- keep permission and sensitive-error handling in the server adapter boundary
