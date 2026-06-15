"""
Unit tests for documents read-model mapping helpers.

These tests require no Frappe bench; they run with stdlib unittest.
"""

import unittest

from pksp_erp.api.documents_mapping import (
    build_document_file_serve_url,
    build_frappe_file_download_url,
    build_uploaded_version_response,
    build_create_document_fields,
    build_default_co_editing,
    build_default_ocr,
    build_detail_capabilities,
    build_document_detail_response,
    build_documents_list_response,
    build_editable_metadata_fields,
    build_list_capabilities,
    is_document_version_scan_clean,
    is_document_version_scan_safe_for_restore,
    map_comment_to_response,
    map_comments_to_response,
    map_document_to_detail,
    map_document_to_list_item,
    map_share_to_response,
    map_shares_to_response,
    map_sort_field,
    map_version_to_response,
    map_versions_to_response,
    next_version_label,
    normalize_document_file_url,
    normalize_documents_list_filters,
    normalize_filter_keys,
    normalize_response_sort,
    parse_comment_mentions,
    parse_tags,
    remap_filters_to_camel,
    validate_upload_file_metadata,
    validate_update_metadata_fields,
    _has_previous_version,
)


class TestParseTags(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(parse_tags(None), [])
        self.assertEqual(parse_tags(""), [])
        self.assertEqual(parse_tags([]), [])

    def test_string(self):
        self.assertEqual(parse_tags("a, b, c"), ["a", "b", "c"])
        self.assertEqual(parse_tags("  x  ,  y  "), ["x", "y"])

    def test_list(self):
        self.assertEqual(parse_tags(["a", "b"]), ["a", "b"])
        self.assertEqual(parse_tags([" a ", None, " b "]), ["a", "b"])

    def test_persian_comma(self):
        self.assertEqual(parse_tags("تگ۱، تگ۲"), ["تگ۱", "تگ۲"])
        self.assertEqual(parse_tags("a،b، c"), ["a", "b", "c"])
        self.assertEqual(parse_tags("a, b، c"), ["a", "b", "c"])

    def test_newline(self):
        self.assertEqual(parse_tags("a\nb، c"), ["a", "b", "c"])


class TestBuildCreateDocumentFields(unittest.TestCase):
    def test_valid_payload_is_allowlisted_for_frappe_insert(self):
        result = build_create_document_fields({
            "title": "سند آزمون",
            "category": "meeting",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "project": "",
            "folder": "/e2e",
            "classification": "internal",
            "tags": ["نمونه", "تست"],
            "description": "توضیح",
            "related_record": "REL-1",
            "impact_note": "اثر",
            "final_status": "draft",
            "archive_state": "active",
            "ignore_permissions": True,
            "doctype": "User",
        })

        self.assertEqual(result["status"], "ok")
        doc = result["doc"]
        self.assertEqual(doc["doctype"], "PKSP Document")
        self.assertEqual(doc["naming_series"], "DOC-.####")
        self.assertEqual(doc["title"], "سند آزمون")
        self.assertEqual(doc["category"], "meeting")
        self.assertEqual(doc["current_owner"], "pksp.e2e@example.com")
        self.assertIsNone(doc["project"])
        self.assertEqual(doc["tags"], "نمونه, تست")
        self.assertEqual(doc["final_status"], "draft")
        self.assertEqual(doc["archive_state"], "active")
        self.assertNotIn("ignore_permissions", doc)

    def test_accepts_camel_case_optional_fields(self):
        result = build_create_document_fields({
            "title": "سند آزمون",
            "category": "policy",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
            "tagsText": "الف، ب",
            "description": "",
            "relatedRecord": "REL-2",
            "impactNote": "اثر",
        })

        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["doc"]["tags"], "الف, ب")
        self.assertEqual(result["doc"]["related_record"], "REL-2")
        self.assertEqual(result["doc"]["impact_note"], "اثر")

    def test_rejects_invalid_category(self):
        result = build_create_document_fields({
            "title": "سند آزمون",
            "category": "unsafe",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
        })

        self.assertEqual(result["status"], "error")
        self.assertIn("Category", result["message"])

    def test_rejects_non_default_lifecycle_state_on_create(self):
        base = {
            "title": "سند آزمون",
            "category": "meeting",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
        }

        self.assertEqual(
            build_create_document_fields({**base, "final_status": "final"})["status"],
            "error",
        )
        self.assertEqual(
            build_create_document_fields({**base, "archive_state": "legal_hold"})["status"],
            "error",
        )


