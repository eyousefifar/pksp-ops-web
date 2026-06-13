# Documents Classification Schemes Review

- **Slice**: DOC-003 classification schemes
- **Date**: 2026-06-03
- **Frontend**: Persian RTL Next.js
- **Backend**: ERPNext / Frappe contract

## Scope

This slice makes document classifications usable from the document library. It adds classification summaries, exact classification filtering, a Persian locked management surface, and ERPNext method contracts for classification create/update/delete.

It does not implement backend DocTypes, hierarchy, reassignment workflows, or automatic classification.

## Implementation Summary

- Added `documentClassificationSchemeSchema` with alphabetic, numeric, geographic, temporal, subject, and composite schemes.
- Added `classification` to document route/list filters.
- Added list parsing for `classification_schemes` and `can_manage_classifications`.
- Added fixture classification counts and exact classification filtering.
- Added `طرح‌های طبقه‌بندی` panel to `/documents`.
- Added `مدیریت طبقه‌بندی‌ها` component with create/update/delete forms.
- Added server-only Frappe adapters and server actions for classification management.
- Added model/action tests and browser assertions.

## Simplicity Review

- Reused existing list-card, form, button, select, and disabled-state patterns.
- Kept classification filtering exact and label-based until ERPNext defines hierarchy or code rules.
- Kept create/update/delete in one action module with one session helper, matching folder management.
- Did not add a tree component, modal, or table library.

## Correctness Review

- Missing classifications default to an empty list.
- Missing `can_manage_classifications` defaults to false.
- `classification_schemes` rows normalize from Frappe snake_case.
- Route filters trim classification values and preserve them in export/custom-view payloads.
- Fixture filtering matches the document `classification` field exactly.
- Mutations require label/scheme and audit reasons where appropriate.

## Security Review

- Fixture mode cannot submit classification mutations.
- ERPNext remains final authority for classification management permissions.
- Delete policy is documented but not locally enforced; ERPNext must reject unsafe deletion.
- Server actions check ERPNext runtime and authenticated session before calling Frappe.
- Raw Frappe errors are mapped to safe Persian messages.

## Tests

Completed:

```text
bun run test -- src/domains/documents/model.test.ts src/domains/documents/usecases/manage-document-classification-action.test.ts
```

Result:

```text
2 files passed
84 tests passed
```

Completed:

```text
bun run typecheck
```

Result: passed.

Completed:

```text
bun run lint
```

Result: passed.

Completed:

```text
bun run test
```

Result:

```text
32 files passed
175 tests passed
```

Completed:

```text
bun run build
```

Result: passed.

Completed:

```text
bun run e2e
```

Result:

```text
44 passed
2 skipped
```

Completed:

```text
bun run e2e:live-documents
```

Result:

```text
1 skipped
```

Production screenshot verification:

- `artifacts/screenshots/documents-classifications-desktop-full.png`
- `artifacts/screenshots/documents-classifications-mobile-full.png`

The production checks used `/documents`, confirmed `طرح‌های طبقه‌بندی`, confirmed `مدیریت طبقه‌بندی‌ها`, confirmed the `محرمانه داخلی` classification card, confirmed create/update/delete classification buttons were disabled in fixture mode, confirmed the visible `طبقه‌بندی` filter field, and found no console/page errors, blank page, or document-level horizontal overflow. The temporary production server was stopped after verification and port `3102` was clear.

## Residual Risks

- ERPNext still needs the actual classification DocType/configuration and migration policy.
- Classification deletion needs a backend rule for used classifications.
- Classification hierarchy and numbering schemes can be added later if PKSP confirms the taxonomy.
