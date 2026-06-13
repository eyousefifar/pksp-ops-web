# Documents Secure Sharing Contract

Date: 2026-06-03

## Purpose

Documents need an internal sharing path so users can grant access without moving files to uncontrolled channels.

ERPNext remains responsible for creating the permission, notifying the recipient, enforcing expiry/revocation, and auditing share access. The Next.js frontend only validates the form shape and submits a share request through the authenticated ERPNext session.

## Detail Capability Field

`pksp_erp.api.documents.get_document_detail` may include:

```json
{
  "document": {
    "name": "DOC-0008",
    "can_share_document": true
  }
}
```

The frontend also accepts camelCase `canShareDocument`.

Missing capability defaults to `false`.

## ERPNext Method

The share action calls:

```text
pksp_erp.api.documents.share_document
```

Payload:

```json
{
  "name": "DOC-0008",
  "recipient": "manager@example.com",
  "expires_at": "2031-06-02",
  "message": "برای بازبینی"
}
```

Field rules:

- `name` is the PKSP Document id.
- `recipient` is an internal ERPNext user email.
- `expires_at` is optional and may be `null`.
- `message` is optional and may be `null`.

## Frontend Rules

- The sharing panel is enabled only when:
  - detail source is `erpnext`
  - `can_share_document === true`
- Fixture mode renders the panel disabled.
- The server action rejects invalid input before ERPNext receives it.
- Persian digits in `expires_at` are normalized to ASCII `YYYY-MM-DD`.
- The frontend does not create public links and does not bypass ERPNext permission checks.

## ERPNext Rules

ERPNext must:

- verify the acting user's permission to share the document
- verify the recipient is an internal user
- create a permissioned document share or equivalent access grant
- send a notification/link through the approved notification channel
- persist expiry and enforce it on every access
- audit who shared what, with whom, when, expiry, message, and target document
- support future revocation without deleting the document or its versions

## Error Policy

ERPNext permission errors should be returned as Frappe permission errors. The frontend maps safe Frappe errors to Persian user messages and never exposes raw backend exception details.