class TestValidateUpdateMetadataFields(unittest.TestCase):
    def test_valid_payload(self):
        result = validate_update_metadata_fields({
            "title": "Updated Title",
            "category": "technical",
            "owner": "pksp.e2e@example.com",
            "department": "Engineering",
            "project": "PRJ-1",
            "folder": "/docs",
            "classification": "internal",
            "tags": ["tag1", "tag2"],
            "description": "Updated description",
            "relatedRecord": "REC-1",
            "impactNote": "Updated impact",
        })

        self.assertEqual(result["status"], "ok")
        fields = result["fields"]
        self.assertEqual(fields["title"], "Updated Title")
        self.assertEqual(fields["category"], "technical")
        self.assertEqual(fields["current_owner"], "pksp.e2e@example.com")
        self.assertEqual(fields["department"], "Engineering")
        self.assertEqual(fields["project"], "PRJ-1")
        self.assertEqual(fields["folder"], "/docs")
        self.assertEqual(fields["classification"], "internal")
        self.assertEqual(fields["tags"], "tag1, tag2")
        self.assertEqual(fields["description"], "Updated description")
        self.assertEqual(fields["related_record"], "REC-1")
        self.assertEqual(fields["impact_note"], "Updated impact")

    def test_accepts_camel_case_optional_fields(self):
        result = validate_update_metadata_fields({
            "title": "Title",
            "category": "policy",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
            "tagsText": "الف، ب",
            "description": "Desc",
            "relatedRecord": "REL-2",
            "impactNote": "اثر",
        })

        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["fields"]["tags"], "الف, ب")
        self.assertEqual(result["fields"]["related_record"], "REL-2")
        self.assertEqual(result["fields"]["impact_note"], "اثر")

    def test_rejects_invalid_category(self):
        result = validate_update_metadata_fields({
            "title": "Title",
            "category": "unsafe",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
            "description": "Desc",
        })

        self.assertEqual(result["status"], "error")
        self.assertIn("Category", result["message"])

    def test_rejects_missing_required_fields(self):
        result = validate_update_metadata_fields({
            "title": "Title",
            "category": "meeting",
        })

        self.assertEqual(result["status"], "error")

    def test_rejects_lifecycle_fields_on_update(self):
        result = validate_update_metadata_fields({
            "title": "Title",
            "category": "meeting",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
            "description": "Desc",
            "final_status": "final",
        })

        self.assertEqual(result["status"], "error")
        self.assertIn("cannot be updated", result["message"])

    def test_rejects_command_and_child_fields_on_update(self):
        base = {
            "title": "Title",
            "category": "meeting",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
            "description": "Desc",
        }

        self.assertEqual(
            validate_update_metadata_fields({**base, "ignore_permissions": True})["status"],
            "error",
        )
        self.assertEqual(
            validate_update_metadata_fields({**base, "versions": []})["status"],
            "error",
        )

    def test_rejects_overlong_fields(self):
        base = {
            "title": "Title",
            "category": "meeting",
            "owner": "pksp.e2e@example.com",
            "department": "IT",
            "folder": "/",
            "classification": "internal",
            "description": "Desc",
        }

        long_value = "x" * 241
        self.assertEqual(
            validate_update_metadata_fields({**base, "title": long_value})["status"],
            "error",
        )
        self.assertEqual(
            validate_update_metadata_fields({**base, "description": "x" * 2001})["status"],
            "error",
        )


class TestUploadVersionHelpers(unittest.TestCase):
    def test_valid_upload_metadata(self):
        result = validate_upload_file_metadata("../scan.pdf", 1536)

        self.assertEqual(result["status"], "ok")
        self.assertEqual(result["file_name"], "scan.pdf")
        self.assertEqual(result["extension"], "pdf")
        self.assertEqual(result["file_type"], "PDF")
        self.assertEqual(result["file_size_label"], "1.5 KB")
        self.assertTrue(result["can_preview"])

    def test_rejects_unsafe_or_disallowed_uploads(self):
        self.assertEqual(validate_upload_file_metadata("", 10)["status"], "error")
        self.assertEqual(validate_upload_file_metadata("empty.pdf", 0)["status"], "error")
        self.assertEqual(validate_upload_file_metadata("large.pdf", 25 * 1024 * 1024 + 1)["status"], "error")
        self.assertEqual(validate_upload_file_metadata("script.exe", 10)["status"], "error")

    def test_next_version_label_uses_existing_max_label(self):
        self.assertEqual(next_version_label([]), "v1.0")
        self.assertEqual(
            next_version_label([
                {"version_label": "v1.0"},
                {"version_label": "v3.0"},
                {"version_label": "legacy"},
            ]),
            "v4.0",
        )

    def test_uploaded_version_response_shape(self):
        response = build_uploaded_version_response({
            "name": "row-1",
            "version_label": "v2.0",
            "is_current": 1,
            "file_name": "scan.pdf",
            "uploaded_at": "2026-06-06 10:00:00",
        })

        self.assertEqual(response["name"], "row-1")
        self.assertEqual(response["version"], "v2.0")
        self.assertTrue(response["is_current"])
        self.assertEqual(response["file_name"], "scan.pdf")

    def test_normalizes_safe_document_file_urls(self):
        self.assertEqual(normalize_document_file_url("/private/files/scan.pdf"), "/private/files/scan.pdf")
        self.assertEqual(normalize_document_file_url("/files/public.pdf"), "/files/public.pdf")
        self.assertEqual(normalize_document_file_url("/private/files/%D8%B3%D9%86%D8%AF.pdf"), "/private/files/سند.pdf")

    def test_rejects_unsafe_document_file_urls(self):
        unsafe_urls = [
            "",
            "https://erp.example.com/private/files/scan.pdf",
            "//evil.example.com/private/files/scan.pdf",
            "/api/method/frappe.handler.download_file?file_url=/private/files/scan.pdf",
            "/private/files/../secret.pdf",
            "/private/files/%2e%2e/secret.pdf",
            "/private/files\\scan.pdf",
        ]

        for unsafe_url in unsafe_urls:
            self.assertEqual(normalize_document_file_url(unsafe_url), "")

    def test_builds_frappe_file_download_method_url(self):
        self.assertEqual(
            build_frappe_file_download_url("/private/files/scan.pdf"),
            "/api/method/frappe.handler.download_file?file_url=%2Fprivate%2Ffiles%2Fscan.pdf",
        )
        self.assertEqual(build_frappe_file_download_url("https://evil.example.com/file.pdf"), "")

    def test_builds_document_file_serve_url(self):
        self.assertEqual(
            build_document_file_serve_url("DOC-0001", "v1.0"),
            "/api/method/pksp_erp.api.documents.serve_document_file?name=DOC-0001&version=v1.0&disposition=attachment",
        )
        self.assertEqual(
            build_document_file_serve_url("DOC-0002", "v2.0", "inline"),
            "/api/method/pksp_erp.api.documents.serve_document_file?name=DOC-0002&version=v2.0&disposition=inline",
        )
        self.assertEqual(
            build_document_file_serve_url("DOC-0003", "v1.0", "unknown"),
            "/api/method/pksp_erp.api.documents.serve_document_file?name=DOC-0003&version=v1.0&disposition=attachment",
        )

    def test_scan_clean_helper_accepts_dict_and_object_rows(self):
        class Row:
            scan_status = "clean"

        self.assertTrue(is_document_version_scan_clean({"scan_status": "clean"}))
        self.assertTrue(is_document_version_scan_clean(Row()))
        self.assertFalse(is_document_version_scan_clean({"scan_status": "not_scanned"}))

    def test_scan_safe_for_restore_allows_clean_and_pending(self):
        self.assertTrue(is_document_version_scan_safe_for_restore({"scan_status": "clean"}))
        self.assertTrue(is_document_version_scan_safe_for_restore({"scan_status": "pending"}))
        self.assertTrue(is_document_version_scan_safe_for_restore({"scan_status": "not_scanned"}))

    def test_scan_safe_for_restore_blocks_quarantined_and_failed(self):
        self.assertFalse(is_document_version_scan_safe_for_restore({"scan_status": "quarantined"}))
        self.assertFalse(is_document_version_scan_safe_for_restore({"scan_status": "failed"}))

    def test_scan_safe_for_restore_defaults_to_true_for_missing_status(self):
        self.assertTrue(is_document_version_scan_safe_for_restore({}))


