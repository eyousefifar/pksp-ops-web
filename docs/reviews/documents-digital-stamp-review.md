# Documents Digital Stamp Review

Date: 2026-06-03

- **Slice**: DOC-012 digital stamp trigger to archiving
- **Backlog source**: `PKSP01_Requirements_Backlog.xlsx`, row `DOC-012`
- **Contract**: `docs/contracts/documents-digital-stamp.md`

## Scope

This slice adds the frontend read model and ERPNext command hooks for archive digital stamps. It shows available stamps, active stamp metadata, retention date, actor, timestamp, reason, and disabled fixture-mode apply/reverse controls.

It does not implement the ERPNext workflow, retention-policy engine, legal-hold enforcement, audit storage, or concurrency locks. Those remain backend responsibilities.

## Implementation

- Added digital-stamp schemas for available and active stamps.
- Added parsing for `digital_stamps`, `available_stamps`, `applied_digital_stamp`, and `active_digital_stamp`.
- Added `can_apply_digital_stamp` and `can_reverse_digital_stamp` capability parsing with conservative `false` defaults.
- Added ERPNext method contracts for apply and reverse commands.
- Added server-only adapters and session-scoped server actions.
- Added a Persian RTL `مهر دیجیتال بایگانی` panel on the document detail page.
- Added fixture data showing configured stamps and one active stamp on `DOC-0008`.

## Simplicity Review

- The feature is scoped to one detail-page panel, two command actions, two adapters, and one contract.
- No optimistic UI, local workflow simulator, polling, or backend state guessing was added.
- Existing UI primitives are reused for badges, inputs, selects, textareas, buttons, and dates.

## Correctness Review

- Missing capability flags default to disabled.
- Snake_case ERPNext fields normalize into the frontend detail model.
- Apply validation requires document name, stamp id, and audit reason.
- Reverse validation requires document name, stamp id, and audit reason.
- Retention date validation accepts only `YYYY-MM-DD` after digit normalization.
- Successful commands revalidate both `/documents` and `/documents/{name}`.
- Fixture mode displays the active stamp while keeping commands disabled.

## Security Review

- The browser never calls ERPNext directly.
- ERPNext session identity is resolved server-side before command dispatch.
- ERPNext must enforce workflow permission, document permission, valid stamp selection, legal hold rules, retention policy, and reversibility.
- The frontend does not infer permission from visible stamps; it requires explicit capability flags.
- Apply/reverse commands always require a reason for auditability.

## Verification

Focused checks passed:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/adapters/frappe/manage-document-digital-stamp.test.ts src/domains/documents/usecases/manage-document-digital-stamp-action.test.ts
```

- 3 files passed
- 94 tests passed

Passed:

```text
bun run typecheck
bun run lint
bun run test
bun run build
bun run e2e
bun run e2e:live-documents
```

- Full unit: 38 files passed, 199 tests passed
- E2E: 44 passed, 2 skipped
- Live documents smoke: 1 skipped by safety gate

Production visual QA on `http://localhost:3102/documents/DOC-0008`:

- `artifacts/screenshots/documents-digital-stamp-desktop-full.png`
- `artifacts/screenshots/documents-digital-stamp-mobile-full.png`

Checks covered the visible Persian digital-stamp panel, available stamps, active stamp metadata, disabled fixture-mode apply/reverse fields, no console/page errors, nonblank page text, and no horizontal overflow.

## Residual Risks

- ERPNext must implement the two methods and return the digital-stamp read model consistently.
- A future live smoke should verify permission errors, successful apply, successful reverse, stale-state rejection, and legal-hold behavior against a test ERPNext instance.
- Retention-date policy requirements still need to be enforced by ERPNext because only the backend knows the selected stamp policy with authority.
