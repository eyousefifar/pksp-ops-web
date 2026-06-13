# Documents List Capability Contract Review

Date: 2026-06-02

## Scope

This review covers the thirteenth Documents module implementation slice in `pksp-ops-web`: ERPNext list capability response normalization, parser tests for backend-friendly field names, and an implementation contract document for `pksp_erp.api.documents.list_documents`.

## Source Alignment

- The requirements workbook calls for permissioned document repository actions.
- The frontend architecture requires Frappe responses to be parsed at the domain adapter boundary with Zod.
- The previous permissions slice added row capabilities; this slice makes the live ERPNext response contract explicit and tolerant of Frappe naming conventions.

## Simplicity Review

- The Frappe list adapter still calls one parser: `parseDocumentsList`.
- Capability normalization is a small schema preprocessor, not a separate mapping layer or client-side role engine.
- The UI code did not change in this slice.
- The contract doc is kept in `docs/contracts` so backend implementers can find the required response shape without reading React code.

## Correctness Review

- Preferred nested camel-case capability payloads are supported.
- Nested snake_case capability payloads are supported.
- Top-level snake_case compatibility fields are supported.
- Numeric Frappe boolean values `0` and `1` normalize to booleans.
- Missing capability fields continue to default to `false`.
- Existing detail parsing remains compatible because the base document schema is still reused.

## Security Review

- Missing or unknown permission data remains locked down.
- Next.js still treats capabilities as UI affordance only; ERPNext must enforce permission in every method.
- The contract document explicitly states that ERPNext must filter readable documents and compute per-document capability fields for the current user.

## Verification

Passed:

- `bun run lint`
- `bun run typecheck`
- `bun run test` - 71 tests
- `bun run build`
- `bun run e2e` - 28 browser tests

Focused coverage added:

- missing list capabilities default to locked values
- partial nested capability data preserves provided values
- top-level snake_case capability fields parse correctly
- nested snake_case capability fields parse correctly
- selected-action eligibility remains conservative with unknown selected names

## Contract Artifact

- `docs/contracts/documents-list-capabilities.md`

## Residual Risks

- No live ERPNext instance is configured in this workspace, so the contract is verified with parser/unit tests and frontend browser tests only.
- Backend implementation still needs Frappe tests proving row-level permission filtering and capability calculation.

## Next Implementation Phase

Build the document finalization workflow slice:

- model draft/review/final/obsolete transitions
- expose a permission-aware finalize action contract
- keep ERPNext as the final workflow authority
