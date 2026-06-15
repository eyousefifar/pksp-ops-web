# Frappe File Access Notes

- Source checked locally in the ERPNext Docker image `frappe/erpnext:v16.21.1` on 2026-06-06.
- Frappe handles `/private/files/...` specially in `frappe/app.py`, routing to `frappe.utils.response.download_private_file`.
- `download_private_file(path)` rejects Guest users, resolves a `File` via `frappe.core.doctype.file.utils.find_file_by_url`, logs access, then sends the private file.
- `frappe.handler.download_file(file_url)` resolves a `File` by URL and returns content through `file.get_content()`. Private files still need a valid session or token.
- PKSP should not expose raw ERPNext private paths directly in UI. Use a Next.js BFF route that asks `pksp_erp.api.documents.get_download_url` or `get_preview_url`, validates the returned URL is ERPNext-local, fetches it with the ERPNext `sid`, and forwards only safe response headers.
- PKSP backend should verify the version URL points to a `File` record attached to the same `PKSP Document` before returning any download or preview URL.