class TestNormalizeFilterKeys(unittest.TestCase):
    def test_camel_case_to_snake_case(self):
        self.assertEqual(
            normalize_filter_keys({"archiveState": "active", "sortBy": "title"}),
            {"archive_state": "active", "sort_by": "title"},
        )

    def test_snake_case_preserved(self):
        self.assertEqual(
            normalize_filter_keys({"archive_state": "inactive", "category": "contract"}),
            {"archive_state": "inactive", "category": "contract"},
        )

    def test_mixed(self):
        self.assertEqual(
            normalize_filter_keys({"archiveState": "active", "retention_from": "2026-01-01"}),
            {"archive_state": "active", "retention_from": "2026-01-01"},
        )

    def test_none_values_ignored(self):
        self.assertEqual(
            normalize_filter_keys({"archiveState": None, "sortBy": "title"}),
            {"sort_by": "title"},
        )

    def test_unknown_keys_preserved(self):
        self.assertEqual(
            normalize_filter_keys({"customField": "value"}),
            {"customField": "value"},
        )


class TestNormalizeDocumentsListFilters(unittest.TestCase):
    def test_frappe_command_keys_are_omitted(self):
        self.assertEqual(
            normalize_documents_list_filters({
                "cmd": "pksp_erp.api.documents.list_documents",
                "query": "پمپ",
                "archiveState": "active",
            }),
            {"query": "پمپ", "archive_state": "active"},
        )

    def test_unknown_keys_are_omitted(self):
        self.assertEqual(
            normalize_documents_list_filters({"query": "قرارداد", "unexpected": "value"}),
            {"query": "قرارداد"},
        )


class TestRemapFiltersToCamel(unittest.TestCase):
    def test_snake_to_camel(self):
        self.assertEqual(
            remap_filters_to_camel({"archive_state": "active", "sort_by": "title"}),
            {"archiveState": "active", "sortBy": "title"},
        )

    def test_unmapped_keys_preserved(self):
        self.assertEqual(
            remap_filters_to_camel({"category": "contract"}),
            {"category": "contract"},
        )


class TestMapSortField(unittest.TestCase):
    def test_valid_fields(self):
        self.assertEqual(map_sort_field("title", "asc"), "title asc")
        self.assertEqual(map_sort_field("owner", "desc"), "current_owner desc")
        self.assertEqual(map_sort_field("finalStatus", "asc"), "final_status asc")

    def test_default_direction(self):
        self.assertEqual(map_sort_field("name", None), "name desc")
        self.assertEqual(map_sort_field("updatedAt", ""), "updated_at desc")

    def test_invalid_field_returns_none(self):
        self.assertIsNone(map_sort_field("injected_sql", "asc"))
        self.assertIsNone(map_sort_field("drop table", "desc"))
        self.assertIsNone(map_sort_field("", "asc"))
        self.assertIsNone(map_sort_field(None, "asc"))


class TestNormalizeResponseSort(unittest.TestCase):
    def test_invalid_sort_by_omitted(self):
        self.assertEqual(normalize_response_sort("injected_sql", "asc"), {})
        self.assertEqual(normalize_response_sort("unknown", "desc"), {})
        self.assertEqual(normalize_response_sort("", "asc"), {})
        self.assertEqual(normalize_response_sort(None, "asc"), {})

    def test_valid_sort_by_invalid_dir_defaults_desc(self):
        self.assertEqual(
            normalize_response_sort("title", "invalid"),
            {"sortBy": "title", "sortDir": "desc"},
        )
        self.assertEqual(
            normalize_response_sort("updatedAt", None),
            {"sortBy": "updatedAt", "sortDir": "desc"},
        )
        self.assertEqual(
            normalize_response_sort("owner", ""),
            {"sortBy": "owner", "sortDir": "desc"},
        )

    def test_valid_sort_by_asc_preserved(self):
        self.assertEqual(
            normalize_response_sort("title", "asc"),
            {"sortBy": "title", "sortDir": "asc"},
        )
        self.assertEqual(
            normalize_response_sort("finalStatus", "ASC"),
            {"sortBy": "finalStatus", "sortDir": "asc"},
        )


