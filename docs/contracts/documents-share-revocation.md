# Documents Share Visibility and Revocation Contract

Date: 2026-06-03

## Purpose

Secure sharing is incomplete unless users can see active shares and revoke them when access is no longer needed.

ERPNext remains responsible for the actual access grant, expiry enforcement, revocation enforcement, notification, and audit trail. The Next.js frontend renders the active-share read model and submits a revocation request through the authenticated ERPNext session.

## Detail Response Fields

`pksp_erp.api.documents.get_document_detail` may include:

```json
{
  "document": {
    "name": "DOC-0008",
    "can_revoke_document_share": true,
    "active_shares": [
      {
        "name": "SHARE-0001",
        "recipient": "manager@example.com",
        "shared_by": "dcc@example.com",
        "shared_at": "2026-06-03T10:00:00+03:30",
        "expires_at": "2031-06-02",
        "message": "برای بازبینی"
      }
    ]
  }
}
```

The frontend also accepts camelCase:

- `canRevokeDocumentShare`
- `shares`
- `sharedBy`
- `sharedAt`
- `expiresAt`

Missing share lists default to `[]`; missing revoke capability defaults to `false`.

## ERPNext Method

The revoke action calls:

```text
pksp_erp.api.documents.revoke_document_share
```

Payload:

```json
{
  "name": "DOC-0008",
  "share_id": "SHARE-0001",
  "reason": "پایان بازبینی"
}
```

## Frontend Rules

- Active shares are rendered on the document detail sharing panel.
- Revoke controls are enabled only when:
  - detail source is `erpnext`
  - `can_revoke_document_share === true`
- The revoke reason is required.
- Fixture mode shows active-share UI but keeps revoke locked.
- Successful revocation revalidates `/documents` and `/documents/[name]`.

## ERPNext Rules

ERPNext must:

- verify the acting user's permission to revoke the share
- verify the share belongs to the requested document
- revoke the access grant immediately
- persist actor, timestamp, recipient, document, share id, and reason
- prevent revoked shares from granting read/download/preview access
- notify the recipient or owner if PKSP enables revocation notifications

## Error Policy

ERPNext permission errors should be returned as Frappe permission errors. The frontend maps safe Frappe errors to Persian user messages and never exposes raw backend exception details.
