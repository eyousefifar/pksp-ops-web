# DOC-017 Co-editing Readiness Contract

## Scope

DOC-017 "Simultaneous editing capability" is implemented as a frontend architecture-readiness slice. The MVP currently provides versioned upload/edit as the fallback. This contract defines the read model, UI handoff, and integration expectations for future ERPNext/provider co-editing.

## Read Model

### Schema

```ts
documentCoEditingStatusSchema = z.enum([
  "versioned_upload",
  "not_configured",
  "available",
  "active_session",
  "locked",
  "unsupported_file",
]);

documentCoEditingEditorSchema = z.object({
  name: z.string(),
  joinedAt: z.string().nullable().default(null),
});

documentCoEditingSchema = z.preprocess(
  normalizeDocumentCoEditingInput,
  z.object({
    status: documentCoEditingStatusSchema.default("versioned_upload"),
    provider: z.string().nullable().default(null),
    sessionId: z.string().nullable().default(null),
    activeEditors: z.array(documentCoEditingEditorSchema).default([]),
    lockedBy: z.string().nullable().default(null),
    lockedAt: z.string().nullable().default(null),
    launchHref: z.string().nullable().default(null),
    message: z.string().nullable().default(null),
  }),
);
```

### Normalization

The read model accepts both camelCase and snake_case ERPNext-style keys:

- `co_editing` / `coEditing`
- `co_editing_status` / `coEditingStatus`
- `co_editing_provider` / `coEditingProvider`
- `co_editing_session_id` / `coEditingSessionId`
- `active_editors` / `activeEditors`
- `locked_by` / `lockedBy`
- `locked_at` / `lockedAt`
- `launch_href` / `launchHref`
- `message_fa` / `messageFa` / `message`

Missing co-editing fields default to `versioned_upload` with all nullable fields set to `null` and `activeEditors` to `[]`.

## UI Handoff

- The detail page renders a Persian panel (`ویرایش همزمان`) near versions/comments.
- The panel explains the current collaboration mode.
- When present, it displays provider, status, session ID, active editors, lock metadata.
- Fixture mode clearly states that live co-editing is not active and points to versioned upload/edit.
- If `launchHref` is present and status is `available` or `active_session`, a safe external link is rendered only for ERPNext source. Fixture mode does not show an active provider launch.

## Security

- `launchHref` is display/handoff only. It must be treated as ERPNext-provided, short-lived, permission-checked data.
- The frontend only preserves root-relative, `http:`, or `https:` launch links. Empty, malformed, protocol-relative, `javascript:`, and other unsafe values normalize to `null`.
- Browser code must not call an external editor provider directly except through a provided, safe link.
- No start/join/end server actions are implemented in this slice. The scope is readiness/read model + UI handoff.

## Future Integration

When ERPNext adds a co-edit provider:

1. ERPNext returns `co_editing_*` fields in document detail responses.
2. The frontend read model already parses them without change.
3. UI will automatically show the session metadata and launch link when `source === "erpnext"`.
4. Actual co-edit actions (start/join/end) require a separate backend contract and command adapter slice.
