"""
PKSP Documents API.

Whitelisted methods consumed by the Next.js frontend via Frappe REST:
  - pksp_erp.api.documents.list_documents
  - pksp_erp.api.documents.get_document_detail
  - pksp_erp.api.documents.create_document
  - pksp_erp.api.documents.update_metadata
  - pksp_erp.api.documents.update_archive_state
  - pksp_erp.api.documents.request_retention_disposal
  - pksp_erp.api.documents.update_final_status
  - pksp_erp.api.documents.upload_version
  - pksp_erp.api.documents.batch_upload
  - pksp_erp.api.documents.get_download_url
  - pksp_erp.api.documents.get_preview_url
  - pksp_erp.api.documents.serve_document_file
  - pksp_erp.api.documents.record_download_audit
  - pksp_erp.api.documents.export_documents
  - pksp_erp.api.documents.restore_version
  - pksp_erp.api.documents.share_document
  - pksp_erp.api.documents.revoke_document_share
  - pksp_erp.api.documents.add_comment
  - pksp_erp.api.documents.resolve_comment
  - pksp_erp.api.documents.bulk_update_tags
  - pksp_erp.api.documents.bulk_update_archive_state
"""

from __future__ import annotations

import csv
import io
import json
import os
import re
import zipfile

import frappe
from frappe import _

from pksp_erp.api.documents_mapping import (
    build_document_file_serve_url,
    build_uploaded_version_response,
    build_document_detail_response,
    build_documents_list_response,
    build_create_document_fields,
    is_document_version_scan_clean,
    is_document_version_scan_safe_for_restore,
    map_sort_field,
    next_version_label,
    normalize_document_file_url,
    normalize_documents_list_filters,
    normalize_response_sort,
    parse_tags,
    remap_filters_to_camel,
    validate_upload_file_metadata,
    validate_update_metadata_fields,
    CREATE_METADATA_MAX_TAGS,
    CREATE_METADATA_MAX_TAG_LENGTH,
    _is_share_expired,
    _get_value,
    _coerce_bool,
    _safe_list,
    _safe_str,
)

COMMENT_MENTION_MAX = 20
COMMENT_MENTION_RE = re.compile(r"^[A-Za-z0-9._-]{2,80}$")
SHARE_MAX_PER_DOCUMENT = 50
ARCHIVE_STATE_CHOICES = {"active", "semi_active", "inactive", "legal_hold"}
FINAL_STATUS_CHOICES = {"draft", "in_review", "final", "obsolete"}
BULK_TAG_MODE_CHOICES = {"replace", "add", "remove"}
BULK_DOCUMENT_NAME_MAX = 100
DOCUMENT_NAME_RE = re.compile(r"^[A-Za-z0-9_.-]{1,140}$")
DISPOSAL_ARCHIVE_STATE = "inactive"
DATE_DIGIT_TRANSLATION = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


@frappe.whitelist()
def list_documents(
    query: str | None = None,
    category: str | None = None,
    archive_state: str | None = None,
    owner: str | None = None,
    folder: str | None = None,
    tag: str | None = None,
    classification: str | None = None,
    retention_from: str | None = None,
    retention_to: str | None = None,
    sort_by: str | None = None,
    sort_dir: str | None = None,
    **kwargs,
) -> dict:
    """
    Return a permission-filtered documents list matching the frontend
    ``documentsListSchema`` contract.

    Uses ``frappe.db.get_list`` so Frappe's built-in permission checks
    are applied automatically. No ``ignore_permissions`` is used.

    Accepts both camelCase (frontend style) and snake_case filter keys.
    """
    user = frappe.session.user

    # Merge explicit params with camelCase from kwargs
    raw_filters = normalize_documents_list_filters({
        "query": query,
        "category": category,
        "archive_state": archive_state,
        "owner": owner,
        "folder": folder,
        "tag": tag,
        "classification": classification,
        "retention_from": retention_from,
        "retention_to": retention_to,
        "sort_by": sort_by,
        "sort_dir": sort_dir,
        **kwargs,
    })

    # Build filters for Frappe ORM
    orm_filters = {}
    if raw_filters.get("category"):
        orm_filters["category"] = raw_filters["category"]
    if raw_filters.get("archive_state"):
        orm_filters["archive_state"] = raw_filters["archive_state"]
    if raw_filters.get("owner"):
        orm_filters["current_owner"] = raw_filters["owner"]
    if raw_filters.get("folder"):
        orm_filters["folder"] = raw_filters["folder"]
    if raw_filters.get("classification"):
        orm_filters["classification"] = raw_filters["classification"]

    # Free-text query on title if provided
    if raw_filters.get("query"):
        orm_filters["title"] = ["like", f"%{raw_filters['query']}%"]

    # Date range on retention_at
    retention_from_val = raw_filters.get("retention_from")
    retention_to_val = raw_filters.get("retention_to")
    if retention_from_val and retention_to_val:
        orm_filters["retention_at"] = ["between", [retention_from_val, retention_to_val]]
    elif retention_from_val:
        orm_filters["retention_at"] = [">=", retention_from_val]
    elif retention_to_val:
        orm_filters["retention_at"] = ["<=", retention_to_val]

    # Tag filter — defensive substring match
    tag_val = raw_filters.get("tag")
    if tag_val:
        orm_filters["tags"] = ["like", f"%{tag_val}%"]

    # Ordering with allowlist; invalid sortBy is ignored
    order_by = map_sort_field(raw_filters.get("sort_by"), raw_filters.get("sort_dir"))

    # get_list respects DocType permissions automatically
    try:
        doc_names = frappe.db.get_list(
            "PKSP Document",
            filters=orm_filters,
            fields=["name"],
            order_by=order_by,
            limit_page_length=500,
        )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("list_documents query failed", str(exc))
        frappe.throw(
            _("Unable to load documents. Please try again later."),
            frappe.ValidationError,
        )

    # Fetch full docs with child rows for mapping
    documents = []
    for row in doc_names:
        try:
            doc = frappe.get_doc("PKSP Document", row.name)
            # Explicit read permission check at document level
            if not doc.has_permission("read"):
                continue
            doc_dict = doc.as_dict()
            doc_dict["_can_write"] = doc.has_permission("write")
            doc_dict["_can_export"] = doc.has_permission("export")
            documents.append(doc_dict)
        except frappe.DoesNotExistError:
            continue
        except Exception as exc:
            frappe.log_error(f"list_documents load failed for {row.name}", str(exc))
            continue

    # Build response filters in camelCase; never echo invalid sort values
    filters_out = remap_filters_to_camel({
        k: v for k, v in raw_filters.items()
        if v is not None and k not in ("sort_by", "sort_dir")
    })
    filters_out.update(normalize_response_sort(
        raw_filters.get("sort_by"), raw_filters.get("sort_dir")
    ))

    can_batch_upload = frappe.has_permission("PKSP Document", "create")

    return build_documents_list_response(
        documents=documents,
        filters=filters_out,
        generated_at=frappe.utils.now(),
        can_batch_upload=can_batch_upload,
    )


