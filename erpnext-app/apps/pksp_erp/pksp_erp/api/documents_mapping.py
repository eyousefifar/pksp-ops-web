"""
PKSP Documents read-model mapping helpers.

These functions are intentionally isolated from Frappe imports so they can be
unit-tested outside a full bench environment.
"""

from __future__ import annotations

import json
import re

from typing import Any
from urllib.parse import quote, unquote


CATEGORY_CHOICES = ["contract", "technical", "financial", "meeting", "correspondence", "policy"]
FINAL_STATUS_CHOICES = ["draft", "in_review", "final", "obsolete"]
ARCHIVE_STATE_CHOICES = ["active", "semi_active", "inactive", "legal_hold"]
SCAN_STATUS_CHOICES = ["not_scanned", "pending", "clean", "quarantined", "failed"]
OCR_STATUS_CHOICES = ["disabled", "not_requested", "pending", "ready", "failed", "manual_required"]
COEDITING_STATUS_CHOICES = ["versioned_upload", "not_configured", "available", "active_session", "locked", "unsupported_file"]

CAMEL_TO_SNAKE_FILTERS = {
    "archiveState": "archive_state",
    "retentionFrom": "retention_from",
    "retentionTo": "retention_to",
    "sortBy": "sort_by",
    "sortDir": "sort_dir",
}

SNAKE_TO_CAMEL_FILTERS = {v: k for k, v in CAMEL_TO_SNAKE_FILTERS.items()}

DOCUMENTS_LIST_FILTER_KEYS = {
    "query",
    "category",
    "archive_state",
    "owner",
    "folder",
    "tag",
    "classification",
    "retention_from",
    "retention_to",
    "sort_by",
    "sort_dir",
}

SORT_FIELD_MAP = {
    "name": "name",
    "title": "title",
    "category": "category",
    "owner": "current_owner",
    "version": "version_label",
    "finalStatus": "final_status",
    "archiveState": "archive_state",
    "retentionAt": "retention_at",
    "updatedAt": "updated_at",
}

CREATE_METADATA_SHORT_FIELDS = [
    "title",
    "owner",
    "department",
    "project",
    "folder",
    "classification",
    "related_record",
]
CREATE_METADATA_MAX_TEXT_LENGTH = 240
CREATE_METADATA_MAX_LONG_TEXT_LENGTH = 2000
CREATE_METADATA_MAX_TAGS = 20
CREATE_METADATA_MAX_TAG_LENGTH = 50
UPDATE_METADATA_ALLOWED_KEYS = {
    "title",
    "category",
    "owner",
    "current_owner",
    "department",
    "project",
    "folder",
    "classification",
    "tags",
    "tagsText",
    "description",
    "related_record",
    "relatedRecord",
    "impact_note",
    "impactNote",
}
DOCUMENT_MAX_UPLOAD_BYTES = 25 * 1024 * 1024
DOCUMENT_ALLOWED_UPLOAD_EXTENSIONS = {"pdf", "doc", "docx", "xls", "xlsx", "png", "jpg", "jpeg"}
DOCUMENT_PREVIEW_EXTENSIONS = {"pdf", "png", "jpg", "jpeg"}
DOCUMENT_FILE_URL_PREFIXES = ("/private/files/", "/files/")
FRAPPE_FILE_DOWNLOAD_METHOD = "/api/method/frappe.handler.download_file"
SERVE_DOCUMENT_FILE_METHOD = "/api/method/pksp_erp.api.documents.serve_document_file"
COMMENT_MENTION_MAX = 20
COMMENT_MENTION_RE = re.compile(r"^[A-Za-z0-9._-]{2,80}$")


def _coerce_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, int):
        return bool(value)
    if isinstance(value, str):
        return value.lower() in ("1", "true", "yes", "on")
    return False


def _safe_str(value: Any, default: str = "") -> str:
    if value is None:
        return default
    return str(value)


def _clean_text(value: Any) -> str:
    return _safe_str(value).strip()


def _get_value(record: Any, key: str, default: Any = None) -> Any:
    if isinstance(record, dict):
        return record.get(key, default)
    return getattr(record, key, default)