class TestListCapabilities(unittest.TestCase):
    def test_defaults_all_false(self):
        caps = build_list_capabilities({})
        self.assertIn("canDownload", caps)
        self.assertIn("canExport", caps)
        self.assertIn("canChangeArchiveState", caps)
        self.assertIn("canUpdateTags", caps)
        self.assertFalse(caps["canDownload"])
        self.assertFalse(caps["canExport"])
        self.assertFalse(caps["canChangeArchiveState"])
        self.assertFalse(caps["canUpdateTags"])

    def test_legal_hold_still_false(self):
        caps = build_list_capabilities({"archive_state": "legal_hold"}, can_write=True)
        self.assertFalse(caps["canChangeArchiveState"])

    def test_can_download_when_version_has_href(self):
        caps = build_list_capabilities({"versions": [{"download_href": "/file/1"}]})
        self.assertTrue(caps["canDownload"])

    def test_write_enables_archive_and_tags(self):
        caps = build_list_capabilities({}, can_write=True)
        self.assertFalse(caps["canExport"])
        self.assertTrue(caps["canChangeArchiveState"])
        self.assertTrue(caps["canUpdateTags"])

    def test_mapped_legal_hold_still_false(self):
        caps = build_list_capabilities({"archiveState": "legal_hold"}, can_write=True)
        self.assertFalse(caps["canChangeArchiveState"])

    def test_write_without_download_href_still_false_for_download(self):
        caps = build_list_capabilities({}, can_write=True)
        self.assertFalse(caps["canDownload"])
        self.assertFalse(caps["canExport"])

    def test_can_export_when_enabled(self):
        caps = build_list_capabilities({}, can_export=True)
        self.assertTrue(caps["canExport"])
        self.assertFalse(caps["canDownload"])


class TestDetailCapabilities(unittest.TestCase):
    def test_defaults_all_false(self):
        caps = build_detail_capabilities({})
        self.assertFalse(caps["canUploadVersion"])
        self.assertFalse(caps["canDownload"])
        self.assertFalse(caps["canEditMetadata"])
        self.assertFalse(caps["canChangeArchiveState"])
        self.assertFalse(caps["canChangeFinalStatus"])
        self.assertFalse(caps["canRestoreVersion"])
        self.assertFalse(caps["canShareDocument"])
        self.assertFalse(caps["canRevokeDocumentShare"])
        self.assertFalse(caps["canCommentDocument"])
        self.assertFalse(caps["canResolveDocumentComment"])
        self.assertFalse(caps["canRequestOcr"])
        self.assertFalse(caps["canApplyDigitalStamp"])
        self.assertFalse(caps["canReverseDigitalStamp"])
        self.assertFalse(caps["canRequestRetentionDisposal"])

    def test_final_status_write_caps_still_false_when_no_write(self):
        caps = build_detail_capabilities({"final_status": "final"})
        self.assertFalse(caps["canEditMetadata"])
        self.assertFalse(caps["canChangeArchiveState"])
        self.assertFalse(caps["canChangeFinalStatus"])

    def test_versions_without_href_cannot_download(self):
        caps = build_detail_capabilities({"versions": [{"name": "v1"}]})
        self.assertFalse(caps["canDownload"])
        self.assertFalse(caps["canRestoreVersion"])

    def test_can_download_when_version_has_href(self):
        caps = build_detail_capabilities({"versions": [{"download_href": "/file/1"}]})
        self.assertTrue(caps["canDownload"])

    def test_upload_enabled_when_document_is_writable(self):
        caps = build_detail_capabilities({}, can_write=True)
        self.assertTrue(caps["canUploadVersion"])
        self.assertFalse(caps["canDownload"])
        self.assertTrue(caps["canEditMetadata"])
        self.assertTrue(caps["canChangeArchiveState"])
        self.assertTrue(caps["canChangeFinalStatus"])

    def test_can_restore_version_when_writable_and_previous_version_exists(self):
        caps = build_detail_capabilities(
            {
                "versions": [
                    {"version_label": "v1.0", "download_href": "/file/1", "is_current": 0},
                    {"version_label": "v2.0", "download_href": "/file/2", "is_current": 1},
                ]
            },
            can_write=True,
        )
        self.assertTrue(caps["canRestoreVersion"])

    def test_cannot_restore_version_when_no_previous_version(self):
        caps = build_detail_capabilities(
            {
                "versions": [
                    {"version_label": "v1.0", "download_href": "/file/1", "is_current": 1},
                ]
            },
            can_write=True,
        )
        self.assertFalse(caps["canRestoreVersion"])

    def test_cannot_restore_version_when_not_writable(self):
        caps = build_detail_capabilities(
            {
                "versions": [
                    {"version_label": "v1.0", "download_href": "/file/1", "is_current": 0},
                    {"version_label": "v2.0", "download_href": "/file/2", "is_current": 1},
                ]
            },
            can_write=False,
        )
        self.assertFalse(caps["canRestoreVersion"])

    def test_can_share_when_can_share_true(self):
        caps = build_detail_capabilities({}, can_share=True)
        self.assertTrue(caps["canShareDocument"])
        self.assertFalse(caps["canRevokeDocumentShare"])

    def test_cannot_share_when_can_share_false(self):
        caps = build_detail_capabilities({}, can_share=False)
        self.assertFalse(caps["canShareDocument"])
        self.assertFalse(caps["canRevokeDocumentShare"])

    def test_can_share_false_even_when_can_write_true(self):
        caps = build_detail_capabilities({}, can_write=True, can_share=False)
        self.assertTrue(caps["canUploadVersion"])
        self.assertFalse(caps["canShareDocument"])
        self.assertFalse(caps["canRevokeDocumentShare"])

    def test_can_revoke_share_when_can_share_true_and_active_share_exists(self):
        caps = build_detail_capabilities(
            {"shares": [{"recipient": "a@b.com", "shared_by": "admin"}]},
            can_share=True,
        )
        self.assertTrue(caps["canShareDocument"])
        self.assertTrue(caps["canRevokeDocumentShare"])

    def test_cannot_revoke_share_when_all_shares_revoked(self):
        caps = build_detail_capabilities(
            {"shares": [{"recipient": "a@b.com", "shared_by": "admin", "revoked_at": "2026-06-01T10:00:00"}]},
            can_share=True,
        )
        self.assertTrue(caps["canShareDocument"])
        self.assertFalse(caps["canRevokeDocumentShare"])

    def test_cannot_revoke_share_when_all_shares_revoked_by_check(self):
        caps = build_detail_capabilities(
            {"shares": [{"recipient": "a@b.com", "shared_by": "admin", "revoked": 1}]},
            can_share=True,
        )
        self.assertTrue(caps["canShareDocument"])
        self.assertFalse(caps["canRevokeDocumentShare"])

    def test_can_revoke_share_when_revoked_check_is_string_zero(self):
        caps = build_detail_capabilities(
            {"shares": [{"recipient": "a@b.com", "shared_by": "admin", "revoked": "0"}]},
            can_share=True,
        )
        self.assertTrue(caps["canRevokeDocumentShare"])

    def test_can_comment_with_read_capability_without_write(self):
        caps = build_detail_capabilities({}, can_write=False, can_comment=True)
        self.assertTrue(caps["canCommentDocument"])
        self.assertFalse(caps["canResolveDocumentComment"])

    def test_cannot_comment_without_read_capability(self):
        caps = build_detail_capabilities({}, can_write=True, can_comment=False)
        self.assertFalse(caps["canCommentDocument"])

    def test_can_resolve_comment_when_writable_and_unresolved_comment_exists(self):
        caps = build_detail_capabilities(
            {"comments": [{"name": "comment-1", "resolved_at": None}]},
            can_write=True,
            can_comment=True,
        )
        self.assertTrue(caps["canResolveDocumentComment"])

    def test_cannot_resolve_comment_when_not_writable(self):
        caps = build_detail_capabilities(
            {"comments": [{"name": "comment-1", "resolved_at": None}]},
            can_write=False,
            can_comment=True,
        )
        self.assertFalse(caps["canResolveDocumentComment"])

    def test_cannot_resolve_comment_when_all_comments_resolved(self):
        caps = build_detail_capabilities(
            {"comments": [{"name": "comment-1", "resolved_at": "2026-06-06T10:00:00"}]},
            can_write=True,
            can_comment=True,
        )
        self.assertFalse(caps["canResolveDocumentComment"])

    def test_can_request_retention_disposal_when_writable_and_inactive(self):
        caps = build_detail_capabilities(
            {"archive_state": "inactive"},
            can_write=True,
        )
        self.assertTrue(caps["canRequestRetentionDisposal"])

    def test_cannot_request_retention_disposal_when_not_writable(self):
        caps = build_detail_capabilities(
            {"archive_state": "inactive"},
            can_write=False,
        )
        self.assertFalse(caps["canRequestRetentionDisposal"])

    def test_cannot_request_retention_disposal_when_not_inactive(self):
        caps = build_detail_capabilities(
            {"archive_state": "active"},
            can_write=True,
        )
        self.assertFalse(caps["canRequestRetentionDisposal"])

    def test_cannot_request_retention_disposal_when_legal_hold(self):
        caps = build_detail_capabilities(
            {"archive_state": "legal_hold"},
            can_write=True,
        )
        self.assertFalse(caps["canRequestRetentionDisposal"])

    def test_can_export_when_enabled(self):
        caps = build_detail_capabilities({}, can_export=True)
        self.assertTrue(caps["canExport"])
        self.assertFalse(caps["canDownload"])


