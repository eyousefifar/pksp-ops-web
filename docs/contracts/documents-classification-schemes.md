# Documents Classification Schemes Contract

- **Requirement**: DOC-003 Archive classification schemes
- **Frontend**: Persian RTL Next.js
- **Backend authority**: ERPNext / Frappe
- **Status**: Frontend contract, fixture filtering, and locked management UI implemented

## Scope

This slice makes document classifications first-class in the document library. ERPNext remains responsible for classification scheme storage, uniqueness, migration/reassignment rules, permissions, and audit history.

Implemented:

- parse classification summaries from the document list response
- exact classification route/filter support
- classification cards on `/documents`
- classification filter participation in custom views and export payloads
- fixture classification counts and filtering
- Persian locked management UI for create/update/delete
- server actions and Frappe method contracts for classification management

Not implemented:

- backend DocType creation
- migration/reassignment workflow for deleting a used classification
- hierarchical classification trees
- content-based automatic classification

## List Response

`pksp_erp.api.documents.list_documents` may return:

```json
{
  "can_manage_classifications": true,
  "classification_schemes": [
    {
      "name": "CLS-001",
      "label": "محرمانه داخلی",
      "classification_scheme": "composite",
      "document_count": 12
    }
  ]
}
```

Supported scheme values:

- `alphabetic`
- `numeric`
- `geographic`
- `temporal`
- `subject`
- `composite`

## Filter Contract

The list and export contracts accept:

```json
{
  "classification": "محرمانه داخلی"
}
```

Rules:

- the frontend trims the route value
- fixture mode filters by exact classification label
- ERPNext must apply the filter after permission filtering
- exports receive the same normalized filter object
- saved custom views can persist `classification`

## Create Classification

Method:

```ts
pksp_erp.api.documents.create_classification
```

Payload:

```json
{
  "label": "محرمانه داخلی",
  "scheme": "composite",
  "description": "اسناد محدود داخلی"
}
```

Frontend validation:

- label is required
- label is capped at 120 characters and cannot contain control characters
- scheme must be one of the supported scheme values
- description is optional and capped at 240 characters

## Update Classification

Method:

```ts
pksp_erp.api.documents.update_classification
```

Payload:

```json
{
  "classification_id": "CLS-001",
  "label": "محرمانه داخلی",
  "scheme": "composite",
  "description": "اسناد محدود داخلی",
  "reason": "اصلاح طرح"
}
```

Frontend validation:

- classification id is required
- label and scheme follow create validation
- reason is required and capped at 2000 characters

## Delete Classification

Method:

```ts
pksp_erp.api.documents.delete_classification
```

Payload:

```json
{
  "classification_id": "CLS-001",
  "reason": "بدون استفاده"
}
```

Frontend validation:

- classification id is required
- reason is required and capped at 2000 characters

ERPNext must reject deletion for used classifications unless a controlled reassignment workflow is implemented.

## Frontend Behavior

- `/documents` renders `طرح‌های طبقه‌بندی`.
- `/documents?classification=...` narrows results and preserves the active classification route state.
- `مدیریت طبقه‌بندی‌ها` is disabled in fixture mode.
- ERPNext mode enables management only when `can_manage_classifications` is true.
- Successful mutations revalidate `/documents`.

## Security Rules

- Next.js does not decide classification management permission locally.
- ERPNext must enforce role permission, uniqueness, used-classification rules, and audit logging.
- Raw Frappe errors are converted to safe Persian messages.
- Browser users never receive ERPNext service credentials.