def _safe_list(value: Any) -> list:
    if isinstance(value, list):
        return value
    if isinstance(value, tuple):
        return list(value)
    return []


def parse_tags(tags_value: Any) -> list[str]:
    """Parse tags from comma-separated string or list, handling Persian comma too."""
    if isinstance(tags_value, list):
        return [str(t).strip() for t in tags_value if t is not None and str(t).strip()]
    if isinstance(tags_value, str):
        normalized = tags_value.replace("،", ",").replace("\n", ",")
        return [t.strip() for t in normalized.split(",") if t.strip()]
    return []


def build_create_document_fields(metadata: dict | None) -> dict:
    """Normalize and validate a create_document payload.

    Returns ``{"status": "ok", "doc": {...}}`` on success and
    ``{"status": "error", "message": "..."}`` on validation failure.
    The returned ``doc`` dict is an allowlisted Frappe document payload.
    """
    if not isinstance(metadata, dict):
        return {"status": "error", "message": "Document metadata is required."}

    title = _clean_text(metadata.get("title"))
    category = _clean_text(metadata.get("category"))
    owner = _clean_text(metadata.get("owner") or metadata.get("current_owner"))
    department = _clean_text(metadata.get("department"))
    folder = _clean_text(metadata.get("folder"))
    classification = _clean_text(metadata.get("classification"))
    description = _clean_text(metadata.get("description"))
    project = _clean_text(metadata.get("project")) or None
    related_record = _clean_text(metadata.get("related_record") or metadata.get("relatedRecord")) or None
    impact_note = _clean_text(metadata.get("impact_note") or metadata.get("impactNote"))
    final_status = _clean_text(metadata.get("final_status") or metadata.get("finalStatus") or "draft")
    archive_state = _clean_text(metadata.get("archive_state") or metadata.get("archiveState") or "active")
    tags = parse_tags(metadata.get("tags") or metadata.get("tagsText"))

    if not title:
        return {"status": "error", "message": "Title is required."}
    if category not in CATEGORY_CHOICES:
        return {"status": "error", "message": "Category is invalid."}
    if not owner:
        return {"status": "error", "message": "Owner is required."}
    if not department:
        return {"status": "error", "message": "Department is required."}
    if not folder:
        return {"status": "error", "message": "Folder is required."}
    if not classification:
        return {"status": "error", "message": "Classification is required."}
    if final_status != "draft":
        return {"status": "error", "message": "Created documents must start as draft."}
    if archive_state != "active":
        return {"status": "error", "message": "Created documents must start as active."}

    short_values = [title, owner, department, project, folder, classification, related_record]
    if any(value and len(value) > CREATE_METADATA_MAX_TEXT_LENGTH for value in short_values):
        return {"status": "error", "message": "Metadata text fields are too long."}
    if len(description) > CREATE_METADATA_MAX_LONG_TEXT_LENGTH or len(impact_note) > CREATE_METADATA_MAX_LONG_TEXT_LENGTH:
        return {"status": "error", "message": "Metadata long text fields are too long."}
    if len(tags) > CREATE_METADATA_MAX_TAGS or any(len(tag) > CREATE_METADATA_MAX_TAG_LENGTH for tag in tags):
        return {"status": "error", "message": "Document tags are too long."}

    return {
        "status": "ok",
        "doc": {
            "doctype": "PKSP Document",
            "naming_series": "DOC-.####",
            "title": title,
            "category": category,
            "current_owner": owner,
            "department": department,
            "project": project,
            "folder": folder,
            "classification": classification,
            "tags": ", ".join(tags),
            "description": description,
            "related_record": related_record,
            "impact_note": impact_note,
            "final_status": "draft",
            "archive_state": "active",
        },
    }