class TestHasPreviousVersion(unittest.TestCase):
    def test_no_versions(self):
        self.assertFalse(_has_previous_version({}))

    def test_only_current_version(self):
        self.assertFalse(_has_previous_version({
            "versions": [{"version_label": "v1.0", "is_current": 1, "download_href": "/file/1"}]
        }))

    def test_previous_version_without_href(self):
        self.assertTrue(_has_previous_version({
            "versions": [
                {"version_label": "v1.0", "is_current": 0},
                {"version_label": "v2.0", "is_current": 1, "download_href": "/file/2"},
            ]
        }))

    def test_previous_version_with_href(self):
        self.assertTrue(_has_previous_version({
            "versions": [
                {"version_label": "v1.0", "is_current": 0, "download_href": "/file/1"},
                {"version_label": "v2.0", "is_current": 1, "download_href": "/file/2"},
            ]
        }))


class TestDefaultObjects(unittest.TestCase):
    def test_default_ocr(self):
        ocr = build_default_ocr()
        self.assertEqual(ocr["status"], "disabled")
        self.assertIsNone(ocr["textExcerpt"])
        self.assertIsNone(ocr["confidence"])

    def test_default_co_editing(self):
        ce = build_default_co_editing()
        self.assertEqual(ce["status"], "versioned_upload")
        self.assertIsNone(ce["provider"])
        self.assertEqual(ce["activeEditors"], [])

    def test_editable_metadata_fields(self):
        fields = build_editable_metadata_fields(True)
        self.assertTrue(fields["title"])
        self.assertTrue(fields["project"])
        fields = build_editable_metadata_fields(False)
        self.assertFalse(fields["description"])


class TestMapVersion(unittest.TestCase):
    def test_full(self):
        v = {
            "name": "ver-001",
            "version_label": "v1.0",
            "file_name": "report.pdf",
            "file_type": "PDF",
            "file_size_label": "2.4 MB",
            "author": "admin",
            "uploaded_at": "2026-06-01T10:00:00",
            "comment": "Initial upload",
            "is_current": 1,
            "scan_status": "clean",
            "preview_href": "/preview/1",
            "download_href": "/download/1",
        }
        out = map_version_to_response(v)
        self.assertEqual(out["id"], "ver-001")
        self.assertEqual(out["version"], "v1.0")
        self.assertEqual(out["fileName"], "report.pdf")
        self.assertTrue(out["isCurrent"])
        self.assertEqual(out["scanStatus"], "clean")
        self.assertEqual(out["previewHref"], "/preview/1")
        self.assertEqual(out["downloadHref"], "/download/1")

    def test_defaults(self):
        out = map_version_to_response({})
        self.assertEqual(out["version"], "")
        self.assertEqual(out["scanStatus"], "not_scanned")
        self.assertFalse(out["isCurrent"])


