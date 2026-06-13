# Documents OCR Processing Contract

Date: 2026-06-03

Slice: DOC-011 OCR-ready scanning hook

## Purpose

Scanned documents should become content-searchable when ERPNext has an OCR service enabled. The frontend exposes OCR status, a safe extracted-text excerpt, manual metadata fallback guidance, and a request/retry hook. ERPNext remains the authority for OCR processing, text storage, confidence scoring, permissions, and indexing.

## Detail Response

`pksp_erp.api.documents.get_document_detail` may return OCR metadata either as a nested object:

```json
{
  "ocr": {
    "status": "ready",
    "text_excerpt": "متن استخراج‌شده از فایل اسکن‌شده",
    "language": "fa",
    "confidence": 0.87,
    "updated_at": "2026-06-03T08:30:00+03:30"
  },
  "can_request_ocr": true
}
```

or as flat snake_case fields:

```json
{
  "ocr_status": "ready",
  "ocr_text_excerpt": "متن استخراج‌شده از فایل اسکن‌شده",
  "ocr_language": "fa",
  "ocr_confidence": 0.87,
  "ocr_updated_at": "2026-06-03T08:30:00+03:30",
  "can_request_ocr": true
}
```

Accepted OCR status values:

- `disabled`
- `not_requested`
- `pending`
- `ready`
- `failed`
- `manual_required`

Frontend defaults:

- Missing OCR metadata defaults to `disabled`.
- Missing `can_request_ocr` defaults to `false`.
- Missing text excerpt uses the manual metadata fallback message.

## Request Method

Method:

```text
pksp_erp.api.documents.request_ocr
```

Payload:

```json
{
  "name": "DOC-0008",
  "reason": "پردازش متن اسکن"
}
```

The frontend validates `name` and a required `reason` before ERPNext is called.

## Backend Responsibilities

- Enforce document-level permission and OCR request permission.
- Queue OCR work only for supported file types and safe, non-quarantined versions.
- Store the full extracted text server-side and expose only a safe excerpt to the detail page.
- Index OCR text for permission-filtered document search.
- Persist language, confidence, status, timestamp, and audit trail.
- Keep manual metadata fields searchable even when OCR is disabled, pending, or failed.

## Frontend Responsibilities

- Render Persian OCR status and text excerpt on the detail page.
- Keep request controls disabled in fixture mode or when `can_request_ocr` is false.
- Submit OCR requests through a server action; the browser never calls ERPNext directly.
- Revalidate the Documents list and detail page after a successful request.

## Tests

Current frontend coverage:

- `src/domains/documents/model.test.ts`
- `src/domains/documents/adapters/frappe/request-document-ocr.test.ts`
- `src/domains/documents/usecases/request-document-ocr-action.test.ts`
- `tests/e2e/design-system.spec.ts`