def validate_update_metadata_fields(metadata: dict | None) -> dict:
    """Normalize and validate an update_metadata payload.

    Returns ``{"status": "ok", "fields": {...}}`` on success and
    ``{"status": "error", "message": "..."}`` on validation failure.
    The returned ``fields`` dict contains only the allowlisted fields
    that may be updated on an existing document.
    """
    if not isinstance(metadata, dict):
        return {"status": "error", "message": "Document metadata is required."}

    unsafe_keys = sorted(set(metadata.keys()) - UPDATE_METADATA_ALLOWED_KEYS)
    if unsafe_keys:
        return {"status": "error", "message": "Metadata contains fields that cannot be updated."}

    title = _clean_text(metadata.get("title"))
    category = _clean_text(metadata.get("category"))
    owner = _clean_text(metadata.get("owner") or metadata.get("current_owner"))
    department = _clean_text(metadata.get("department"))
    folder = _clean_text(metadata.get("folder"))
    classification = _clean_text(metadata.get("classification"))
    description = _clean_text(metadata.get("description"))
    project = _clean_text(metadata.get("project")) or None
    related_record = _clean_text(metadata.get("related_record") or metadata.get("relatedRecord")) or None
    impact_note = _clean_text(metadata.get("impact_note") or metadata.get("impactNote"))
    tags = parse_tags(metadata.get("tags") or metadata.get("tagsText"))

    if not title:
        return {"status": "error", "message": "Title is required."}
    if category not in CATEGORY_CHOICES:
        return {"status": "error", "message": "Category is invalid."}
    if not owner:
        return {"status": "error", "message": "Owner is required."}
    if not department:
        return {"status": "error", "message": "Department is required."}
    if not folder:
        return {"status": "error", "message": "Folder is required."}
    if not classification:
        return {"status": "error", "message": "Classification is required."}

    short_values = [title, owner, department, project, folder, classification, related_record]
    if any(value and len(value) > CREATE_METADATA_MAX_TEXT_LENGTH for value in short_values):
        return {"status": "error", "message": "Metadata text fields are too long."}
    if len(description) > CREATE_METADATA_MAX_LONG_TEXT_LENGTH or len(impact_note) > CREATE_METADATA_MAX_LONG_TEXT_LENGTH:
        return {"status": "error", "message": "Metadata long text fields are too long."}
    if len(tags) > CREATE_METADATA_MAX_TAGS or any(len(tag) > CREATE_METADATA_MAX_TAG_LENGTH for tag in tags):
        return {"status": "error", "message": "Document tags are too long."}

    return {
        "status": "ok",
        "fields": {
            "title": title,
            "category": category,
            "current_owner": owner,
            "department": department,
            "project": project,
            "folder": folder,
            "classification": classification,
            "tags": ", ".join(tags),
            "description": description,
            "related_record": related_record,
            "impact_note": impact_note,
        },
    }


def validate_upload_file_metadata(file_name: Any, file_size: int) -> dict:
    """Validate upload file metadata without importing Frappe."""
    safe_name = normalize_upload_file_name(file_name)
    if not safe_name:
        return {"status": "error", "message": "File is required."}
    if file_size <= 0:
        return {"status": "error", "message": "Uploaded file is empty."}
    if file_size > DOCUMENT_MAX_UPLOAD_BYTES:
        return {"status": "error", "message": "Uploaded file exceeds the 25 MB limit."}

    extension = file_extension(safe_name)
    if extension not in DOCUMENT_ALLOWED_UPLOAD_EXTENSIONS:
        return {"status": "error", "message": "Uploaded file type is not allowed."}

    return {
        "status": "ok",
        "file_name": safe_name,
        "extension": extension,
        "file_type": extension.upper(),
        "file_size_label": format_file_size(file_size),
        "can_preview": extension in DOCUMENT_PREVIEW_EXTENSIONS,
    }


def normalize_upload_file_name(file_name: Any) -> str:
    """Return a safe leaf filename for local MVP storage."""
    name = _clean_text(file_name).replace("\\", "/").split("/")[-1].strip()
    if not name or len(name) > 140 or re.search(r"[\x00-\x1f\x7f]", name):
        return ""
    if name in {".", ".."}:
        return ""
    return name


def file_extension(file_name: str) -> str:
    if "." not in file_name:
        return ""
    return file_name.rsplit(".", 1)[-1].lower()