@frappe.whitelist()
def get_document_detail(name: str) -> dict:
    """
    Return a single document detail matching the frontend
    ``documentDetailSchema`` contract.

    Raises a permission-safe Frappe exception if the document is missing
    or the current user lacks read access.
    """
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )
        return {}  # unreachable, but satisfies type checkers

    # Explicit read permission check
    if not doc.has_permission("read"):
        frappe.throw(
            _("You do not have permission to read document {0}.").format(name),
            frappe.PermissionError,
        )
        return {}  # unreachable

    return build_document_detail_response(
        doc=doc.as_dict(),
        user=frappe.session.user,
        generated_at=frappe.utils.now(),
        can_write=doc.has_permission("write"),
        can_share=doc.has_permission("share"),
        can_comment=doc.has_permission("read"),
        can_export=doc.has_permission("export"),
    )


@frappe.whitelist()
def create_document(metadata: dict | None = None, **kwargs) -> dict:
    """
    Create a new PKSP Document from metadata supplied by the Next.js frontend.

    Returns ``{"name": "DOC-XXXX"}`` matching the frontend ``documentCreatedSchema``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to create documents."),
            frappe.PermissionError,
        )

    meta = _coerce_metadata(metadata) if metadata is not None else kwargs
    create_fields = build_create_document_fields(meta)
    if create_fields["status"] == "error":
        frappe.throw(_(create_fields["message"]), frappe.ValidationError)

    if not frappe.has_permission("PKSP Document", "create"):
        frappe.throw(
            _("You do not have permission to create documents."),
            frappe.PermissionError,
        )

    try:
        doc = frappe.get_doc(create_fields["doc"])
        doc.insert(ignore_permissions=False)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("create_document failed", str(exc))
        frappe.throw(
            _("Unable to create document. Please try again later."),
            frappe.ValidationError,
        )

    return {"name": doc.name}


@frappe.whitelist()
def update_metadata(
    name: str | None = None,
    metadata: dict | None = None,
    **kwargs,
) -> dict:
    """
    Update metadata fields for an existing PKSP Document.

    Accepts ``name`` (document identifier) and ``metadata`` dict with the
    same shape used by ``create_document``. Returns ``{"status": "ok"}``
    on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to update documents."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to update this document."),
            frappe.PermissionError,
        )

    meta = _coerce_metadata(metadata) if metadata is not None else kwargs
    validation = validate_update_metadata_fields(meta)
    if validation["status"] == "error":
        frappe.throw(_(validation["message"]), frappe.ValidationError)

    try:
        for field, value in validation["fields"].items():
            doc.set(field, value)
        doc.save(ignore_permissions=False)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("update_metadata failed", str(exc))
        frappe.throw(
            _("Unable to update document. Please try again later."),
            frappe.ValidationError,
        )

    return {"status": "ok"}