class TestMapShare(unittest.TestCase):
    def test_full(self):
        s = {
            "name": "share-001",
            "recipient": "manager@example.com",
            "shared_by": "admin",
            "shared_at": "2026-06-02T10:30:00",
            "expires_at": "2031-06-02",
            "message": "For review.",
        }
        out = map_share_to_response(s)
        self.assertEqual(out["id"], "share-001")
        self.assertEqual(out["recipient"], "manager@example.com")
        self.assertEqual(out["sharedBy"], "admin")
        self.assertEqual(out["sharedAt"], "2026-06-02T10:30:00")
        self.assertEqual(out["expiresAt"], "2031-06-02")
        self.assertEqual(out["message"], "For review.")

    def test_defaults(self):
        out = map_share_to_response({})
        self.assertEqual(out["id"], "")
        self.assertEqual(out["recipient"], "")
        self.assertIsNone(out["expiresAt"])
        self.assertIsNone(out["message"])

    def test_shares_to_response_filters_revoked(self):
        shares = [
            {"name": "s1", "recipient": "a@b.com", "shared_by": "admin", "revoked_at": "2026-06-01T10:00:00"},
            {"name": "s2", "recipient": "c@d.com", "shared_by": "admin"},
        ]
        out = map_shares_to_response(shares)
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["id"], "s2")

    def test_shares_to_response_filters_revoked_by_check(self):
        shares = [
            {"name": "s1", "recipient": "a@b.com", "shared_by": "admin", "revoked": 1},
            {"name": "s2", "recipient": "c@d.com", "shared_by": "admin", "revoked": "0"},
        ]
        out = map_shares_to_response(shares)
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["id"], "s2")

    def test_shares_to_response_filters_expired(self):
        from datetime import date, timedelta
        past = (date.today() - timedelta(days=1)).isoformat()
        future = (date.today() + timedelta(days=1)).isoformat()
        shares = [
            {"name": "s1", "recipient": "a@b.com", "shared_by": "admin", "expires_at": past},
            {"name": "s2", "recipient": "c@d.com", "shared_by": "admin", "expires_at": future},
            {"name": "s3", "recipient": "e@f.com", "shared_by": "admin"},
        ]
        out = map_shares_to_response(shares)
        self.assertEqual(len(out), 2)
        self.assertEqual(out[0]["id"], "s2")
        self.assertEqual(out[1]["id"], "s3")

    def test_shares_to_response_filters_invalid_expiry(self):
        shares = [
            {"name": "s1", "recipient": "a@b.com", "shared_by": "admin", "expires_at": "not-a-date"},
            {"name": "s2", "recipient": "c@d.com", "shared_by": "admin"},
        ]
        out = map_shares_to_response(shares)
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0]["id"], "s2")

    def test_shares_to_response_empty(self):
        self.assertEqual(map_shares_to_response(None), [])
        self.assertEqual(map_shares_to_response([]), [])


class TestMapComment(unittest.TestCase):
    def test_parse_mentions_accepts_json_list(self):
        self.assertEqual(parse_comment_mentions('["secretariat", "qa.user"]'), ["secretariat", "qa.user"])

    def test_parse_mentions_accepts_list_and_deduplicates(self):
        self.assertEqual(parse_comment_mentions(["qa.user", "qa.user", "dcc"]), ["qa.user", "dcc"])

    def test_parse_mentions_filters_invalid_persisted_values(self):
        self.assertEqual(parse_comment_mentions('["valid_user", "bad/slash", 12, "x"]'), ["valid_user"])
        self.assertEqual(parse_comment_mentions("{bad-json"), [])
        self.assertEqual(parse_comment_mentions({"bad": "shape"}), [])

    def test_parse_mentions_limits_persisted_values(self):
        mentions = [f"user{i}" for i in range(25)]
        self.assertEqual(len(parse_comment_mentions(mentions)), 20)

    def test_full(self):
        c = {
            "name": "COMMENT-001",
            "author": "manager@example.com",
            "created_at": "2026-06-02T10:00:00+03:30",
            "body": "Please check @dcc.",
            "mentions": "dcc, project.manager",
            "resolved_at": "2026-06-02T11:00:00+03:30",
            "resolved_by": "dcc@example.com",
            "resolve_reason": "Checked.",
        }
        out = map_comment_to_response(c)
        self.assertEqual(out["id"], "COMMENT-001")
        self.assertEqual(out["author"], "manager@example.com")
        self.assertEqual(out["createdAt"], "2026-06-02T10:00:00+03:30")
        self.assertEqual(out["body"], "Please check @dcc.")
        self.assertEqual(out["mentions"], ["dcc", "project.manager"])
        self.assertEqual(out["resolvedAt"], "2026-06-02T11:00:00+03:30")
        self.assertEqual(out["resolvedBy"], "dcc@example.com")
        self.assertEqual(out["resolveReason"], "Checked.")

    def test_defaults(self):
        out = map_comment_to_response({})
        self.assertEqual(out["id"], "")
        self.assertEqual(out["author"], "")
        self.assertEqual(out["createdAt"], "")
        self.assertEqual(out["body"], "")
        self.assertEqual(out["mentions"], [])
        self.assertIsNone(out["resolvedAt"])
        self.assertIsNone(out["resolvedBy"])
        self.assertIsNone(out["resolveReason"])

    def test_empty_mentions(self):
        out = map_comment_to_response({"mentions": ""})
        self.assertEqual(out["mentions"], [])

    def test_mentions_with_whitespace(self):
        out = map_comment_to_response({"mentions": "  user1 ,  user2  , "})
        self.assertEqual(out["mentions"], ["user1", "user2"])

    def test_mentions_from_json_storage(self):
        out = map_comment_to_response({"mentions": '["secretariat", "qa.user"]'})
        self.assertEqual(out["mentions"], ["secretariat", "qa.user"])

    def test_comments_to_response_empty(self):
        self.assertEqual(map_comments_to_response(None), [])
        self.assertEqual(map_comments_to_response([]), [])

    def test_comments_to_response_maps_multiple(self):
        comments = [
            {"name": "c1", "author": "a", "created_at": "2026-06-01", "body": "First", "mentions": "u1"},
            {"name": "c2", "author": "b", "created_at": "2026-06-02", "body": "Second", "mentions": ""},
        ]
        out = map_comments_to_response(comments)
        self.assertEqual(len(out), 2)
        self.assertEqual(out[0]["id"], "c1")
        self.assertEqual(out[0]["mentions"], ["u1"])
        self.assertEqual(out[1]["id"], "c2")
        self.assertEqual(out[1]["mentions"], [])


