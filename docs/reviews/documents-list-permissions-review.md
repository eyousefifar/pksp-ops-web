# Documents List Permissions Review

Date: 2026-06-02

## Scope

This review covers the twelfth Documents module implementation slice in `pksp-ops-web`: per-row document capabilities on the list, conservative ERPNext parser defaults, selected-action eligibility, and Persian capability indicators.

## Source Alignment

- The requirements workbook calls for permissioned document repository operations.
- The frontend architecture keeps ERPNext/Frappe as the backend authority for row-level access and mutation permission.
- This slice makes the frontend stop assuming selected records are exportable or archiveable when ERPNext has not provided that permission data.

## Simplicity Review

- Capabilities live on the existing `PkspDocument` list model.
- Missing capability fields default to locked-down values.
- Selection eligibility is a pure model function, not hidden UI state.
- The toolbar still uses one local selected-name set.
- No new permissions cache, global state manager, table library, or client-side role engine was added.

## Correctness Review

- Each list row now has `canDownload`, `canExport`, and `canChangeArchiveState` capabilities.
- Partial ERPNext capability objects keep provided values and default missing keys to `false`.
- Fixture records explicitly remain locked for all document actions.
- Selected export is enabled only when every selected document has `canExport`.
- Bulk archive is enabled only when every selected document has `canChangeArchiveState`.
- Unknown selected names count as blocked in the eligibility resolver.
- Desktop table rows and mobile cards show Persian capability badges.

## Security Review

- The frontend is conservative when ERPNext omits permission fields.
- Client-side eligibility is not treated as authorization; ERPNext must still enforce permissions for every selected record.
- Unknown or malformed selected names cannot make the UI consider a selection eligible.
- Fixture mode continues to disable selected export and bulk archive.

## Persian UI Review

- The list now exposes Persian permission signals:
  - `مجوز عملیات`
  - `دریافت قفل`
  - `خروجی قفل`
  - `بایگانی قفل`
- The disabled selected-action behavior remains visible in Persian.
- Mobile cards show the same capability information without horizontal overflow.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 71 tests
- `bun run build`
- `bun run e2e` - 28 browser tests

Focused coverage added:

- parser defaults for missing document list capabilities
- parser preservation of partial ERPNext capability data
- conservative selected-action eligibility with unknown selected names
- browser coverage for visible locked export/archive capability badges
- fixture-mode selected export and bulk archive remain disabled

Production smoke and visual QA:

- `http://127.0.0.1:3102/documents` rendered row capability badges in production mode.
- Selecting `DOC-0008` showed `۱ مورد انتخاب شده`.
- Selected export and bulk archive stayed disabled in fixture mode.
- Desktop screenshot: `artifacts/screenshots/documents-list-permissions-desktop-full.png`
- Mobile screenshot: `artifacts/screenshots/documents-list-permissions-mobile-full.png`
- Desktop overflow check: `width=1440`, `scrollWidth=1440`.
- Mobile overflow check: `width=390`, `scrollWidth=390`.
- Both screenshot passes had 0 browser console errors.

## Residual Risks

- Live ERPNext list responses must add `capabilities.canDownload`, `capabilities.canExport`, and `capabilities.canChangeArchiveState`.
- Live ERPNext integration tests are still required for mixed eligible/ineligible selections.
- The frontend currently shows compact text badges; a later design pass can replace them with permission icons if the table becomes too dense.

## Next Implementation Phase

Build the document list permission integration slice:

- document the exact ERPNext list response capability fields
- add live-contract tests around mixed selected eligibility
- refine the table/card capability presentation once live ERPNext data is available