@frappe.whitelist()
def bulk_update_tags(
    names: list | None = None,
    mode: str | None = None,
    tags: list | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Update tags on multiple PKSP Documents in a single operation.

    Accepts:
      - ``names``: list of document identifiers
      - ``mode``: ``"replace"``, ``"add"`` or ``"remove"``
      - ``tags``: list of tag strings to apply
      - ``reason``: audit reason for the bulk change

    Returns ``{"status": "ok"}`` on full success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to update document tags."),
            frappe.PermissionError,
        )

    names = _normalize_bulk_document_names(names)
    if not names:
        frappe.throw(_("At least one document is required."), frappe.MandatoryError)

    mode = _clean_api_text(mode)
    if mode not in BULK_TAG_MODE_CHOICES:
        frappe.throw(_("Tag update mode is invalid."), frappe.ValidationError)

    tags = _normalize_bulk_tags(tags)
    if not tags:
        frappe.throw(_("At least one tag is required."), frappe.MandatoryError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    updates = []
    for name in names:
        try:
            doc = frappe.get_doc("PKSP Document", name)
        except frappe.DoesNotExistError:
            frappe.throw(
                _("Document {0} not found.").format(name),
                frappe.DoesNotExistError,
            )

        if not doc.has_permission("read"):
            frappe.throw(
                _("You do not have permission to read document {0}.").format(name),
                frappe.PermissionError,
            )
        if not doc.has_permission("write"):
            frappe.throw(
                _("You do not have permission to update tags for document {0}.").format(name),
                frappe.PermissionError,
            )

        existing_tags = parse_tags(doc.get("tags"))

        if mode == "replace":
            new_tags = tags
        elif mode == "add":
            new_tags = list(dict.fromkeys(existing_tags + tags))
        else:  # remove
            remove_set = set(tags)
            new_tags = [t for t in existing_tags if t not in remove_set]

        new_tags = _normalize_bulk_tags(new_tags, allow_empty=True)
        updates.append((doc, new_tags))

    try:
        for doc, new_tags in updates:
            doc.tags = ", ".join(new_tags)
            doc.save(ignore_permissions=False)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("bulk_update_tags failed", str(exc))
        frappe.throw(
            _("Unable to update document tags. Please try again later."),
            frappe.ValidationError,
        )

    frappe.logger().info(
        f"Document tags bulk updated: names={','.join(names)} "
        f"mode={mode} tags={','.join(tags)} "
        f"user={frappe.session.user} reason={reason[:240]}"
    )

    return {
        "status": "ok",
        "updated": names,
        "mode": mode,
        "tags": tags,
    }


@frappe.whitelist()
def update_archive_state(
    name: str | None = None,
    archive_state: str | None = None,
    retention_at: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Change a document archive state through the user-scoped ERPNext boundary.

    Returns ``{"status": "ok"}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to update document archive state."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    archive_state = _clean_api_text(archive_state)
    if archive_state not in ARCHIVE_STATE_CHOICES:
        frappe.throw(_("Archive state is invalid."), frappe.ValidationError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    retention_date = _normalize_retention_date(retention_at)
    if archive_state != "legal_hold" and not retention_date:
        frappe.throw(_("Retention date is required for this archive state."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to update archive state for this document."),
            frappe.PermissionError,
        )

    previous_state = _clean_api_text(doc.get("archive_state"))

    try:
        doc.archive_state = archive_state
        doc.retention_at = retention_date
        doc.save(ignore_permissions=False)

        frappe.logger().info(
            f"Document archive state updated: {name} "
            f"from={previous_state} to={archive_state} "
            f"user={frappe.session.user} reason={reason[:240]}"
        )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("update_archive_state failed", str(exc))
        frappe.throw(
            _("Unable to update document archive state. Please try again later."),
            frappe.ValidationError,
        )

    return {
        "status": "ok",
        "name": doc.name,
        "archive_state": doc.archive_state,
        "retention_at": doc.retention_at or None,
    }


@frappe.whitelist()
def bulk_update_archive_state(
    names: list | None = None,
    archive_state: str | None = None,
    retention_at: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Update archive state on multiple PKSP Documents in a single operation.

    Accepts:
      - ``names``: list of document identifiers
      - ``archive_state``: target archive state
      - ``retention_at``: optional retention date (required except for ``legal_hold``)
      - ``reason``: audit reason for the bulk change

    Returns ``{"status": "ok"}`` on full success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to update document archive state."),
            frappe.PermissionError,
        )

    names = _normalize_bulk_document_names(names)
    if not names:
        frappe.throw(_("At least one document is required."), frappe.MandatoryError)

    archive_state = _clean_api_text(archive_state)
    if archive_state not in ARCHIVE_STATE_CHOICES:
        frappe.throw(_("Archive state is invalid."), frappe.ValidationError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    retention_date = _normalize_retention_date(retention_at)
    if archive_state != "legal_hold" and not retention_date:
        frappe.throw(_("Retention date is required for this archive state."), frappe.MandatoryError)

    updates = []
    for name in names:
        try:
            doc = frappe.get_doc("PKSP Document", name)
        except frappe.DoesNotExistError:
            frappe.throw(
                _("Document {0} not found.").format(name),
                frappe.DoesNotExistError,
            )

        if not doc.has_permission("read"):
            frappe.throw(
                _("You do not have permission to read document {0}.").format(name),
                frappe.PermissionError,
            )

        if not doc.has_permission("write"):
            frappe.throw(
                _("You do not have permission to update archive state for document {0}.").format(name),
                frappe.PermissionError,
            )

        previous_state = _clean_api_text(doc.get("archive_state"))
        updates.append((doc, previous_state, retention_date))

    try:
        for doc, previous_state, new_retention_date in updates:
            doc.archive_state = archive_state
            doc.retention_at = new_retention_date
            doc.save(ignore_permissions=False)

            frappe.logger().info(
                f"Document archive state updated: {doc.name} "
                f"from={previous_state} to={archive_state} "
                f"user={frappe.session.user} reason={reason[:240]}"
            )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("bulk_update_archive_state failed", str(exc))
        frappe.throw(
            _("Unable to update document archive state. Please try again later."),
            frappe.ValidationError,
        )

    frappe.logger().info(
        f"Document archive state bulk updated: names={','.join(names)} "
        f"archive_state={archive_state} "
        f"user={frappe.session.user} reason={reason[:240]}"
    )

    return {
        "status": "ok",
        "updated": names,
        "archive_state": archive_state,
        "retention_at": retention_date or None,
    }


@frappe.whitelist()
def request_retention_disposal(
    name: str | None = None,
    archive_state: str | None = None,
    retention_at: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Request retention disposal for a PKSP Document.

    Only documents in ``inactive`` archive state may be requested for disposal.
    Documents under ``legal_hold`` are blocked. Returns an explicit response
    object on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to request retention disposal."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    archive_state = _clean_api_text(archive_state)
    if archive_state != DISPOSAL_ARCHIVE_STATE:
        frappe.throw(
            _("Archive state must be inactive to request disposal."),
            frappe.ValidationError,
        )

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    retention_date = _normalize_retention_date(retention_at)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to request retention disposal for this document."),
            frappe.PermissionError,
        )

    current_archive_state = _clean_api_text(doc.get("archive_state"))

    if current_archive_state == "legal_hold":
        frappe.throw(
            _("Document is under legal hold and cannot be requested for disposal."),
            frappe.ValidationError,
        )

    if current_archive_state != DISPOSAL_ARCHIVE_STATE:
        frappe.throw(
            _("Document archive state must be inactive to request disposal."),
            frappe.ValidationError,
        )

    try:
        frappe.logger().info(
            f"Document retention disposal requested: {name} "
            f"archive_state={current_archive_state} "
            f"retention_at={retention_date or '-'} "
            f"user={frappe.session.user} "
            f"reason={reason[:240]}"
        )
    except Exception:
        pass

    return {
        "status": "ok",
        "name": doc.name,
        "archive_state": current_archive_state,
        "retention_at": retention_date or None,
    }


@frappe.whitelist()
def update_final_status(
    name: str | None = None,
    final_status: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Change a document final workflow status through ERPNext.

    Returns ``{"status": "ok"}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to update document final status."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    final_status = _clean_api_text(final_status)
    if final_status not in FINAL_STATUS_CHOICES:
        frappe.throw(_("Final status is invalid."), frappe.ValidationError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to update final status for this document."),
            frappe.PermissionError,
        )

    previous_status = _clean_api_text(doc.get("final_status"))

    try:
        doc.final_status = final_status
        doc.save(ignore_permissions=False)

        frappe.logger().info(
            f"Document final status updated: {name} "
            f"from={previous_status} to={final_status} "
            f"user={frappe.session.user} reason={reason[:240]}"
        )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("update_final_status failed", str(exc))
        frappe.throw(
            _("Unable to update document final status. Please try again later."),
            frappe.ValidationError,
        )

    return {
        "status": "ok",
        "name": doc.name,
        "final_status": doc.final_status,
    }


@frappe.whitelist()
def upload_version(
    document_name: str | None = None,
    is_first_version: str | int | None = None,
    comment: str | None = None,
    **kwargs,
) -> dict:
    """
    Upload a new file version for a PKSP Document.

    Accepts multipart/form-data with a ``file`` part. Returns version
    metadata matching the frontend ``documentUploadedVersionSchema``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to upload document versions."),
            frappe.PermissionError,
        )

    document_name = _clean_api_text(document_name)
    if not document_name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", document_name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(document_name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to upload versions for this document."),
            frappe.PermissionError,
        )

    uploaded_file = _get_uploaded_file()
    if not uploaded_file:
        frappe.throw(_("File is required."), frappe.MandatoryError)

    filename = getattr(uploaded_file, "filename", None)
    content = _read_uploaded_file(uploaded_file)
    upload_metadata = validate_upload_file_metadata(filename, len(content))
    if upload_metadata["status"] == "error":
        frappe.throw(_(upload_metadata["message"]), frappe.ValidationError)

    try:
        from frappe.utils.file_manager import save_file

        saved_file = save_file(
            upload_metadata["file_name"],
            content,
            "PKSP Document",
            document_name,
            is_private=1,
        )
        file_url = getattr(saved_file, "file_url", None)

        existing_versions = doc.get("versions") or []
        version_label = next_version_label(existing_versions)

        for version in existing_versions:
            version.is_current = 0

        uploaded_at = frappe.utils.now()
        doc.append(
            "versions",
            {
                "version_label": version_label,
                "file_name": upload_metadata["file_name"],
                "file_type": upload_metadata["file_type"],
                "file_size_label": upload_metadata["file_size_label"],
                "author": frappe.session.user,
                "uploaded_at": uploaded_at,
                "comment": _clean_api_text(comment),
                "is_current": 1,
                "scan_status": "not_scanned",
                "preview_href": file_url if upload_metadata["can_preview"] else None,
                "download_href": file_url,
            },
        )

        doc.version_label = version_label
        doc.file_type = upload_metadata["file_type"]
        doc.file_size_label = upload_metadata["file_size_label"]

        doc.save(ignore_permissions=False)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("upload_version failed", str(exc))
        frappe.throw(
            _("Unable to upload document version. Please try again later."),
            frappe.ValidationError,
        )

    versions = doc.get("versions") or []
    created_version = versions[-1] if versions else None

    return build_uploaded_version_response(created_version)


@frappe.whitelist()
def batch_upload(metadata: str | dict | None = None, **kwargs) -> dict:
    """
    Upload multiple files as new PKSP Documents.

    Accepts multipart/form-data with:
      - ``metadata``: JSON string with shared fields and file list
      - ``files``: one or more file parts

    Returns a batch result matching the frontend ``documentBatchUploadResultSchema``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to upload documents."),
            frappe.PermissionError,
        )

    if not frappe.has_permission("PKSP Document", "create"):
        frappe.throw(
            _("You do not have permission to create documents."),
            frappe.PermissionError,
        )

    meta = _coerce_metadata(metadata) if metadata is not None else kwargs.get("metadata", {})
    if not isinstance(meta, dict):
        frappe.throw(_("Metadata is required."), frappe.ValidationError)

    shared_metadata = meta.get("metadata") or {}
    title_prefix = _clean_api_text(meta.get("title_prefix"))
    naming_mode = _clean_api_text(meta.get("naming_mode") or "file_name")
    reason = _clean_api_text(meta.get("reason"))

    # Validate shared metadata once
    create_fields = build_create_document_fields(shared_metadata)
    if create_fields["status"] == "error":
        frappe.throw(_(create_fields["message"]), frappe.ValidationError)

    uploaded_files = _get_all_uploaded_files()
    if not uploaded_files:
        frappe.throw(_("At least one file is required."), frappe.MandatoryError)

    items = []
    accepted = 0
    failed = 0

    for idx, uploaded_file in enumerate(uploaded_files):
        file_result = _process_batch_file(
            uploaded_file=uploaded_file,
            index=idx,
            title_prefix=title_prefix,
            naming_mode=naming_mode,
            shared_doc_fields=create_fields["doc"],
        )
        items.append(file_result)
        if file_result["status"] == "accepted":
            accepted += 1
        else:
            failed += 1

    return {
        "batch_id": None,
        "accepted_count": accepted,
        "failed_count": failed,
        "report_href": None,
        "items": items,
    }


def _process_batch_file(uploaded_file, index: int, title_prefix: str, naming_mode: str, shared_doc_fields: dict) -> dict:
    """Process a single file in a batch upload. Returns a batch item result."""
    filename = getattr(uploaded_file, "filename", None)
    safe_name = _clean_api_text(filename)

    try:
        content = _read_uploaded_file(uploaded_file)
        upload_metadata = validate_upload_file_metadata(safe_name, len(content))
        if upload_metadata["status"] == "error":
            return {
                "file_name": safe_name or "unknown",
                "document_name": None,
                "title": None,
                "status": "failed",
                "message": upload_metadata["message"],
            }

        from frappe.utils.file_manager import save_file

        # Build document title
        if naming_mode == "file_name":
            title = title_prefix + (" " if title_prefix else "") + upload_metadata["file_name"]
        else:
            title = title_prefix + (" " if title_prefix else "") + str(index + 1)

        doc_fields = {**shared_doc_fields, "title": title}
        doc = frappe.get_doc(doc_fields)
        doc.insert(ignore_permissions=False)

        saved_file = save_file(
            upload_metadata["file_name"],
            content,
            "PKSP Document",
            doc.name,
            is_private=1,
        )
        file_url = getattr(saved_file, "file_url", None)

        uploaded_at = frappe.utils.now()
        doc.append(
            "versions",
            {
                "version_label": "v1.0",
                "file_name": upload_metadata["file_name"],
                "file_type": upload_metadata["file_type"],
                "file_size_label": upload_metadata["file_size_label"],
                "author": frappe.session.user,
                "uploaded_at": uploaded_at,
                "comment": "",
                "is_current": 1,
                "scan_status": "not_scanned",
                "preview_href": file_url if upload_metadata["can_preview"] else None,
                "download_href": file_url,
            },
        )
        doc.version_label = "v1.0"
        doc.file_type = upload_metadata["file_type"]
        doc.file_size_label = upload_metadata["file_size_label"]
        doc.save(ignore_permissions=False)

        return {
            "file_name": upload_metadata["file_name"],
            "document_name": doc.name,
            "title": title,
            "status": "accepted",
            "message": None,
        }
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error(f"batch_upload file failed: {safe_name}", str(exc))
        return {
            "file_name": safe_name or "unknown",
            "document_name": None,
            "title": None,
            "status": "failed",
            "message": _("Unable to process file. Please try again later."),
        }


@frappe.whitelist()
def get_download_url(name: str | None = None, version: str | None = None, **kwargs) -> dict:
    """
    Return the authenticated download URL for a document version.

    Returns ``{"url": "..."}`` matching the frontend ``documentDownloadUrlSchema``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to download documents."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("read"):
        frappe.throw(
            _("You do not have permission to download this document."),
            frappe.PermissionError,
        )

    target_version = _resolve_version_row(doc, version)
    if not target_version:
        frappe.throw(
            _("Version not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    return {
        "url": _build_verified_file_download_url(
            doc,
            target_version,
            href_field="download_href",
            missing_message="Download URL is not available for this version.",
        )
    }


@frappe.whitelist()
def get_preview_url(name: str | None = None, version: str | None = None, **kwargs) -> dict:
    """
    Return the authenticated preview URL for a document version.

    Returns ``{"url": "..."}`` matching the frontend ``documentPreviewUrlSchema``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to preview documents."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("read"):
        frappe.throw(
            _("You do not have permission to preview this document."),
            frappe.PermissionError,
        )

    target_version = _resolve_version_row(doc, version)
    if not target_version:
        frappe.throw(
            _("Version not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    return {
        "url": _build_verified_file_download_url(
            doc,
            target_version,
            href_field="preview_href",
            missing_message="Preview is not available for this file type.",
            disposition="inline",
        )
    }


@frappe.whitelist()
def serve_document_file(
    name: str | None = None,
    version: str | None = None,
    disposition: str = "attachment",
    **kwargs,
):
    """
    Serve a document version's attached file as raw bytes.

    This bypasses Frappe's default ``download_file`` handler, which decodes
    file contents through a text encoding fallback and corrupts binary
    payloads (e.g., PNG, PDF, DOCX).

    Sets ``frappe.local.response`` so Frappe returns the file with the
    correct ``Content-Disposition``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to download documents."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("read"):
        frappe.throw(
            _("You do not have permission to download this document."),
            frappe.PermissionError,
        )

    target_version = _resolve_version_row(doc, version)
    if not target_version:
        frappe.throw(
            _("Version not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    if not is_document_version_scan_clean(target_version):
        frappe.throw(
            _("File is not available until its scan status is clean."),
            frappe.ValidationError,
        )

    href_field = "preview_href" if disposition.lower() == "inline" else "download_href"
    missing_message = (
        "Preview is not available for this file type."
        if disposition.lower() == "inline"
        else "Download URL is not available for this version."
    )
    file_url = normalize_document_file_url(target_version.get(href_field) or target_version.get("file_url"))
    if not file_url:
        frappe.throw(_(missing_message), frappe.ValidationError)

    file_doc = _find_attached_file(doc.name, file_url)
    if not file_doc:
        frappe.throw(
            _("File is not available for this document."),
            frappe.PermissionError,
        )

    file_path = file_doc.get_full_path()
    if not file_path or not os.path.exists(file_path):
        frappe.throw(
            _("File is not available on storage."),
            frappe.ValidationError,
        )

    with open(file_path, "rb") as handle:
        content = handle.read()

    safe_disposition = "inline" if disposition.lower() == "inline" else "attachment"
    frappe.local.response.filename = os.path.basename(file_url)
    frappe.local.response.filecontent = content
    frappe.local.response.type = "download"
    frappe.local.response.display_content_as = safe_disposition


@frappe.whitelist()
def record_download_audit(name: str | None = None, version: str | None = None, **kwargs) -> dict:
    """
    Record a document download audit event.

    Returns ``{"status": "ok"}``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    version_label = _clean_api_text(version)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("read"):
        frappe.throw(
            _("You do not have permission to audit this document."),
            frappe.PermissionError,
        )

    if version_label and not _resolve_version_row(doc, version_label):
        frappe.throw(
            _("Version not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    try:
        frappe.logger().info(
            f"Document download: {name} version={version_label} user={frappe.session.user}"
        )
    except Exception:
        pass

    return {"status": "ok"}


def _build_export_orm_filters(filters: dict | None = None, names: list | None = None) -> dict:
    """Build ORM filters shared between CSV and package exports."""
    raw_filters = normalize_documents_list_filters(filters or {})
    orm_filters = {}
    if raw_filters.get("category"):
        orm_filters["category"] = raw_filters["category"]
    if raw_filters.get("archive_state"):
        orm_filters["archive_state"] = raw_filters["archive_state"]
    if raw_filters.get("owner"):
        orm_filters["current_owner"] = raw_filters["owner"]
    if raw_filters.get("folder"):
        orm_filters["folder"] = raw_filters["folder"]
    if raw_filters.get("classification"):
        orm_filters["classification"] = raw_filters["classification"]
    if raw_filters.get("query"):
        orm_filters["title"] = ["like", f"%{raw_filters['query']}%"]
    retention_from_val = raw_filters.get("retention_from")
    retention_to_val = raw_filters.get("retention_to")
    if retention_from_val and retention_to_val:
        orm_filters["retention_at"] = ["between", [retention_from_val, retention_to_val]]
    elif retention_from_val:
        orm_filters["retention_at"] = [">=", retention_from_val]
    elif retention_to_val:
        orm_filters["retention_at"] = ["<=", retention_to_val]
    tag_val = raw_filters.get("tag")
    if tag_val:
        orm_filters["tags"] = ["like", f"%{tag_val}%"]
    if names:
        orm_filters["name"] = ["in", names]
    return orm_filters


def _build_export_order_by(filters: dict | None = None) -> str:
    raw_filters = normalize_documents_list_filters(filters or {})
    return map_sort_field(raw_filters.get("sort_by"), raw_filters.get("sort_dir"))


def _build_export_csv_content(doc_rows: list) -> bytes:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "name", "title", "category", "owner", "department",
        "folder", "classification", "final_status", "archive_state",
        "version", "file_type", "updated_at",
    ])
    for row in doc_rows:
        writer.writerow([
            row.get("name"),
            row.get("title"),
            row.get("category"),
            row.get("current_owner"),
            row.get("department"),
            row.get("folder"),
            row.get("classification"),
            row.get("final_status"),
            row.get("archive_state"),
            row.get("version_label"),
            row.get("file_type"),
            row.get("updated_at"),
        ])

    return output.getvalue().encode("utf-8-sig")


def _export_documents_csv(doc_rows: list, filters: dict | None = None, names: list | None = None) -> dict:
    """Generate a CSV export and return its file URL."""
    from frappe.utils.file_manager import save_file

    timestamp = frappe.utils.now_datetime().strftime("%Y%m%d_%H%M%S")
    file_name = f"pksp_documents_export_{timestamp}.csv"
    file_content = _build_export_csv_content(doc_rows)

    saved_file = save_file(
        file_name,
        file_content,
        None,
        None,
        is_private=1,
    )
    file_url = getattr(saved_file, "file_url", None)

    if not file_url:
        frappe.throw(
            _("Export file could not be generated."),
            frappe.ValidationError,
        )

    frappe.logger().info(
        f"Document CSV export: user={frappe.session.user} "
        f"count={len(doc_rows)} file={file_name}"
    )

    return {"url": file_url}


def _export_documents_package(doc_rows: list, filters: dict | None = None, names: list | None = None) -> dict:
    """Generate a ZIP package with metadata and eligible current-version files."""
    from frappe.utils.file_manager import save_file

    timestamp = frappe.utils.now_datetime().strftime("%Y%m%d_%H%M%S")
    included = 0
    skipped = 0
    zip_buffer = io.BytesIO()

    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("metadata.csv", _build_export_csv_content(doc_rows))
        for row in doc_rows:
            try:
                doc = frappe.get_doc("PKSP Document", row.get("name"))
                if not doc.has_permission("read") or not doc.has_permission("export"):
                    skipped += 1
                    continue

                current_version = _resolve_version_row(doc, None)
                if not current_version or not is_document_version_scan_clean(current_version):
                    skipped += 1
                    continue

                file_url = normalize_document_file_url(
                    current_version.get("download_href") or current_version.get("file_url")
                )
                if not file_url:
                    skipped += 1
                    continue

                file_doc = _find_attached_file(doc.name, file_url)
                file_content = _read_export_file_content(file_doc)
                if file_content is None:
                    skipped += 1
                    continue

                safe_file_name = _safe_zip_name(current_version.get("file_name") or doc.name)
                arcname = f"{_safe_zip_name(doc.name)}/{safe_file_name}"
                zf.writestr(arcname, file_content)
                included += 1
            except Exception:
                skipped += 1
                continue

    file_name = f"pksp_documents_package_{timestamp}.zip"
    saved_file = save_file(
        file_name,
        zip_buffer.getvalue(),
        None,
        None,
        is_private=1,
    )
    file_url = getattr(saved_file, "file_url", None)

    if not file_url:
        frappe.throw(
            _("Export file could not be generated."),
            frappe.ValidationError,
        )

    frappe.logger().info(
        f"Document package export: user={frappe.session.user} "
        f"rows={len(doc_rows)} included_files={included} skipped_files={skipped} "
        f"filters={json.dumps(filters or {}, ensure_ascii=False)} "
        f"selected_names={len(names) if names else 0} "
        f"file={file_name}"
    )

    return {"url": file_url}


@frappe.whitelist()
def export_documents(
    filters: dict | None = None,
    format: str | None = "csv",
    names: list | None = None,
    **kwargs,
) -> dict:
    """
    Export documents list as a file.

    Returns ``{"url": "..."}`` matching the frontend ``documentExportUrlSchema``.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to export documents."),
            frappe.PermissionError,
        )

    if not frappe.has_permission("PKSP Document", "read"):
        frappe.throw(
            _("You do not have permission to export documents."),
            frappe.PermissionError,
        )

    export_format = _normalize_export_format(format)
    export_names = _normalize_bulk_document_names(names)

    try:
        orm_filters = _build_export_orm_filters(filters, export_names)
        order_by = _build_export_order_by(filters)

        doc_names = frappe.db.get_list(
            "PKSP Document",
            filters=orm_filters,
            fields=["name", "title", "category", "current_owner", "department",
                    "folder", "classification", "final_status", "archive_state",
                    "version_label", "file_type", "updated_at", "retention_at"],
            order_by=order_by,
            limit_page_length=500,
        )

        permitted_rows = []
        for row in doc_names:
            try:
                doc = frappe.get_doc("PKSP Document", row.get("name"))
                if doc.has_permission("read") and doc.has_permission("export"):
                    permitted_rows.append(row)
            except frappe.DoesNotExistError:
                continue

        frappe.logger().info(
            f"Document export requested: user={frappe.session.user} "
            f"format={export_format} rows={len(permitted_rows)} "
            f"filters={json.dumps(filters or {}, ensure_ascii=False)} "
            f"selected_names={len(export_names)}"
        )

        if export_format == "package":
            return _export_documents_package(permitted_rows, filters, export_names)

        return _export_documents_csv(permitted_rows, filters, export_names)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("export_documents failed", str(exc))
        frappe.throw(
            _("Unable to export documents. Please try again later."),
            frappe.ValidationError,
        )


@frappe.whitelist()
def restore_version(
    name: str | None = None,
    version_id: str | None = None,
    version: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Restore a previous document version and make it the current version.

    Returns ``{"status": "ok"}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to restore document versions."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    version_key = _clean_api_text(version_id) or _clean_api_text(version)
    if not version_key:
        frappe.throw(_("Version id is required."), frappe.MandatoryError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to restore versions for this document."),
            frappe.PermissionError,
        )

    versions = doc.get("versions") or []
    if not versions:
        frappe.throw(
            _("No versions found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    target_version = None
    # Match by child row name first, then by version_label.
    for v in versions:
        if _clean_api_text(v.get("name")) == version_key:
            target_version = v
            break
    if target_version is None:
        for v in versions:
            if _clean_api_text(v.get("version_label")) == version_key:
                target_version = v
                break

    if target_version is None:
        frappe.throw(
            _("Version not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    # Guard against restoring the already-current version
    if target_version.get("is_current"):
        frappe.throw(
            _("Selected version is already current."),
            frappe.ValidationError,
        )

    # Harden: reject restoring a version with a dangerous scan status
    if not is_document_version_scan_safe_for_restore(target_version):
        target_scan_status = _safe_str(_get_value(target_version, "scan_status"), "not_scanned").lower()
        frappe.throw(
            _("Cannot restore a version with scan status '{0}'.").format(target_scan_status),
            frappe.ValidationError,
        )

    # Harden: verify the target version's file still exists before restoring
    target_download_href = _get_value(target_version, "download_href") or _get_value(target_version, "file_url")
    target_file_url = normalize_document_file_url(target_download_href)
    if not target_file_url or not _find_attached_file(doc.name, target_file_url):
        frappe.throw(
            _("File for the selected version is no longer available."),
            frappe.ValidationError,
        )

    try:
        for v in versions:
            v.is_current = 0

        target_version.is_current = 1

        # Sync document top-level fields to the restored version.
        doc.version_label = _clean_api_text(target_version.get("version_label")) or doc.version_label
        doc.file_type = _clean_api_text(target_version.get("file_type")) or doc.file_type
        doc.file_size_label = _clean_api_text(target_version.get("file_size_label")) or doc.file_size_label

        doc.save(ignore_permissions=False)

        frappe.logger().info(
            f"Document version restored: {name} "
            f"version={target_version.get('version_label')} "
            f"version_id={target_version.get('name')} "
            f"user={frappe.session.user} reason={reason}"
        )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("restore_version failed", str(exc))
        frappe.throw(
            _("Unable to restore document version. Please try again later."),
            frappe.ValidationError,
        )

    return {
        "status": "ok",
        "name": doc.name,
        "version_id": target_version.get("name"),
        "version": target_version.get("version_label"),
    }


@frappe.whitelist()
def share_document(
    name: str | None = None,
    recipient: str | None = None,
    expires_at: str | None = None,
    message: str | None = None,
    **kwargs,
) -> dict:
    """
    Share a PKSP Document with a recipient.

    Returns ``{"status": "ok", "share_id": "..."}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to share documents."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    recipient = _clean_api_text(recipient)
    if not recipient:
        frappe.throw(_("Recipient is required."), frappe.MandatoryError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("share"):
        frappe.throw(
            _("You do not have permission to share this document."),
            frappe.PermissionError,
        )

    # Validate recipient is an existing enabled ERPNext User
    user_doc = frappe.db.get_value(
        "User",
        {"name": recipient, "enabled": 1},
        ["name", "email"],
        as_dict=True,
    )
    if not user_doc:
        frappe.throw(_("Recipient must be an existing enabled user."), frappe.ValidationError)

    # Validate optional fields length
    message = _clean_api_text(message)
    if len(message) > 2000:
        frappe.throw(_("Message is too long."), frappe.ValidationError)
    if len(recipient) > 240:
        frappe.throw(_("Recipient is too long."), frappe.ValidationError)

    # Validate expires_at when provided
    expires_at_clean = _clean_api_text(expires_at) or None
    if expires_at_clean:
        try:
            from datetime import date
            expiry_date = date.fromisoformat(expires_at_clean)
            if expiry_date < date.today():
                frappe.throw(_("Expiry date cannot be in the past."), frappe.ValidationError)
        except ValueError:
            frappe.throw(_("Expiry date is invalid."), frappe.ValidationError)

    # Harden: prevent self-sharing
    if recipient == frappe.session.user:
        frappe.throw(_("You cannot share a document with yourself."), frappe.ValidationError)

    # Harden: prevent duplicate active shares and enforce limit
    existing_shares = doc.get("shares") or []
    active_count = 0
    for s in existing_shares:
        if _coerce_bool(_get_value(s, "revoked")):
            continue
        if _get_value(s, "revoked_at"):
            continue
        if _is_share_expired(s):
            continue
        active_count += 1
        if _clean_api_text(_get_value(s, "recipient")) == recipient:
            frappe.throw(
                _("Document is already shared with {0}.").format(recipient),
                frappe.ValidationError,
            )
    if active_count >= SHARE_MAX_PER_DOCUMENT:
        frappe.throw(
            _("Maximum active shares ({0}) reached for this document.").format(SHARE_MAX_PER_DOCUMENT),
            frappe.ValidationError,
        )

    shared_at = frappe.utils.now()

    try:
        doc.append(
            "shares",
            {
                "recipient": recipient,
                "shared_by": frappe.session.user,
                "shared_at": shared_at,
                "expires_at": expires_at_clean,
                "message": message or None,
            },
        )
        doc.save(ignore_permissions=False)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("share_document failed", str(exc))
        frappe.throw(
            _("Unable to share document. Please try again later."),
            frappe.ValidationError,
        )

    shares = doc.get("shares") or []
    created_share = shares[-1] if shares else None

    return {
        "status": "ok",
        "share_id": created_share.name if created_share else None,
    }


@frappe.whitelist()
def revoke_document_share(
    name: str | None = None,
    share_id: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Revoke a previously created share for a PKSP Document.

    Returns ``{"status": "ok"}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to revoke shares."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    share_key = _clean_api_text(share_id)
    if not share_key:
        frappe.throw(_("Share id is required."), frappe.MandatoryError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("share"):
        frappe.throw(
            _("You do not have permission to revoke shares for this document."),
            frappe.PermissionError,
        )

    shares = doc.get("shares") or []
    if not shares:
        frappe.throw(
            _("No shares found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    target_share = None
    for s in shares:
        if _clean_api_text(s.get("name")) == share_key:
            target_share = s
            break

    if target_share is None:
        frappe.throw(
            _("Share not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    if target_share.get("revoked") or target_share.get("revoked_at"):
        frappe.throw(
            _("Share is already revoked."),
            frappe.ValidationError,
        )

    # Harden: reject revoking an already-expired share
    if _is_share_expired(target_share):
        frappe.throw(
            _("Share has already expired and cannot be revoked."),
            frappe.ValidationError,
        )

    # Harden: only the share creator or document owner may revoke
    share_creator = _clean_api_text(target_share.get("shared_by"))
    doc_owner = _clean_api_text(doc.get("current_owner"))
    if frappe.session.user != share_creator and frappe.session.user != doc_owner:
        frappe.throw(
            _("You can only revoke shares you created or shares for documents you own."),
            frappe.PermissionError,
        )

    try:
        target_share.revoked = 1
        target_share.revoked_at = frappe.utils.now()
        target_share.revoked_by = frappe.session.user
        target_share.revoke_reason = reason
        doc.save(ignore_permissions=False)

        frappe.logger().info(
            f"Document share revoked: {name} "
            f"share={share_key} "
            f"user={frappe.session.user}"
        )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("revoke_document_share failed", str(exc))
        frappe.throw(
            _("Unable to revoke document share. Please try again later."),
            frappe.ValidationError,
        )

    return {"status": "ok"}


@frappe.whitelist()
def add_comment(
    name: str | None = None,
    body: str | None = None,
    mentions: list | None = None,
    **kwargs,
) -> dict:
    """
    Add a comment to a PKSP Document.

    Returns ``{"status": "ok", "comment_id": "..."}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to add comments."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    body = _clean_api_text(body)
    if not body:
        frappe.throw(_("Comment body is required."), frappe.MandatoryError)
    if len(body) > 2000:
        frappe.throw(_("Comment body is too long."), frappe.ValidationError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("read"):
        frappe.throw(
            _("You do not have permission to comment on this document."),
            frappe.PermissionError,
        )

    mentions_clean = _clean_comment_mentions(mentions)
    created_at = frappe.utils.now()

    try:
        doc.append(
            "comments",
            {
                "author": frappe.session.user,
                "created_at": created_at,
                "body": body,
                "mentions": json.dumps(mentions_clean, ensure_ascii=False) if mentions_clean else "",
            },
        )
        # Commenting is read-gated above; saving the child row requires a
        # controlled bypass for shared read-only users.
        doc.save(ignore_permissions=True)
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("add_comment failed", str(exc))
        frappe.throw(
            _("Unable to add comment. Please try again later."),
            frappe.ValidationError,
        )

    comments = doc.get("comments") or []
    created_comment = comments[-1] if comments else None

    return {
        "status": "ok",
        "comment_id": created_comment.name if created_comment else None,
    }


@frappe.whitelist()
def resolve_comment(
    name: str | None = None,
    comment_id: str | None = None,
    reason: str | None = None,
    **kwargs,
) -> dict:
    """
    Resolve a comment on a PKSP Document.

    Returns ``{"status": "ok"}`` on success.
    """
    if frappe.session.user == "Guest":
        frappe.throw(
            _("You must be logged in to resolve comments."),
            frappe.PermissionError,
        )

    name = _clean_api_text(name)
    if not name:
        frappe.throw(_("Document name is required."), frappe.MandatoryError)

    comment_key = _clean_api_text(comment_id)
    if not comment_key:
        frappe.throw(_("Comment id is required."), frappe.MandatoryError)

    reason = _clean_api_text(reason)
    if not reason:
        frappe.throw(_("Reason is required."), frappe.MandatoryError)
    if len(reason) > 2000:
        frappe.throw(_("Reason is too long."), frappe.ValidationError)

    try:
        doc = frappe.get_doc("PKSP Document", name)
    except frappe.DoesNotExistError:
        frappe.throw(
            _("Document {0} not found.").format(name),
            frappe.DoesNotExistError,
        )

    if not doc.has_permission("write"):
        frappe.throw(
            _("You do not have permission to resolve comments on this document."),
            frappe.PermissionError,
        )

    comments = doc.get("comments") or []
    if not comments:
        frappe.throw(
            _("No comments found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    target_comment = None
    for c in comments:
        if _clean_api_text(c.get("name")) == comment_key:
            target_comment = c
            break

    if target_comment is None:
        frappe.throw(
            _("Comment not found for document {0}.").format(name),
            frappe.DoesNotExistError,
        )

    if target_comment.get("resolved_at"):
        frappe.throw(
            _("Comment is already resolved."),
            frappe.ValidationError,
        )

    try:
        target_comment.resolved_at = frappe.utils.now()
        target_comment.resolved_by = frappe.session.user
        target_comment.resolve_reason = reason
        doc.save(ignore_permissions=False)

        frappe.logger().info(
            f"Document comment resolved: {name} "
            f"comment={comment_key} "
            f"user={frappe.session.user}"
        )
    except frappe.PermissionError:
        raise
    except Exception as exc:
        frappe.log_error("resolve_comment failed", str(exc))
        frappe.throw(
            _("Unable to resolve comment. Please try again later."),
            frappe.ValidationError,
        )

    return {"status": "ok"}


def _clean_comment_mentions(mentions):
    """Validate and normalize mentions supplied by the API caller."""
    if mentions is None or mentions == "":
        return []

    if isinstance(mentions, (list, tuple)):
        raw_mentions = list(mentions)
    elif isinstance(mentions, str):
        mentions_text = mentions.strip()
        if not mentions_text:
            return []
        if mentions_text.startswith("["):
            try:
                parsed = json.loads(mentions_text)
            except json.JSONDecodeError:
                frappe.throw(
                    _("Mentions must be a JSON list or comma-separated string."),
                    frappe.ValidationError,
                )
            if not isinstance(parsed, list):
                frappe.throw(_("Mentions must be a list."), frappe.ValidationError)
            raw_mentions = parsed
        else:
            raw_mentions = mentions_text.replace("،", ",").split(",")
    else:
        frappe.throw(
            _("Mentions must be a list or comma-separated string."),
            frappe.ValidationError,
        )

    non_empty_mentions = []
    for mention in raw_mentions:
        if not isinstance(mention, str):
            frappe.throw(_("Mention tokens must be text."), frappe.ValidationError)
        safe = _clean_api_text(mention)
        if safe:
            non_empty_mentions.append(safe)

    if len(non_empty_mentions) > COMMENT_MENTION_MAX:
        frappe.throw(_("Too many mentions."), frappe.ValidationError)

    cleaned = []
    seen = set()
    for safe in non_empty_mentions:
        if not COMMENT_MENTION_RE.fullmatch(safe):
            frappe.throw(_("Mention token is invalid."), frappe.ValidationError)
        if safe in seen:
            continue
        seen.add(safe)
        cleaned.append(safe)

    return cleaned


def _resolve_version_row(doc, version_label: str | None) -> dict | None:
    """Find a version row by label, or return the current version."""
    versions = doc.get("versions") or []
    if version_label:
        for v in versions:
            if _clean_api_text(v.get("version_label")) == version_label:
                return v.as_dict() if hasattr(v, "as_dict") else dict(v)
        return None

    for v in versions:
        if v.get("is_current"):
            return v.as_dict() if hasattr(v, "as_dict") else dict(v)

    return versions[-1].as_dict() if versions else None


def _build_verified_file_download_url(
    doc,
    target_version: dict,
    href_field: str,
    missing_message: str,
    disposition: str = "attachment",
) -> str:
    """Return a PKSP document file serve URL only after document and File ownership checks."""
    if not is_document_version_scan_clean(target_version):
        frappe.throw(
            _("File is not available until its scan status is clean."),
            frappe.ValidationError,
        )

    file_url = normalize_document_file_url(target_version.get(href_field) or target_version.get("file_url"))
    if not file_url:
        frappe.throw(_(missing_message), frappe.ValidationError)

    if not _find_attached_file(doc.name, file_url):
        frappe.throw(
            _("File is not available for this document."),
            frappe.PermissionError,
        )

    version_label = _clean_api_text(target_version.get("version_label"))
    safe_disposition = "inline" if disposition.lower() == "inline" else "attachment"
    serve_url = build_document_file_serve_url(doc.name, version_label, safe_disposition)
    if not serve_url:
        frappe.throw(_(missing_message), frappe.ValidationError)

    return serve_url


def _find_attached_file(document_name: str, file_url: str):
    file_names = frappe.get_all(
        "File",
        filters={
            "file_url": file_url,
            "attached_to_doctype": "PKSP Document",
            "attached_to_name": document_name,
        },
        pluck="name",
    )

    for file_name in file_names:
        file_doc = frappe.get_doc("File", file_name)
        if hasattr(file_doc, "is_downloadable"):
            try:
                if file_doc.is_downloadable():
                    return file_doc
            except frappe.PermissionError:
                continue
            continue
        return file_doc

    return None


def _get_uploaded_file():
    if not hasattr(frappe, "request") or frappe.request is None:
        return None
    if not hasattr(frappe.request, "files"):
        return None
    return frappe.request.files.get("file")


def _get_all_uploaded_files():
    """Return all uploaded files from a multipart request."""
    if not hasattr(frappe, "request") or frappe.request is None:
        return []
    if not hasattr(frappe.request, "files"):
        return []
    files = frappe.request.files.getlist("files")
    if not files:
        single = frappe.request.files.get("file")
        if single:
            return [single]
    return files


def _read_uploaded_file(uploaded_file) -> bytes:
    content = uploaded_file.read()
    if isinstance(content, str):
        for encoding in ("latin-1", "cp1252"):
            try:
                return _repair_textified_binary(content.encode(encoding))
            except UnicodeEncodeError:
                continue
        return _repair_textified_binary(content.encode())
    return _repair_textified_binary(content or b"")


def _repair_textified_binary(content: bytes) -> bytes:
    """Undo common UTF-8 re-encoding of single-byte binary upload data."""
    if _has_known_binary_signature(content):
        return content

    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        return content

    for encoding in ("latin-1", "cp1252"):
        try:
            repaired = text.encode(encoding)
        except UnicodeEncodeError:
            continue
        if _has_known_binary_signature(repaired):
            return repaired

    return content


def _has_known_binary_signature(content: bytes) -> bool:
    return (
        content.startswith(b"\x89PNG\r\n\x1a\n")
        or content.startswith(b"\xff\xd8\xff")
        or content.startswith(b"%PDF")
        or content.startswith(b"PK\x03\x04")
    )


def _clean_api_text(value) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _normalize_bulk_document_names(value) -> list[str]:
    if isinstance(value, str):
        cleaned = value.strip()
        if not cleaned:
            raw_names = []
        else:
            try:
                parsed = json.loads(cleaned)
            except json.JSONDecodeError:
                parsed = None
            raw_names = parsed if isinstance(parsed, list) else re.split(r"[,\n]+", cleaned)
    else:
        raw_names = _safe_list(value)

    names = []
    seen = set()
    for raw_name in raw_names:
        name = _clean_api_text(raw_name)
        if not name:
            continue
        if not DOCUMENT_NAME_RE.fullmatch(name):
            frappe.throw(_("Document name is invalid."), frappe.ValidationError)
        if name in seen:
            continue
        seen.add(name)
        names.append(name)
        if len(names) > BULK_DOCUMENT_NAME_MAX:
            frappe.throw(_("Too many documents selected."), frappe.ValidationError)

    return names


def _normalize_export_format(value) -> str:
    export_format = _clean_api_text(value).lower()
    return export_format if export_format in {"csv", "package"} else "csv"


def _read_export_file_content(file_doc) -> bytes | None:
    if not file_doc:
        return None

    # Prefer reading the file directly in binary mode. Frappe's ``get_content``
    # decodes through a text-encoding fallback, which corrupts binary exports.
    if hasattr(file_doc, "get_full_path"):
        file_path = file_doc.get_full_path()
        if file_path and os.path.exists(file_path):
            with open(file_path, "rb") as handle:
                return handle.read()

    if hasattr(file_doc, "get_content"):
        content = file_doc.get_content()
        if isinstance(content, str):
            return content.encode()
        return content or None

    return None


def _safe_zip_name(value) -> str:
    cleaned = _clean_api_text(value)
    cleaned = cleaned.replace("\\", "_").replace("/", "_")
    cleaned = re.sub(r"[\x00-\x1f\x7f]+", "_", cleaned)
    cleaned = cleaned.strip(". ")
    return cleaned[:120] or "file"


def _normalize_bulk_tags(value, allow_empty: bool = False) -> list[str]:
    tags = []
    seen = set()
    for raw_tag in parse_tags(value):
        tag = _clean_api_text(raw_tag)
        if not tag:
            continue
        if len(tag) > CREATE_METADATA_MAX_TAG_LENGTH:
            frappe.throw(_("Document tags are too long."), frappe.ValidationError)
        if tag in seen:
            continue
        seen.add(tag)
        tags.append(tag)
        if len(tags) > CREATE_METADATA_MAX_TAGS:
            frappe.throw(_("Document tags are too long."), frappe.ValidationError)

    if not allow_empty and not tags:
        frappe.throw(_("At least one tag is required."), frappe.MandatoryError)

    return tags


def _normalize_retention_date(value) -> str | None:
    raw = _clean_api_text(value)
    if not raw:
        return None

    normalized = raw.translate(DATE_DIGIT_TRANSLATION)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", normalized):
        frappe.throw(_("Retention date is invalid."), frappe.ValidationError)

    try:
        frappe.utils.getdate(normalized)
    except Exception:
        frappe.throw(_("Retention date is invalid."), frappe.ValidationError)

    return normalized


def _coerce_metadata(metadata):
    if isinstance(metadata, str):
        try:
            return json.loads(metadata)
        except json.JSONDecodeError:
            return None
    return metadata
