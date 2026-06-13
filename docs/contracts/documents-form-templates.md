# Documents Form Templates Contract

Date: 2026-06-05

Slice: DOC-016 custom document/request form templates

## Purpose

Document/request forms need configurable templates for document/process use cases. The frontend renders template metadata, version/status, sections, fields, required flags, validation hints, select options, and visibility rules. It also provides Persian create, update, and retire command forms when ERPNext returns management permission.

ERPNext remains the authority for template definition, versioning, permissions, validation execution, audit, and document creation from submitted forms.

## List Response

`pksp_erp.api.documents.list_documents` may include:

```json
{
  "can_manage_form_templates": true,
  "form_templates": [
    {
      "name": "purchase-committee-minutes",
      "template_name": "فرم صورتجلسه کمیته خرید",
      "description": "ثبت مصوبه‌ها و پیگیری‌ها",
      "document_category": "meeting",
      "version": "v1.1",
      "status": "active",
      "modified": "2026-06-03T09:45:00+03:30",
      "usage_count": 2,
      "sections": [
        {
          "section_id": "approval-items",
          "title": "مصوبه‌ها",
          "fields": [
            {
              "fieldname": "approval_summary",
              "field_label": "خلاصه مصوبه",
              "field_type": "textarea",
              "is_required": true,
              "validation_rule": "max:2000",
              "visible_when": null
            },
            {
              "fieldname": "follow_up_owner",
              "field_label": "مسئول پیگیری",
              "field_type": "user",
              "is_required": false,
              "visibility_rule": "requires_follow_up = true"
            }
          ]
        }
      ]
    }
  ]
}
```

The frontend also accepts camelCase fields such as `formTemplates`, `canManageFormTemplates`, `fieldType`, `visibilityRule`, `updatedAt`, and `documentCount`.

## Accepted Values

Template status:

- `draft`
- `active`
- `retired`

Field types:

- `text`
- `textarea`
- `number`
- `date`
- `select`
- `checkbox`
- `file`
- `user`
- `department`
- `project`

Document category follows the existing document category enum and may be `null`.

## Frontend Rules

- Missing `form_templates` defaults to an empty list.
- Missing `can_manage_form_templates` defaults to `false`.
- Fixture mode renders templates but keeps create/update/retire controls disabled.
- Command controls are enabled only when `source === "erpnext"` and `can_manage_form_templates` is true.
- Command validation runs in Next.js server actions before ERPNext config/session reads.
- Required flags, validation hints, options, and visibility rules must be visible in Persian UI so admins can inspect what ERPNext will enforce.
- This slice supports one section and one field per command form. Payloads remain structured so ERPNext can store/version the full template shape.

## Command Methods

Create:

```text
pksp_erp.api.documents.create_form_template
```

Payload:

```json
{
  "template": {
    "label": "فرم صورتجلسه کمیته خرید",
    "description": "ثبت مصوبه‌ها",
    "category": "meeting",
    "version": "v1.1",
    "status": "active",
    "sections": [
      {
        "section_id": "approval-items",
        "label": "مصوبه‌ها",
        "fields": [
          {
            "field_id": "approval-summary",
            "label": "خلاصه مصوبه",
            "field_type": "textarea",
            "required": true,
            "validation": "max:2000",
            "options": [],
            "visibility_rule": null
          }
        ]
      }
    ]
  }
}
```

Update:

```text
pksp_erp.api.documents.update_form_template
```

Payload:

```json
{
  "template_id": "purchase-committee-minutes",
  "template": {
    "label": "فرم صورتجلسه کمیته خرید",
    "description": null,
    "category": "meeting",
    "version": "v1.2",
    "status": "draft",
    "sections": [
      {
        "section_id": "approval-items",
        "label": "مصوبه‌ها",
        "fields": [
          {
            "field_id": "approval-summary",
            "label": "خلاصه مصوبه",
            "field_type": "textarea",
            "required": false,
            "validation": null,
            "options": [],
            "visibility_rule": null
          }
        ]
      }
    ]
  },
  "reason": "اصلاح فیلدها"
}
```

Retire:

```text
pksp_erp.api.documents.retire_form_template
```

Payload:

```json
{
  "template_id": "purchase-committee-minutes",
  "reason": "نسخه جدید جایگزین شد"
}
```

The frontend validates labels, category, version, status, one section, one field, field type, required flag, options, visibility rule, and update/retire reason before these methods are called.

## Backend Rules

ERPNext must:

- enforce form-template read/manage permission
- version templates instead of mutating active templates in place when policy requires auditability
- validate field IDs, field types, required rules, visibility expressions, and options
- enforce template validation again when a document/request is submitted
- audit template creation, update, retirement, actor, timestamp, and reason
- keep submitted document metadata consistent with the template version used at submission time

## Tests

Current frontend coverage:

- `src/domains/documents/model.test.ts`
- `src/domains/documents/usecases/manage-document-form-template-action.test.ts`
- `tests/e2e/design-system.spec.ts`
