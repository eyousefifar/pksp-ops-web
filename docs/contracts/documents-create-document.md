# Documents Create Document Contract

Date: 2026-06-03

## Method

ERPNext method:

```text
pksp_erp.api.documents.create_document
```

The method creates the document metadata record only. File upload and version creation remain separate operations through `pksp_erp.api.documents.upload_version`.

## Request

```json
{
  "metadata": {
    "title": "صورتجلسه کمیته خرید",
    "category": "meeting",
    "owner": "دبیرخانه",
    "department": "واحد اداری",
    "project": null,
    "folder": "جلسات / خرید",
    "classification": "داخلی",
    "tags": ["جلسه", "خرید"],
    "description": "صورتجلسه رسمی با مصوبه‌های قابل پیگیری.",
    "related_record": "MEET-0004",
    "impact_note": null,
    "final_status": "draft",
    "archive_state": "active"
  }
}
```

## Response

Return the created document name in `message`.

Preferred:

```json
{
  "message": {
    "name": "DOC-0042"
  }
}
```

Accepted for backwards compatibility:

```json
{
  "message": {
    "document_name": "DOC-0042"
  }
}
```

The frontend also accepts a string `message`, but ERPNext should return the object shape.

## Field Rules

- `title`, `category`, `owner`, `department`, `folder`, `classification`, and `description` are required.
- `category` must be one of `contract`, `technical`, `financial`, `meeting`, `correspondence`, or `policy`.
- Short text fields must not exceed 240 characters.
- `description` and `impact_note` must not exceed 2000 characters.
- `tags` must contain at most 20 items; each tag must not exceed 50 characters.
- New documents start as `final_status: "draft"` and `archive_state: "active"`.

## Permission Rules

- ERPNext must enforce create permission for the current session.
- The frontend create page only enables submission when ERPNext is configured and a user session exists.
- The returned document must be readable by the same session after creation.

## Audit Rules

ERPNext should create an activity/workflow audit row for the initial draft state so `get_document_detail` can show it in `workflow_history`.