class TestMapDocumentToListItem(unittest.TestCase):
    def test_minimal(self):
        doc = {"name": "DOC-0001", "title": "Test Doc"}
        out = map_document_to_list_item(doc)
        self.assertEqual(out["name"], "DOC-0001")
        self.assertEqual(out["title"], "Test Doc")
        self.assertEqual(out["category"], "contract")
        self.assertEqual(out["archiveState"], "active")
        self.assertEqual(out["href"], "/documents/DOC-0001")
        self.assertEqual(out["tags"], [])

    def test_with_versions(self):
        doc = {
            "name": "DOC-0002",
            "title": "With Version",
            "version_label": "v0.0",
            "versions": [
                {"version_label": "v1.2", "file_name": "x.pdf"}
            ],
        }
        out = map_document_to_list_item(doc)
        self.assertEqual(out["version"], "v1.2")

    def test_tags_parsing(self):
        doc = {"name": "DOC-0003", "title": "T", "tags": "a, b"}
        out = map_document_to_list_item(doc)
        self.assertEqual(out["tags"], ["a", "b"])

    def test_capabilities_read_only(self):
        doc = {"name": "DOC-0004", "title": "Caps", "archive_state": "legal_hold"}
        out = map_document_to_list_item(doc)
        self.assertFalse(out["capabilities"]["canDownload"])
        self.assertFalse(out["capabilities"]["canExport"])
        self.assertFalse(out["capabilities"]["canChangeArchiveState"])
        self.assertFalse(out["capabilities"]["canUpdateTags"])

    def test_capabilities_when_writable(self):
        doc = {"name": "DOC-0005", "title": "Writable", "versions": [{"download_href": "/file/1"}]}
        out = map_document_to_list_item(doc, can_write=True)
        self.assertTrue(out["capabilities"]["canDownload"])
        self.assertFalse(out["capabilities"]["canExport"])
        self.assertTrue(out["capabilities"]["canChangeArchiveState"])
        self.assertTrue(out["capabilities"]["canUpdateTags"])

    def test_capabilities_from_internal_write_marker(self):
        doc = {"name": "DOC-0006", "title": "Writable", "_can_write": 1}
        out = map_document_to_list_item(doc)
        self.assertFalse(out["capabilities"]["canExport"])
        self.assertTrue(out["capabilities"]["canChangeArchiveState"])
        self.assertTrue(out["capabilities"]["canUpdateTags"])

    def test_capabilities_from_internal_export_marker(self):
        doc = {"name": "DOC-0006", "title": "Exportable", "_can_export": 1}
        out = map_document_to_list_item(doc)
        self.assertTrue(out["capabilities"]["canExport"])
        self.assertFalse(out["capabilities"]["canUpdateTags"])

    def test_capabilities_explicit_can_export(self):
        doc = {"name": "DOC-0007", "title": "Explicit Export"}
        out = map_document_to_list_item(doc, can_export=True)
        self.assertTrue(out["capabilities"]["canExport"])


