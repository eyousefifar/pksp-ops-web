"""
Unit tests for auth read-model mapping helpers.

These tests require no Frappe bench; they run with stdlib unittest.
"""

import unittest

from pksp_erp.api.auth_mapping import build_current_profile_response, build_module_access


class TestBuildModuleAccess(unittest.TestCase):
    def test_no_roles(self):
        modules = build_module_access([])
        self.assertEqual(len(modules), 5)
        for m in modules:
            self.assertFalse(m["can_read"])

    def test_document_user(self):
        modules = build_module_access(["PKSP Document User"])
        doc_module = next(m for m in modules if m["code"] == "DOC")
        self.assertTrue(doc_module["can_read"])
        corr_module = next(m for m in modules if m["code"] == "CORR")
        self.assertFalse(corr_module["can_read"])

    def test_system_manager(self):
        modules = build_module_access(["System Manager"])
        for m in modules:
            self.assertTrue(m["can_read"])

    def test_mixed_roles(self):
        modules = build_module_access(["PKSP Document User", "PKSP Task User"])
        self.assertTrue(next(m for m in modules if m["code"] == "DOC")["can_read"])
        self.assertTrue(next(m for m in modules if m["code"] == "TASK")["can_read"])
        self.assertFalse(next(m for m in modules if m["code"] == "MEET")["can_read"])

    def test_module_shape(self):
        modules = build_module_access(["System Manager"])
        for m in modules:
            self.assertIn("code", m)
            self.assertIn("label_fa", m)
            self.assertIn("href", m)
            self.assertIn("can_read", m)
            self.assertIsInstance(m["can_read"], bool)


class TestBuildCurrentProfileResponse(unittest.TestCase):
    def test_basic(self):
        resp = build_current_profile_response(
            email="test@example.com",
            full_name="Test User",
            roles=["PKSP Document User"],
        )
        self.assertEqual(resp["email"], "test@example.com")
        self.assertEqual(resp["full_name"], "Test User")
        self.assertEqual(resp["roles"], ["PKSP Document User"])
        self.assertIn("modules", resp)
        self.assertEqual(len(resp["modules"]), 5)

    def test_with_custom_modules(self):
        custom = [{"code": "DOC", "label_fa": "مستندات", "href": "/documents", "can_read": True}]
        resp = build_current_profile_response(
            email="a@b.com",
            full_name="A",
            roles=["R"],
            modules=custom,
        )
        self.assertEqual(resp["modules"], custom)


if __name__ == "__main__":
    unittest.main()
