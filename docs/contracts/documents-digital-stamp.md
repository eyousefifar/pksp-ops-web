# Documents Digital Stamp Contract

Date: 2026-06-03

Slice: DOC-012 digital stamp trigger to archiving

## Purpose

Digital stamps let an authorized ERPNext workflow user mark a document for an archive outcome, such as inactive archive transfer or legal hold. The frontend exposes configured stamp choices and the active stamp state, but ERPNext remains the authority for workflow permission, archive-state mutation, retention policy, reversibility, audit trail, and concurrency.

## Detail Response

`pksp_erp.api.documents.get_document_detail` may return available stamps and the active stamp as nested fields:

```json
{
  "can_apply_digital_stamp": true,
  "can_reverse_digital_stamp": true,
  "digital_stamps": [
    {
      "id": "archive-inactive",
      "label": "مهر انتقال به بایگانی",
      "description": "ثبت این مهر workflow انتقال به بایگانی را در ERPNext شروع می‌کند.",
      "archive_state": "inactive",
      "requires_retention_date": true
    }
  ],
  "applied_digital_stamp": {
    "id": "archive-inactive",
    "label": "مهر انتقال به بایگانی",
    "archive_state": "inactive",
    "retention_at": "2031-06-02",
    "applied_by": "records.manager@example.com",
    "applied_at": "2026-06-03T08:30:00+03:30",
    "reason": "آماده انتقال به بایگانی",
    "reversible": true
  }
}
```

The frontend also accepts `available_stamps` and `active_digital_stamp` aliases.

Accepted archive states:

- `active`
- `semi_active`
- `inactive`
- `legal_hold`

Frontend defaults:

- Missing `can_apply_digital_stamp` defaults to `false`.
- Missing `can_reverse_digital_stamp` defaults to `false`.
- Missing `digital_stamps` defaults to an empty list.
- Missing `applied_digital_stamp` defaults to `null`.

## Apply Method

Method:

```text
pksp_erp.api.documents.apply_digital_stamp
```

Payload:

```json
{
  "name": "DOC-0008",
  "stamp_id": "archive-inactive",
  "retention_at": "2031-06-02",
  "reason": "آماده انتقال به بایگانی"
}
```

The frontend validates `name`, `stamp_id`, optional `retention_at`, and required `reason` before ERPNext is called.

## Reverse Method

Method:

```text
pksp_erp.api.documents.reverse_digital_stamp
```

Payload:

```json
{
  "name": "DOC-0008",
  "stamp_id": "archive-inactive",
  "reason": "ثبت اشتباه مهر"
}
```

The frontend validates `name`, `stamp_id`, and required `reason` before ERPNext is called.

## Backend Responsibilities

- Enforce document-level read/write permission and workflow permission.
- Verify the selected stamp is valid for the document, folder, classification, and current status.
- Apply archive-state and retention-policy changes atomically with the digital stamp audit record.
- Reject stale or duplicate apply/reverse requests when document workflow state has changed.
- Decide whether a stamp is reversible and expose that decision as `reversible`.
- Persist actor, timestamp, reason, target archive state, retention date, and previous state.

## Frontend Responsibilities

- Render Persian available-stamp and active-stamp state on the document detail page.
- Keep apply/reverse controls disabled in fixture mode or when ERPNext capability flags are false.
- Submit apply/reverse commands through server actions; the browser never calls ERPNext directly.
- Revalidate the Documents list and detail page after successful apply/reverse commands.
- Avoid inferring permissions from visible stamps; capabilities remain explicit ERPNext fields.

## Tests

Current frontend coverage:

- `src/domains/documents/model.test.ts`
- `src/domains/documents/adapters/frappe/manage-document-digital-stamp.test.ts`
- `src/domains/documents/usecases/manage-document-digital-stamp-action.test.ts`
- `tests/e2e/design-system.spec.ts`