class TestMapDocumentToDetail(unittest.TestCase):
    def test_minimal(self):
        doc = {"name": "DOC-0001", "title": "Detail Test"}
        out = map_document_to_detail(doc)
        self.assertEqual(out["name"], "DOC-0001")
        self.assertEqual(out["description"], "")
        self.assertEqual(out["versions"], [])
        self.assertEqual(out["activity"], [])
        self.assertEqual(out["workflowHistory"], [])
        self.assertEqual(out["shares"], [])
        self.assertEqual(out["comments"], [])
        self.assertEqual(out["digitalStamps"], [])
        self.assertIsNone(out["appliedDigitalStamp"])
        self.assertEqual(out["ocr"]["status"], "disabled")
        self.assertEqual(out["coEditing"]["status"], "versioned_upload")
        self.assertIn("editableMetadataFields", out)

    def test_capabilities_all_false(self):
        doc = {
            "name": "DOC-0002",
            "title": "With Versions",
            "final_status": "final",
            "versions": [
                {"version_label": "v1.0", "file_name": "a.pdf", "is_current": 1},
            ],
        }
        out = map_document_to_detail(doc)
        self.assertEqual(len(out["versions"]), 1)
        self.assertFalse(out["canEditMetadata"])
        self.assertFalse(out["canDownload"])
        self.assertFalse(out["canUploadVersion"])
        self.assertFalse(out["canChangeFinalStatus"])
        self.assertFalse(out["canShareDocument"])
        self.assertFalse(out["canRequestOcr"])
        self.assertFalse(out["canCommentDocument"])

    def test_shares_mapped_in_detail(self):
        doc = {
            "name": "DOC-0003",
            "title": "With Shares",
            "shares": [
                {"name": "s1", "recipient": "a@b.com", "shared_by": "admin", "shared_at": "2026-06-01T10:00:00"},
                {"name": "s2", "recipient": "c@d.com", "shared_by": "admin", "shared_at": "2026-06-02T10:00:00", "revoked_at": "2026-06-03T10:00:00"},
            ],
        }
        out = map_document_to_detail(doc, can_write=True, can_share=True)
        self.assertEqual(len(out["shares"]), 1)
        self.assertEqual(out["shares"][0]["id"], "s1")
        self.assertTrue(out["canShareDocument"])
        self.assertTrue(out["canRevokeDocumentShare"])

    def test_comments_mapped_in_detail_with_capabilities(self):
        doc = {
            "name": "DOC-0004",
            "title": "With Comments",
            "comments": [
                {
                    "name": "comment-1",
                    "author": "manager@example.com",
                    "created_at": "2026-06-06T10:00:00",
                    "body": "Please review.",
                    "mentions": '["secretariat"]',
                }
            ],
        }
        out = map_document_to_detail(doc, can_write=False, can_share=False, can_comment=True)
        self.assertEqual(len(out["comments"]), 1)
        self.assertEqual(out["comments"][0]["id"], "comment-1")
        self.assertEqual(out["comments"][0]["mentions"], ["secretariat"])
        self.assertTrue(out["canCommentDocument"])
        self.assertFalse(out["canResolveDocumentComment"])

    def test_resolve_capability_in_detail_requires_write_and_unresolved_comment(self):
        doc = {
            "name": "DOC-0005",
            "title": "Resolvable Comment",
            "comments": [{"name": "comment-1", "body": "Pending"}],
        }
        out = map_document_to_detail(doc, can_write=True, can_share=False, can_comment=True)
        self.assertTrue(out["canResolveDocumentComment"])

    def test_capabilities_can_export_in_detail(self):
        doc = {"name": "DOC-0006", "title": "Exportable Detail"}
        out = map_document_to_detail(doc, can_export=True)
        self.assertTrue(out["capabilities"]["canExport"])


class TestBuildListResponse(unittest.TestCase):
    def test_empty(self):
        resp = build_documents_list_response([])
        self.assertEqual(resp["source"], "erpnext")
        self.assertEqual(resp["documents"], [])
        self.assertEqual(resp["customViews"], [])
        self.assertEqual(resp["formTemplates"], [])
        self.assertEqual(resp["folders"], [])
        self.assertEqual(resp["tags"], [])
        self.assertEqual(resp["classifications"], [])
        self.assertFalse(resp["canManageFolders"])
        self.assertFalse(resp["canBatchUpload"])

    def test_with_docs(self):
        resp = build_documents_list_response(
            [
                {
                    "name": "DOC-0001",
                    "title": "A",
                    "folder": "جلسات / خرید",
                    "classification": "داخلی",
                    "tags": "خرید, مصوبه",
                    "_can_export": 1,
                }
            ],
            filters={"category": "financial"},
            generated_at="2026-06-01T00:00:00Z",
        )
        self.assertEqual(len(resp["documents"]), 1)
        self.assertEqual(resp["filters"]["category"], "financial")
        self.assertEqual(resp["generatedAt"], "2026-06-01T00:00:00Z")
        self.assertTrue(resp["documents"][0]["capabilities"]["canExport"])
        self.assertEqual(resp["folders"], [{"path": "جلسات / خرید", "label": "خرید", "documentCount": 1}])
        self.assertEqual(
            resp["tags"],
            [{"label": "خرید", "documentCount": 1}, {"label": "مصوبه", "documentCount": 1}],
        )
        self.assertEqual(
            resp["classifications"],
            [{"id": "داخلی", "label": "داخلی", "scheme": "subject", "documentCount": 1}],
        )

    def test_accepts_already_mapped_docs_without_double_mapping(self):
        mapped = map_document_to_list_item(
            {
                "name": "DOC-0002",
                "title": "Mapped",
                "folder": "پروژه‌ها / شرق",
                "classification": "محرمانه",
                "tags": "کیفیت",
                "_can_export": 1,
            }
        )
        resp = build_documents_list_response([mapped])
        self.assertEqual(resp["documents"][0]["finalStatus"], mapped["finalStatus"])
        self.assertTrue(resp["documents"][0]["capabilities"]["canExport"])
        self.assertEqual(resp["folders"][0]["path"], "پروژه‌ها / شرق")
        self.assertEqual(resp["tags"][0]["label"], "کیفیت")

    def test_can_batch_upload_when_enabled(self):
        resp = build_documents_list_response(
            [{"name": "DOC-0001", "title": "A"}],
            can_batch_upload=True,
        )
        self.assertTrue(resp["canBatchUpload"])


class TestBuildDetailResponse(unittest.TestCase):
    def test_structure(self):
        resp = build_document_detail_response(
            doc={"name": "DOC-0001", "title": "D"},
            user="admin@example.com",
            generated_at="2026-06-01T00:00:00Z",
            can_write=True,
            can_comment=True,
        )
        self.assertEqual(resp["source"], "erpnext")
        self.assertEqual(resp["generatedAt"], "2026-06-01T00:00:00Z")
        self.assertIn("document", resp)
        self.assertEqual(resp["document"]["name"], "DOC-0001")
        self.assertTrue(resp["document"]["canUploadVersion"])
        self.assertTrue(resp["document"]["canCommentDocument"])

    def test_can_export_passed_through(self):
        resp = build_document_detail_response(
            doc={"name": "DOC-0001", "title": "D"},
            user="admin@example.com",
            generated_at="2026-06-01T00:00:00Z",
            can_write=False,
            can_export=True,
        )
        self.assertTrue(resp["document"]["capabilities"]["canExport"])


if __name__ == "__main__":
    unittest.main()
