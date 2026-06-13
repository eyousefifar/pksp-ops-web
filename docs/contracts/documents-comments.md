# Documents Comments Contract

- **Requirement**: DOC-009 Document comments and collaboration
- **Frontend**: Persian RTL Next.js
- **Backend authority**: ERPNext / Frappe
- **Status**: Frontend contract and fixture-locked UI implemented

## Scope

This slice adds document comments to the document detail page. ERPNext remains responsible for comment visibility, comment creation, comment resolution, mention notification, permissions, and audit history.

Implemented:

- parse comments returned by `get_document_detail`
- render open and resolved comments in Persian
- show extracted mentions in the detail UI
- submit new comments through a server action
- submit comment resolution through a server action
- keep fixture mode read-only
- validate comment text, comment id, and resolution reason before calling ERPNext

Not implemented in this slice:

- live notification delivery for mentions
- rich text comments
- threaded replies
- optimistic local comment insertion
- standalone comment administration

## ERPNext Detail Response

`pksp_erp.api.documents.get_document_detail` may include:

```json
{
  "document": {
    "can_comment_document": true,
    "can_resolve_document_comment": true,
    "document_comments": [
      {
        "name": "COMMENT-0001",
        "author": "manager@example.com",
        "created_at": "2026-06-03T10:00:00+03:30",
        "body": "Please check @dcc.",
        "mentions": ["dcc"],
        "resolved_at": null,
        "resolved_by": null,
        "resolve_reason": null
      }
    ]
  }
}
```

CamelCase keys are also accepted by the frontend parser for tests and local fixtures.

## Add Comment Method

Frontend method name:

```ts
pksp_erp.api.documents.add_comment
```

Payload:

```json
{
  "name": "DOC-0008",
  "body": "لطفا @secretariat بررسی کند.",
  "mentions": ["secretariat"]
}
```

Frontend validation:

- document name is required
- comment body is required
- body is capped at 2000 characters
- mentions are extracted from `@name` tokens, deduped, and capped at 20

ERPNext must still revalidate document access, comment permission, body limits, mention recipients, and audit logging.

## Resolve Comment Method

Frontend method name:

```ts
pksp_erp.api.documents.resolve_comment
```

Payload:

```json
{
  "name": "DOC-0008",
  "comment_id": "DOC-0008-comment-open",
  "reason": "اصلاح شد"
}
```

Frontend validation:

- document name is required
- comment id is required, capped at 140 characters, and cannot contain control characters
- resolution reason is required
- reason is capped at 2000 characters

ERPNext must still revalidate document access, comment ownership/role permission, unresolved state, and audit logging.

## Frontend Behavior

- `/documents/[name]` renders a Persian `نظرها` section.
- Fixture mode can display sample comments but disables `ثبت نظر` and `حل نظر`.
- ERPNext mode enables comment actions only when `can_comment_document` or `can_resolve_document_comment` is true.
- Successful actions revalidate `/documents` and `/documents/{name}`.
- Frappe permission errors are normalized to safe Persian messages.

## Security Rules

- Next.js never grants document/comment access locally.
- Comments are only displayed from the already permission-filtered document detail response.
- Server actions never expose raw Frappe exceptions.
- Browser code never receives ERPNext service credentials.
- The frontend does not infer mention validity or notification rights from comment text.
