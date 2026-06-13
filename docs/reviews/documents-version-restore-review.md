# Documents Version Restore Review

Date: 2026-06-03

## Scope

This slice adds a previous-version restore control to the Documents detail screen. Users can select a non-current version, provide a reason, and submit a restore request through a server action to ERPNext. Fixture mode shows the control but keeps it disabled.

## Code Changes

- Added `canRestoreVersion` to the document detail read model with conservative default `false`.
- Added restore validation for document name, version id, optional version label, and required reason.
- Added the ERPNext method contract and adapter for `pksp_erp.api.documents.restore_version`.
- Added `restoreDocumentVersionAction` with ERPNext config/session checks, safe Frappe error mapping, and list/detail revalidation.
- Added `DocumentVersionRestoreForm` and placed it below version history.
- Added client route refresh after successful restores so refreshed ERPNext version history can render immediately.
- Added Persian copy for restore policy, labels, disabled state, and success/error states.
- Added model, adapter, action, and browser coverage.

## Architecture Alignment

- ERPNext remains the source of truth for version history and restore authorization.
- The browser never calls ERPNext directly.
- The restore UI uses a server action like the other document mutation controls.
- The frontend does not invent a new current version after submit; it revalidates `/documents` and `/documents/[name]`.

## Simplicity Review

The implementation uses one small client form, one server action, and one Frappe adapter. No optimistic state, modal system, global store, or polling loop was added. The restore form is one panel under version history instead of one form per table row, keeping the page easier to scan.

## Correctness Review

Covered behavior:

- Missing version id is rejected before ERPNext is touched.
- Missing reason is rejected before ERPNext is touched.
- Missing ERPNext config keeps restore disabled.
- Missing session returns a login-required state.
- ERPNext permission errors are mapped to Persian-safe messages.
- Successful restore requests revalidate list and detail routes.
- Successful restore action state requests a client route refresh.
- Fixture detail defaults `canRestoreVersion` to false.
- ERPNext snake_case `can_restore_version` is parsed.
- Current versions are excluded from restore targets.

## Security Review

- The restore request requires a sealed server-side session before calling ERPNext.
- The selected version id is validated but not trusted as authorization; ERPNext must enforce document/version access.
- The browser does not send credentials or backend URLs.
- The disabled fixture-mode UI prevents fake restore behavior.
- The contract requires ERPNext to audit restore actor, restored version, reason, and timestamp.

## Persian UI Review

The new control uses focused Persian copy:

- `بازیابی نسخه`
- `نسخه هدف`
- `دلیل بازیابی نسخه`
- `درخواست بازیابی نسخه برای ERPNext ارسال شد.`

The panel appears near version history, where ERP users naturally decide whether to restore an older version.

## Verification

Focused command completed successfully:

- `bun run test -- src/domains/documents/model.test.ts src/domains/documents/adapters/frappe/restore-document-version.test.ts src/domains/documents/usecases/restore-document-version-action.test.ts src/domains/documents/components/document-version-restore-form.test.tsx`

Full commands completed successfully:

- `bun run lint`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run e2e`
- `bun run e2e:live-documents`

Focused result:

- 50 tests passed

Full results:

- Unit/component tests: 106 passed
- Browser e2e tests: 32 passed, 2 skipped
- Live upload smoke default safety gate: 1 skipped, 0 mutations

Visual production screenshots:

- `artifacts/screenshots/documents-version-restore-desktop-full.png`
- `artifacts/screenshots/documents-version-restore-mobile-full.png`

The production visual check found no console/page errors and no document-level horizontal overflow.

## Contract Artifact

- `docs/contracts/documents-version-restore.md`

## Residual Risks

- Live ERPNext restore behavior still needs a prepared test document and credentials.
- ERPNext must decide whether restoring a previous version creates a new version row or promotes the old row in place.
- If restore processing is asynchronous, the detail refresh may need a polling or pending-state slice.

## Next Phase

Continue with live restore smoke coverage or the next Documents workflow slice.