def format_file_size(size_bytes: int) -> str:
    if size_bytes < 1024:
        return f"{size_bytes} B"
    if size_bytes < 1024 * 1024:
        return f"{size_bytes / 1024:.1f} KB"
    return f"{size_bytes / (1024 * 1024):.1f} MB"


def next_version_label(versions: list[Any] | None) -> str:
    """Return the next vN.0 label from existing child rows."""
    max_major = 0
    for version in versions or []:
        label = _safe_str(_get_value(version, "version_label"))
        match = re.fullmatch(r"v(\d+)(?:\.\d+)?", label)
        if match:
            max_major = max(max_major, int(match.group(1)))
    return f"v{max_major + 1}.0"


def build_uploaded_version_response(version: Any) -> dict:
    return {
        "name": _safe_str(_get_value(version, "name") or _get_value(version, "version_label")),
        "version": _safe_str(_get_value(version, "version_label")),
        "is_current": _coerce_bool(_get_value(version, "is_current")),
        "file_name": _safe_str(_get_value(version, "file_name")),
        "uploaded_at": _safe_str(_get_value(version, "uploaded_at")),
    }


def normalize_document_file_url(file_url: Any) -> str:
    """Normalize an ERPNext local File URL and reject external/unsafe paths."""
    raw_url = _clean_text(file_url)
    if not raw_url or raw_url.startswith(("http://", "https://", "//")):
        return ""
    if "?" in raw_url or "#" in raw_url or "\\" in raw_url:
        return ""

    decoded_url = unquote(raw_url)
    if re.search(r"[\x00-\x1f\x7f]", decoded_url):
        return ""
    if not decoded_url.startswith(DOCUMENT_FILE_URL_PREFIXES):
        return ""
    if any(part == ".." for part in decoded_url.split("/")):
        return ""

    return decoded_url


def build_frappe_file_download_url(file_url: Any) -> str:
    normalized_url = normalize_document_file_url(file_url)
    if not normalized_url:
        return ""
    return f"{FRAPPE_FILE_DOWNLOAD_METHOD}?file_url={quote(normalized_url, safe='')}"


def build_document_file_serve_url(name: str, version: str, disposition: str = "attachment") -> str:
    safe_disposition = disposition if disposition.lower() == "inline" else "attachment"
    return (
        f"{SERVE_DOCUMENT_FILE_METHOD}?"
        f"name={quote(name, safe='')}&"
        f"version={quote(version, safe='')}&"
        f"disposition={quote(safe_disposition, safe='')}"
    )


def is_document_version_scan_clean(version: Any) -> bool:
    return _safe_str(_get_value(version, "scan_status")).lower() == "clean"


def is_document_version_scan_safe_for_restore(version: Any) -> bool:
    """Return False if a version's scan status blocks restore (quarantined or failed)."""
    status = _safe_str(_get_value(version, "scan_status"), "not_scanned").lower()
    return status not in ("quarantined", "failed")


def normalize_filter_keys(filters: dict) -> dict:
    """Convert camelCase filter keys to snake_case. Keeps existing snake_case."""
    out = {}
    for k, v in filters.items():
        if v is None:
            continue
        out[CAMEL_TO_SNAKE_FILTERS.get(k, k)] = v
    return out


def normalize_documents_list_filters(filters: dict) -> dict:
    """Normalize and allowlist list filters from Frappe/Next request input."""
    normalized = normalize_filter_keys(filters)
    return {k: v for k, v in normalized.items() if k in DOCUMENTS_LIST_FILTER_KEYS}


def remap_filters_to_camel(filters: dict) -> dict:
    """Convert snake_case filter keys back to camelCase for the frontend."""
    out = {}
    for k, v in filters.items():
        if v is None:
            continue
        out[SNAKE_TO_CAMEL_FILTERS.get(k, k)] = v
    return out


def map_sort_field(sort_by: str | None, sort_dir: str | None) -> str | None:
    """Map frontend sort field to DB field. Returns None for unmapped sort_by."""
    if not sort_by:
        return None
    db_field = SORT_FIELD_MAP.get(sort_by)
    if not db_field:
        return None
    direction = "asc" if sort_dir and sort_dir.lower() == "asc" else "desc"
    return f"{db_field} {direction}"


