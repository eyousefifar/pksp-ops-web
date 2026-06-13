# Documents Version Restore Contract

Date: 2026-06-03

## Method

ERPNext method:

```text
pksp_erp.api.documents.restore_version
```

## Purpose

Restore a previous document file version and make it the current version according to ERPNext workflow rules.

The frontend does not mutate local version history. After a successful restore request, it revalidates the documents list and the affected detail route so ERPNext can return the new current-version state.

## Request Payload

```json
{
  "name": "DOC-0008",
  "version_id": "DOC-0008-previous",
  "version": "v1.0",
  "reason": "بازگشت به نسخه پایدار"
}
```

Required fields:

- `name`
- `version_id`
- `reason`

Optional fields:

- `version`

## Frontend Behavior

- The detail response may include `can_restore_version` or `canRestoreVersion`.
- If `source !== "erpnext"`, restore controls stay disabled.
- If `canRestoreVersion` is false or omitted, restore controls stay disabled.
- Current versions are not offered as restore targets.
- A reason is required before the server action calls ERPNext.
- Successful restores revalidate:
  - `/documents`
  - `/documents/[name]`
- The restore form requests a client route refresh after a successful action state.

## Permission Rules

- ERPNext must enforce document-level restore permission for the current session.
- ERPNext must reject restore requests for inaccessible documents or inaccessible version ids.
- ERPNext should record an audit/workflow row containing actor, restored version, reason, and timestamp.
- The frontend's disabled state is only a UX hint; it is not authorization.

## Failure Behavior

- Invalid input returns Persian validation errors before config/auth checks.
- Missing ERPNext config returns the Persian ERP-disabled message.
- Missing session returns the Persian login-required message.
- ERPNext permission errors surface through the safe Frappe error mapper.
