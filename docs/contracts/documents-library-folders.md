# Documents Library Folders Contract

Date: 2026-06-03

## Purpose

DOC-013 needs a document library that can be browsed by folder before folder mutation flows are added. ERPNext remains the source of truth for folder permissions, folder names, document membership, and document counts. The Next.js frontend renders the folder read model, sends a selected folder filter, and keeps all actions locked in fixture mode.

## List Response Fields

`pksp_erp.api.documents.list_documents` may include:

```json
{
  "source": "erpnext",
  "generatedAt": "2026-06-03T12:00:00+03:30",
  "filters": {
    "folder": "جلسات / خرید"
  },
  "folders": [
    {
      "path": "جلسات / خرید",
      "label": "خرید",
      "documentCount": 12
    }
  ],
  "documents": []
}
```

The frontend also accepts common ERPNext-friendly variants:

- `folder_path`
- `folder`
- `name`
- `title`
- `document_count`
- `count`

Missing `folders` defaults to `[]`.

## List Filter

The list method accepts an optional normalized folder filter:

```json
{
  "folder": "جلسات / خرید"
}
```

The frontend treats the value as a selected folder path. The ERPNext implementation should use an exact folder path match unless PKSP later defines parent-folder recursion.

## Frontend Rules

- `/documents` renders a compact Persian folder library panel above the existing filters.
- Selecting a folder links to `/documents?folder=<path>`.
- The "all folders" link removes only the folder filter and keeps other filters.
- The text filter input includes `folder` so the current route state is visible and export links preserve it.
- Fixture mode includes folder counts but does not add folder mutation controls.

## ERPNext Rules

ERPNext must:

- return only folders visible to the acting user
- return document counts after permission filtering
- apply the selected folder filter before returning documents
- keep folder names stable as path identifiers until a separate folder-id contract is introduced
- avoid exposing folders that contain no readable documents unless PKSP explicitly asks for empty folder browsing

## Error Policy

Invalid or inaccessible folder values should return an empty document list or a safe Frappe permission error. The frontend normalizes blank values away and never exposes raw backend exception details.

## Next Slice

Add folder create/edit/delete commands after the read contract and navigation are verified.