def normalize_response_sort(sort_by: str | None, sort_dir: str | None) -> dict:
    """Return safe sort filter values for the frontend response.

    - If ``sort_by`` is not in ``SORT_FIELD_MAP``, omit both keys.
    - If ``sort_by`` is valid and ``sort_dir`` is invalid or missing,
      default to ``"desc"`` to match ``map_sort_field``.
    - If ``sort_dir`` is ``"asc"`` (case-insensitive), preserve it.
    """
    if not sort_by or sort_by not in SORT_FIELD_MAP:
        return {}
    safe_dir = "asc" if sort_dir and sort_dir.lower() == "asc" else "desc"
    return {"sortBy": sort_by, "sortDir": safe_dir}


def _has_downloadable_version(doc: dict) -> bool:
    """Check if the document has at least one version with a download href."""
    versions = _safe_list(doc.get("versions"))
    for version in versions:
        if _get_value(version, "download_href") or _get_value(version, "file_url"):
            return True
    return False


def _has_previous_version(doc: dict) -> bool:
    """Check if the document has at least one non-current version."""
    versions = _safe_list(doc.get("versions"))
    for version in versions:
        if not _coerce_bool(_get_value(version, "is_current")):
            return True
    return False


def _is_share_expired(share: Any) -> bool:
    """Check if a share has passed its expiry date."""
    expires_at = _get_value(share, "expires_at")
    if not expires_at:
        return False
    try:
        from datetime import date
        if isinstance(expires_at, str):
            expires_date = date.fromisoformat(expires_at.split("T")[0])
        else:
            expires_date = expires_at
        return expires_date < date.today()
    except Exception:
        return True


def _has_active_shares(doc: dict) -> bool:
    """Check if the document has at least one non-revoked, non-expired share."""
    shares = _safe_list(doc.get("shares"))
    for share in shares:
        if _coerce_bool(_get_value(share, "revoked")):
            continue
        if _get_value(share, "revoked_at"):
            continue
        if _is_share_expired(share):
            continue
        return True
    return False


def _has_unresolved_comments(doc: dict) -> bool:
    """Check if the document has at least one unresolved comment row."""
    comments = _safe_list(doc.get("comments"))
    for comment in comments:
        if not _get_value(comment, "resolved_at"):
            return True
    return False


def build_list_capabilities(doc: dict, user: str | None = None, can_write: bool = False, can_export: bool = False) -> dict:
    """Build capability booleans for a document in list view."""
    can_download = _has_downloadable_version(doc)
    archive_state = _safe_str(doc.get("archive_state") or doc.get("archiveState"), "active")
    can_change_archive_state = can_write and archive_state != "legal_hold"
    return {
        "canDownload": can_download,
        "canExport": can_export,
        "canChangeArchiveState": can_change_archive_state,
        "canUpdateTags": can_write,
    }


def build_detail_capabilities(
    doc: dict,
    user: str | None = None,
    can_write: bool = False,
    can_share: bool = False,
    can_comment: bool = False,
    can_export: bool = False,
) -> dict:
    """Build capability booleans for a document in detail view."""
    can_download = _has_downloadable_version(doc)
    can_restore_version = can_write and _has_previous_version(doc)
    can_revoke_share = can_share and _has_active_shares(doc)
    can_resolve_comment = can_write and _has_unresolved_comments(doc)
    archive_state = _safe_str(doc.get("archive_state"), "active")
    can_request_retention_disposal = (
        can_write
        and archive_state == "inactive"
        and archive_state != "legal_hold"
    )
    return {
        "canUploadVersion": can_write,
        "canDownload": can_download,
        "canExport": can_export,
        "canEditMetadata": can_write,
        "canChangeArchiveState": can_write,
        "canChangeFinalStatus": can_write,
        "canRestoreVersion": can_restore_version,
        "canShareDocument": can_share,
        "canRevokeDocumentShare": can_revoke_share,
        "canCommentDocument": can_comment,
        "canResolveDocumentComment": can_resolve_comment,
        "canRequestOcr": False,
        "canApplyDigitalStamp": False,
        "canReverseDigitalStamp": False,
        "canRequestRetentionDisposal": can_request_retention_disposal,
    }


