# Documents Detail Workflow History Contract

Date: 2026-06-02

## Method

ERPNext method:

```text
pksp_erp.api.documents.get_document_detail
```

Request:

```json
{
  "name": "DOC-0008"
}
```

## Response Field

The document detail response must include `workflow_history` on `document`.

```json
{
  "source": "erpnext",
  "generatedAt": "2026-06-02T12:20:00.000Z",
  "document": {
    "name": "DOC-0008",
    "finalStatus": "in_review",
    "can_change_final_status": 1,
    "workflow_history": [
      {
        "name": "DOC-0008-WF-0002",
        "from_status": "draft",
        "to_status": "in_review",
        "actor": "dcc@example.com",
        "at": "2026-05-21T09:25:00+03:30",
        "reason": "Metadata completed and sent for review."
      }
    ]
  }
}
```

The frontend also accepts camel-case keys:

- `workflowHistory`
- `fromStatus`
- `toStatus`

Prefer snake_case in ERPNext/Frappe code and let the frontend adapter normalize it.

## Field Rules

- `name` or `id` is required and must be stable across reloads.
- `from_status` may be `null` for the first workflow state.
- `to_status` must be one of `draft`, `in_review`, `final`, or `obsolete`.
- `actor` must be the ERPNext user or display name that performed the transition.
- `at` must be an ISO-8601 timestamp.
- `reason` is required because the frontend final-status action requires one before calling ERPNext.

## Ordering

Return newest transitions first.

## Permission Rules

- ERPNext must filter the detail record before returning it.
- Only workflow rows visible to the current user should be included.
- The `can_change_final_status` flag is only a UI affordance. ERPNext must still enforce workflow transition permissions in `pksp_erp.api.documents.update_final_status`.

## Empty State

If no workflow transition is visible, return an empty array:

```json
{
  "document": {
    "workflow_history": []
  }
}
```

Missing `workflow_history` is accepted by the frontend as an empty list for backwards compatibility, but ERPNext should return the field explicitly.
