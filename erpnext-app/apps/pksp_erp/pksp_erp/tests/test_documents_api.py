"""
Smoke tests for the documents API module.

These tests attempt to import the API module. When Frappe is unavailable
(e.g. running outside a bench), they skip gracefully.
"""

import unittest


class TestDocumentsApiImports(unittest.TestCase):
    def test_mapping_module_imports_without_frappe(self):
        """The mapping helpers must always import without Frappe."""
        from pksp_erp.api.documents_mapping import (
            build_document_detail_response,
            build_documents_list_response,
        )

        self.assertTrue(callable(build_documents_list_response))
        self.assertTrue(callable(build_document_detail_response))

    def test_auth_mapping_module_imports_without_frappe(self):
        """The auth mapping helpers must always import without Frappe."""
        from pksp_erp.api.auth_mapping import (
            build_current_profile_response,
            build_module_access,
        )

        self.assertTrue(callable(build_module_access))
        self.assertTrue(callable(build_current_profile_response))

    def test_api_module_import(self):
        """The API module imports frappe at module level; skip if absent."""
        try:
            import frappe  # noqa: F401
        except ImportError:
            self.skipTest("Frappe not available in this environment")

        from pksp_erp.api import documents
        from pksp_erp.api import auth

        self.assertTrue(hasattr(documents, "list_documents"))
        self.assertTrue(hasattr(documents, "get_document_detail"))
        self.assertTrue(hasattr(documents, "create_document"))
        self.assertTrue(hasattr(documents, "upload_version"))
        self.assertTrue(hasattr(documents, "batch_upload"))
        self.assertTrue(hasattr(documents, "update_archive_state"))
        self.assertTrue(hasattr(documents, "request_retention_disposal"))
        self.assertTrue(hasattr(documents, "update_final_status"))
        self.assertTrue(hasattr(documents, "get_download_url"))
        self.assertTrue(hasattr(documents, "get_preview_url"))
        self.assertTrue(hasattr(documents, "serve_document_file"))
        self.assertTrue(hasattr(documents, "record_download_audit"))
        self.assertTrue(hasattr(documents, "export_documents"))
        self.assertTrue(hasattr(documents, "restore_version"))
        self.assertTrue(hasattr(documents, "share_document"))
        self.assertTrue(hasattr(documents, "revoke_document_share"))
        self.assertTrue(hasattr(documents, "add_comment"))
        self.assertTrue(hasattr(documents, "resolve_comment"))
        self.assertTrue(hasattr(documents, "update_metadata"))
        self.assertTrue(hasattr(documents, "bulk_update_tags"))
        self.assertTrue(hasattr(documents, "bulk_update_archive_state"))
        self.assertTrue(callable(documents.list_documents))
        self.assertTrue(callable(documents.get_document_detail))
        self.assertTrue(callable(documents.create_document))
        self.assertTrue(callable(documents.upload_version))
        self.assertTrue(callable(documents.batch_upload))
        self.assertTrue(callable(documents.update_archive_state))
        self.assertTrue(callable(documents.request_retention_disposal))
        self.assertTrue(callable(documents.update_final_status))
        self.assertTrue(callable(documents.get_download_url))
        self.assertTrue(callable(documents.get_preview_url))
        self.assertTrue(callable(documents.serve_document_file))
        self.assertTrue(callable(documents.record_download_audit))
        self.assertTrue(callable(documents.export_documents))
        self.assertTrue(callable(documents.restore_version))
        self.assertTrue(callable(documents.share_document))
        self.assertTrue(callable(documents.revoke_document_share))
        self.assertTrue(callable(documents.add_comment))
        self.assertTrue(callable(documents.resolve_comment))
        self.assertTrue(callable(documents.update_metadata))
        self.assertTrue(callable(documents.bulk_update_tags))
        self.assertTrue(callable(documents.bulk_update_archive_state))
        self.assertTrue(hasattr(auth, "current_profile"))
        self.assertTrue(callable(auth.current_profile))

    def test_export_helpers_exist(self):
        """New export helper functions must be present when Frappe is available."""
        try:
            import frappe  # noqa: F401
        except ImportError:
            self.skipTest("Frappe not available in this environment")

        from pksp_erp.api import documents

        self.assertTrue(hasattr(documents, "_build_export_orm_filters"))
        self.assertTrue(hasattr(documents, "_export_documents_csv"))
        self.assertTrue(hasattr(documents, "_export_documents_package"))
        self.assertTrue(callable(documents._build_export_orm_filters))
        self.assertTrue(callable(documents._export_documents_csv))
        self.assertTrue(callable(documents._export_documents_package))

    def test_read_uploaded_file_preserves_binary_string_payloads(self):
        """Binary content textified by the request layer must round-trip."""
        try:
            import frappe  # noqa: F401
        except ImportError:
            self.skipTest("Frappe not available in this environment")

        from pksp_erp.api import documents

        class UploadedFile:
            def __init__(self, payload):
                self.payload = payload

            def read(self):
                return self.payload

        png_signature = b"\x89PNG\r\n\x1a\n"

        self.assertEqual(documents._read_uploaded_file(UploadedFile(png_signature)), png_signature)
        self.assertEqual(documents._read_uploaded_file(UploadedFile("\x89PNG\r\n\x1a\n")), png_signature)
        self.assertEqual(documents._read_uploaded_file(UploadedFile("\u2030PNG\r\n\x1a\n")), png_signature)
        self.assertEqual(documents._read_uploaded_file(UploadedFile(b"\xe2\x80\xb0PNG\r\n\x1a\n")), png_signature)


class TestPermissionHooks(unittest.TestCase):
    def test_permissions_module_imports_without_frappe(self):
        """The permission hooks module must import without Frappe."""
        from pksp_erp.permissions import (
            get_permission_query_conditions,
            has_permission,
            _is_manager,
            _has_active_share,
        )

        self.assertTrue(callable(get_permission_query_conditions))
        self.assertTrue(callable(has_permission))
        self.assertTrue(callable(_is_manager))
        self.assertTrue(callable(_has_active_share))

    def test_permission_hooks_exist_when_frappe_available(self):
        """Permission hook functions must be importable when Frappe is available."""
        try:
            import frappe  # noqa: F401
        except ImportError:
            self.skipTest("Frappe not available in this environment")

        from pksp_erp import permissions

        self.assertTrue(hasattr(permissions, "get_permission_query_conditions"))
        self.assertTrue(hasattr(permissions, "has_permission"))
        self.assertTrue(callable(permissions.get_permission_query_conditions))
        self.assertTrue(callable(permissions.has_permission))


if __name__ == "__main__":
    unittest.main()
