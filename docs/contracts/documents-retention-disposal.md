# Documents Retention Disposal Contract

Date: 2026-06-05

## Method

ERPNext method:

```text
pksp_erp.api.documents.request_retention_disposal
```

Request:

```json
{
  "name": "DOC-0008",
  "archive_state": "inactive",
  "retention_at": "2031-06-02",
  "reason": "پایان چرخه نگهداری"
}
```

## Response Field

The document detail response must include `can_request_retention_disposal` on `document`.

```json
{
  "source": "erpnext",
  "generatedAt": "2026-06-05T12:00:00.000Z",
  "document": {
    "name": "DOC-0008",
    "archive_state": "inactive",
    "can_request_retention_disposal": 1
  }
}
```

The frontend also accepts camel-case keys:

- `canRequestRetentionDisposal`

Prefer snake_case in ERPNext/Frappe code and let the frontend adapter normalize it.

## Field Rules

- `name` is required and must be a valid document name.
- `archive_state` must be `inactive`. Requests for `active`, `semi_active`, or `legal_hold` must be rejected.
- `legal_hold` documents are blocked from disposal in both frontend validation and ERPNext enforcement.
- `retention_at` is nullable. When provided, it must be a valid `YYYY-MM-DD` date after Persian/Arabic digit normalization.
- `reason` is required and must not exceed 2000 characters.

## Permission Rules

- ERPNext must filter the detail record before returning it.
- The `can_request_retention_disposal` flag is only a UI affordance. ERPNext must still enforce disposal permissions server-side.
- Only documents in `inactive` archive state may be requested for disposal.
- Documents under `legal_hold` must never be eligible for disposal.

## Empty State

If the user does not have disposal permission, return:

```json
{
  "document": {
    "can_request_retention_disposal": 0
  }
}
```

Missing `can_request_retention_disposal` is accepted by the frontend as `false` for backwards compatibility.
