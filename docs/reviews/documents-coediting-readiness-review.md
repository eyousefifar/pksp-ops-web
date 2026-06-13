# DOC-017 Co-editing Readiness Review

## Review Date

2026-06-05

## What Was Added

- **Model**: `documentCoEditingStatusSchema`, `documentCoEditingEditorSchema`, `documentCoEditingSchema`, `normalizeDocumentCoEditingInput`, `buildDefaultDocumentCoEditing`.
- **Fixture**: `buildCoEditing` function that returns `versioned_upload` default for most documents and `unsupported_file` for DOC-0012 (DOCX).
- **Copy**: Persian labels under `documentsCopy.coEditing` including status explanations and fallback wording.
- **Component**: `DocumentCoeditingPanel` — dense, read-only, uses `Badge`, `DateDisplay`, and field-row patterns.
- **Screen**: `CoeditingPanel` added to `documents-detail-screen.tsx` between workflow history and comments.
- **Tests**:
  - Model tests: default fallback, snake_case parsing, camelCase parsing, unsafe launch-link normalization, fixture labels, unsupported file label.
  - E2E test: asserts Persian panel renders and is fixture-safe on `/documents/DOC-0008`.
- **Docs**: Contract and review docs created. UI design inspiration doc refreshed.

## Risks and Open Questions

1. **ERPNext field names**: The normalization uses `co_editing_*` as a guess. If ERPNext uses different field names, `normalizeDocumentCoEditingInput` must be updated.
2. **launchHref lifetime**: The frontend drops unsafe protocols, but the contract still assumes ERPNext provides short-lived, permission-checked links. If links are long-lived, a separate validation/policy layer should be added.
3. **Active editor schema**: Currently only `name` and `joinedAt`. If future providers add avatar, role, or cursor position, the schema will need extension.
4. **Real-time updates**: This slice is read-only. If co-editing requires live session updates, a polling or WebSocket layer is needed outside this slice.
5. **Unsupported file types**: The `unsupported_file` status is frontend-declared. ERPNext may eventually provide this classification; until then, the frontend defaults conservatively.

## Codex Verification

Completed on 2026-06-05 after Kimi implementation and Codex review/repair.

- `bun run test -- src/domains/documents/model.test.ts` — passed, 100 tests.
- `bun run typecheck` — passed.
- `bun run lint` — passed.
- `bun run test` — passed, 40 files / 223 tests.
- `bun run build` — passed.
- `bun run e2e` — passed, 44 tests; 2 live ERPNext upload cases skipped because `PKSP_LIVE_DOCUMENTS_UPLOAD=1` was not set.
- `bun run e2e:live-documents` — command passed with 1 skipped test for the same live-credential gate.
- Browser QA against `http://localhost:3102/documents/DOC-0008` confirmed Persian RTL, visible co-editing panel, fixture-safe no-launch-link state, no console errors, and no horizontal overflow at 1440x1000 and 390x844.

Screenshots:

- `artifacts/screenshots/documents-coediting-readiness-desktop-full.png`
- `artifacts/screenshots/documents-coediting-readiness-desktop-panel.png`
- `artifacts/screenshots/documents-coediting-readiness-mobile-full.png`
- `artifacts/screenshots/documents-coediting-readiness-mobile-panel.png`

## Recommendations for Next Slice

- Implement the ERPNext adapter command for co-editing start/join/end when the backend API is ready.
- Add a `canStartCoEditing` capability flag to the document detail permissions when ERPNext exposes it.
- Consider a polling refresh on the detail page when `status === "active_session"`.