def build_default_ocr() -> dict:
    return {
        "status": "disabled",
        "textExcerpt": None,
        "language": None,
        "confidence": None,
        "updatedAt": None,
    }


def build_default_co_editing() -> dict:
    return {
        "status": "versioned_upload",
        "provider": None,
        "sessionId": None,
        "activeEditors": [],
        "lockedBy": None,
        "lockedAt": None,
        "launchHref": None,
        "message": None,
    }


def build_editable_metadata_fields(can_edit: bool) -> dict:
    return {
        "title": can_edit,
        "category": can_edit,
        "owner": can_edit,
        "department": can_edit,
        "project": can_edit,
        "folder": can_edit,
        "classification": can_edit,
        "tags": can_edit,
        "description": can_edit,
        "relatedRecord": can_edit,
        "impactNote": can_edit,
    }


def map_version_to_response(version: dict) -> dict:
    """Map a single PKSP Document Version row to the frontend read model."""
    return {
        "id": _safe_str(version.get("name"), _safe_str(version.get("version_label"), "")),
        "version": _safe_str(version.get("version_label"), ""),
        "fileName": _safe_str(version.get("file_name"), ""),
        "fileType": _safe_str(version.get("file_type"), ""),
        "fileSizeLabel": _safe_str(version.get("file_size_label"), ""),
        "author": _safe_str(version.get("author"), ""),
        "uploadedAt": _safe_str(version.get("uploaded_at"), ""),
        "comment": _safe_str(version.get("comment"), ""),
        "isCurrent": _coerce_bool(version.get("is_current")),
        "scanStatus": _safe_str(version.get("scan_status"), "not_scanned"),
        "previewHref": version.get("preview_href") or None,
        "downloadHref": version.get("download_href") or None,
    }


def map_versions_to_response(versions: list[dict] | None) -> list[dict]:
    if not versions:
        return []
    return [map_version_to_response(v) for v in versions]


def map_share_to_response(share: dict) -> dict:
    """Map a single PKSP Document Share row to the frontend read model."""
    return {
        "id": _safe_str(share.get("name"), ""),
        "recipient": _safe_str(share.get("recipient"), ""),
        "sharedBy": _safe_str(share.get("shared_by"), ""),
        "sharedAt": _safe_str(share.get("shared_at"), ""),
        "expiresAt": share.get("expires_at") or None,
        "message": share.get("message") or None,
    }


def map_shares_to_response(shares: list[dict] | None) -> list[dict]:
    """Map active (non-revoked, non-expired) PKSP Document Share rows to the frontend read model."""
    if not shares:
        return []
    return [
        map_share_to_response(s)
        for s in shares
        if not _coerce_bool(_get_value(s, "revoked"))
        and not _get_value(s, "revoked_at")
        and not _is_share_expired(s)
    ]


def parse_comment_mentions(mentions_value: Any) -> list[str]:
    """Parse persisted comment mentions without raising on malformed data."""
    if mentions_value is None:
        return []
    if isinstance(mentions_value, (list, tuple)):
        raw_mentions = list(mentions_value)
    elif isinstance(mentions_value, str):
        text = mentions_value.strip()
        if not text:
            return []
        if text.startswith("["):
            try:
                parsed = json.loads(text)
            except (TypeError, json.JSONDecodeError):
                return []
            if not isinstance(parsed, list):
                return []
            raw_mentions = parsed
        else:
            raw_mentions = text.replace("،", ",").split(",")
    else:
        return []

    mentions: list[str] = []
    seen: set[str] = set()
    for mention in raw_mentions:
        if not isinstance(mention, str):
            continue
        safe = mention.strip()
        if not safe or not COMMENT_MENTION_RE.fullmatch(safe):
            continue
        if safe in seen:
            continue
        seen.add(safe)
        mentions.append(safe)
        if len(mentions) >= COMMENT_MENTION_MAX:
            break
    return mentions


