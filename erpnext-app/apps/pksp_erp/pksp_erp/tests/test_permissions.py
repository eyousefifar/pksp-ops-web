import sys
import types
import unittest
from contextlib import contextmanager

from pksp_erp import permissions


class Doc(dict):
    pass


@contextmanager
def fake_frappe(user="user@example.com", roles=None):
    previous = sys.modules.get("frappe")

    fake = types.SimpleNamespace()
    fake.session = types.SimpleNamespace(user=user)
    fake.get_roles = lambda current_user=None: list(roles or [])
    fake.db = types.SimpleNamespace(escape=lambda value: "'" + str(value).replace("'", "''") + "'")
    sys.modules["frappe"] = fake

    try:
        yield fake
    finally:
        if previous is None:
            sys.modules.pop("frappe", None)
        else:
            sys.modules["frappe"] = previous


class TestDocumentShareAccess(unittest.TestCase):
    def test_active_share_grants_read_access(self):
        doc = Doc(
            shares=[
                {
                    "recipient": "viewer@example.com",
                    "revoked": 0,
                    "revoked_at": "",
                    "expires_at": "2999-01-01",
                }
            ]
        )

        self.assertTrue(permissions._has_active_share(doc, "viewer@example.com"))

    def test_revoked_share_is_not_active(self):
        doc = Doc(shares=[{"recipient": "viewer@example.com", "revoked": 1}])

        self.assertFalse(permissions._has_active_share(doc, "viewer@example.com"))

    def test_expired_share_is_not_active(self):
        doc = Doc(shares=[{"recipient": "viewer@example.com", "expires_at": "2000-01-01"}])

        self.assertFalse(permissions._has_active_share(doc, "viewer@example.com"))


class TestDocumentPermissionHook(unittest.TestCase):
    def test_manager_bypasses_document_level_checks(self):
        with fake_frappe(user="manager@example.com", roles=["PKSP Document Manager"]):
            allowed = permissions.has_permission(Doc(current_owner="other@example.com"), "write")

        self.assertTrue(allowed)

    def test_owner_has_write_and_export_access(self):
        with fake_frappe(user="owner@example.com", roles=["PKSP Document User"]):
            doc = Doc(current_owner="owner@example.com", final_status="draft")

            self.assertTrue(permissions.has_permission(doc, "write"))
            self.assertTrue(permissions.has_permission(doc, "export"))

    def test_active_share_recipient_has_read_only_access(self):
        doc = Doc(
            current_owner="owner@example.com",
            final_status="draft",
            shares=[{"recipient": "viewer@example.com", "revoked": 0, "expires_at": "2999-01-01"}],
        )

        with fake_frappe(user="viewer@example.com", roles=["PKSP Document User"]):
            self.assertTrue(permissions.has_permission(doc, "read"))
            self.assertFalse(permissions.has_permission(doc, "write"))
            self.assertFalse(permissions.has_permission(doc, "export"))

    def test_unrelated_user_is_denied_private_draft_read(self):
        doc = Doc(current_owner="owner@example.com", final_status="draft", shares=[])

        with fake_frappe(user="other@example.com", roles=["PKSP Document User"]):
            self.assertFalse(permissions.has_permission(doc, "read"))

    def test_non_draft_is_allowed_for_role_permitted_users(self):
        doc = Doc(current_owner="owner@example.com", final_status="final", shares=[])

        with fake_frappe(user="other@example.com", roles=["PKSP Document User"]):
            self.assertTrue(permissions.has_permission(doc, "read"))

    def test_non_owner_is_denied_write_and_share(self):
        doc = Doc(current_owner="owner@example.com", final_status="final", shares=[])

        with fake_frappe(user="other@example.com", roles=["PKSP Document User"]):
            self.assertFalse(permissions.has_permission(doc, "write"))
            self.assertFalse(permissions.has_permission(doc, "share"))


class TestPermissionQueryConditions(unittest.TestCase):
    def test_manager_has_no_extra_query_condition(self):
        with fake_frappe(user="manager@example.com", roles=["System Manager"]):
            condition = permissions.get_permission_query_conditions()

        self.assertIsNone(condition)

    def test_standard_user_query_condition_limits_private_drafts(self):
        with fake_frappe(user="user@example.com", roles=["PKSP Document User"]):
            condition = permissions.get_permission_query_conditions()

        self.assertIn("`tabPKSP Document`.`current_owner` = 'user@example.com'", condition)
        self.assertIn("`tabPKSP Document`.`final_status` != 'draft'", condition)
        self.assertIn("`tabPKSP Document Share`", condition)
        self.assertIn("`tabPKSP Document Share`.`recipient` = 'user@example.com'", condition)


if __name__ == "__main__":
    unittest.main()