def map_comment_to_response(comment: dict) -> dict:
    """Map a single PKSP Document Comment row to the frontend read model."""
    return {
        "id": _safe_str(_get_value(comment, "name"), ""),
        "author": _safe_str(_get_value(comment, "author"), ""),
        "createdAt": _safe_str(_get_value(comment, "created_at"), ""),
        "body": _safe_str(_get_value(comment, "body"), ""),
        "mentions": parse_comment_mentions(_get_value(comment, "mentions")),
        "resolvedAt": _get_value(comment, "resolved_at") or None,
        "resolvedBy": _get_value(comment, "resolved_by") or None,
        "resolveReason": _get_value(comment, "resolve_reason") or None,
    }


def map_comments_to_response(comments: list[dict] | None) -> list[dict]:
    """Map PKSP Document Comment rows to the frontend read model."""
    if not comments:
        return []
    return [map_comment_to_response(c) for c in comments]


def current_version_row(versions: list[Any] | None) -> Any:
    for version in versions or []:
        if _coerce_bool(_get_value(version, "is_current")):
            return version
    return (versions or [])[-1] if versions else {}


def map_document_to_list_item(doc: dict, can_write: bool | None = None, can_export: bool | None = None) -> dict:
    """Map a PKSP Document to the list read model expected by the frontend."""
    versions = _safe_list(doc.get("versions"))
    current_version = current_version_row(versions)
    version_label = _safe_str(_get_value(current_version, "version_label"), doc.get("version_label", "v0.0"))
    resolved_can_write = _coerce_bool(doc.get("_can_write")) if can_write is None else can_write
    resolved_can_export = _coerce_bool(doc.get("_can_export")) if can_export is None else can_export

    return {
        "name": _safe_str(doc.get("name"), ""),
        "title": _safe_str(doc.get("title"), ""),
        "category": _safe_str(doc.get("category"), "contract"),
        "owner": _safe_str(doc.get("current_owner") or doc.get("owner"), ""),
        "department": _safe_str(doc.get("department"), ""),
        "project": doc.get("project") or None,
        "folder": _safe_str(doc.get("folder"), "/"),
        "classification": _safe_str(doc.get("classification"), ""),
        "tags": parse_tags(doc.get("tags")),
        "finalStatus": _safe_str(doc.get("final_status"), "draft"),
        "archiveState": _safe_str(doc.get("archive_state"), "active"),
        "version": version_label,
        "fileType": _safe_str(doc.get("file_type"), "-"),
        "fileSizeLabel": _safe_str(doc.get("file_size_label"), "-"),
        "updatedAt": _safe_str(doc.get("updated_at") or doc.get("modified"), ""),
        "retentionAt": doc.get("retention_at") or None,
        "href": f"/documents/{_safe_str(doc.get('name'), '')}",
        "capabilities": build_list_capabilities(doc, can_write=resolved_can_write, can_export=resolved_can_export),
    }


def map_document_to_detail(
    doc: dict,
    user: str | None = None,
    can_write: bool = False,
    can_share: bool = False,
    can_comment: bool = False,
    can_export: bool = False,
) -> dict:
    """Map a PKSP Document to the detail read model expected by the frontend."""
    base = map_document_to_list_item(doc, can_write=can_write, can_export=can_export)
    caps = build_detail_capabilities(doc, user, can_write, can_share, can_comment, can_export)
    versions = map_versions_to_response(doc.get("versions"))
    shares = map_shares_to_response(doc.get("shares"))
    comments = map_comments_to_response(doc.get("comments"))

    return {
        **base,
        "description": _safe_str(doc.get("description"), ""),
        "relatedRecord": doc.get("related_record") or None,
        "impactNote": doc.get("impact_note") or None,
        "canUploadVersion": caps["canUploadVersion"],
        "canDownload": caps["canDownload"],
        "canEditMetadata": caps["canEditMetadata"],
        "canChangeArchiveState": caps["canChangeArchiveState"],
        "canChangeFinalStatus": caps["canChangeFinalStatus"],
        "canRestoreVersion": caps["canRestoreVersion"],
        "canShareDocument": caps["canShareDocument"],
        "canRevokeDocumentShare": caps["canRevokeDocumentShare"],
        "canCommentDocument": caps["canCommentDocument"],
        "canResolveDocumentComment": caps["canResolveDocumentComment"],
        "canRequestOcr": caps["canRequestOcr"],
        "canApplyDigitalStamp": caps["canApplyDigitalStamp"],
        "canReverseDigitalStamp": caps["canReverseDigitalStamp"],
        "canRequestRetentionDisposal": caps["canRequestRetentionDisposal"],
        "editableMetadataFields": build_editable_metadata_fields(caps["canEditMetadata"]),
        "versions": versions,
        "activity": [],
        "workflowHistory": [],
        "shares": shares,
        "comments": comments,
        "ocr": build_default_ocr(),
        "digitalStamps": [],
        "appliedDigitalStamp": None,
        "coEditing": build_default_co_editing(),
    }


def _is_mapped_list_item(doc: dict) -> bool:
    return isinstance(doc.get("capabilities"), dict) and "finalStatus" in doc and "archiveState" in doc


def _list_item(doc: dict) -> dict:
    return doc if _is_mapped_list_item(doc) else map_document_to_list_item(doc)


def _folder_summary_label(path: str) -> str:
    if path == "/":
        return path
    segments = [segment.strip() for segment in path.split("/") if segment.strip()]
    return segments[-1] if segments else path


def _build_folder_summaries(documents: list[dict]) -> list[dict]:
    counts: dict[str, int] = {}
    for doc in documents:
        folder = _safe_str(doc.get("folder"), "").strip()
        if not folder:
            continue
        counts[folder] = counts.get(folder, 0) + 1

    return [
        {
            "path": folder,
            "label": _folder_summary_label(folder),
            "documentCount": count,
        }
        for folder, count in sorted(counts.items(), key=lambda item: item[0])
    ]


def _build_tag_summaries(documents: list[dict]) -> list[dict]:
    counts: dict[str, int] = {}
    for doc in documents:
        for tag in set(parse_tags(doc.get("tags"))):
            counts[tag] = counts.get(tag, 0) + 1

    return [
        {
            "label": tag,
            "documentCount": count,
        }
        for tag, count in sorted(counts.items(), key=lambda item: item[0])
    ]


def _build_classification_summaries(documents: list[dict]) -> list[dict]:
    counts: dict[str, int] = {}
    for doc in documents:
        classification = _safe_str(doc.get("classification"), "").strip()
        if not classification:
            continue
        counts[classification] = counts.get(classification, 0) + 1

    return [
        {
            "id": classification,
            "label": classification,
            "scheme": "subject",
            "documentCount": count,
        }
        for classification, count in sorted(counts.items(), key=lambda item: item[0])
    ]


def build_documents_list_response(
    documents: list[dict],
    filters: dict | None = None,
    generated_at: str | None = None,
    can_batch_upload: bool = False,
) -> dict:
    """Build the top-level response for list_documents."""
    documents_out = [_list_item(doc) for doc in documents]

    return {
        "source": "erpnext",
        "generatedAt": generated_at or "",
        "filters": filters or {},
        "canManageFolders": False,
        "canManageCustomViews": False,
        "canManageClassifications": False,
        "canManageFormTemplates": False,
        "canBatchUpload": can_batch_upload,
        "customViews": [],
        "formTemplates": [],
        "folders": _build_folder_summaries(documents_out),
        "tags": _build_tag_summaries(documents_out),
        "classifications": _build_classification_summaries(documents_out),
        "documents": documents_out,
    }


def build_document_detail_response(
    doc: dict,
    user: str | None = None,
    generated_at: str | None = None,
    can_write: bool = False,
    can_share: bool = False,
    can_comment: bool = False,
    can_export: bool = False,
) -> dict:
    """Build the top-level response for get_document_detail."""
    return {
        "source": "erpnext",
        "generatedAt": generated_at or "",
        "document": map_document_to_detail(doc, user, can_write, can_share, can_comment, can_export),
    }
