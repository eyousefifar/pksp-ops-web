import sys
import types
import unittest
from contextlib import contextmanager

from pksp_erp.setup import seed_permission_evidence


@contextmanager
def fake_frappe(user="Administrator", roles=None, existing_users=None, existing_docs=None):
    """
    Minimal fake Frappe module for testing seed_permission_evidence helpers
    without a real Frappe site.
    """
    previous = sys.modules.get("frappe")

    fake_db_records = {
        "User": set(existing_users or []),
        "PKSP Document": {},  # title+owner -> name mapping
    }
    fake_docs = existing_docs or {}

    fake = types.SimpleNamespace()
    fake.session = types.SimpleNamespace(user=user)
    fake.get_roles = lambda current_user=None: list(roles or [])
    fake.utils = types.SimpleNamespace(now=lambda: "2026-01-01T00:00:00")

    def _exists(doctype, name):
        if doctype == "User":
            return name in fake_db_records["User"]
        return False

    def _get_value(doctype, filters, fieldname):
        if doctype == "PKSP Document" and isinstance(filters, dict):
            key = (filters.get("title"), filters.get("current_owner"))
            return fake_docs.get(key)
        return None

    fake.db = types.SimpleNamespace(
        exists=_exists,
        get_value=_get_value,
        escape=lambda value: "'" + str(value).replace("'", "''") + "'",
        commit=lambda: None,
    )

    fake_doc_registry = {}
    fake_user_registry = {}

    class FakeDoc:
        def __init__(self, data):
            self._data = dict(data)
            self.roles = []
            self.name = None

        def get(self, key, default=None):
            return self._data.get(key, default)

        def insert(self, ignore_permissions=False):
            if self._data.get("doctype") == "User":
                self.name = self._data["email"]
                fake_user_registry[self.name] = self
                fake_db_records["User"].add(self.name)
            elif self._data.get("doctype") == "PKSP Document":
                self.name = "DOC-" + str(len(fake_doc_registry) + 1).zfill(4)
                fake_doc_registry[self.name] = self
                key = (self._data.get("title"), self._data.get("current_owner"))
                fake_docs[key] = self.name
            return self

        def save(self, ignore_permissions=False):
            pass

        def set(self, field, value):
            self._data[field] = value

        def append(self, field, value):
            if field == "roles":
                self.roles.append(types.SimpleNamespace(role=value["role"]))
            elif field in ("versions", "shares"):
                if field not in self._data:
                    self._data[field] = []
                self._data[field].append(value)

    def _get_doc(arg, name=None):
        if isinstance(arg, dict):
            return FakeDoc(arg)
        # Simulate retrieving an existing doc by doctype and name
        lookup = name if name else arg
        if lookup in fake_user_registry:
            return fake_user_registry[lookup]
        if lookup in fake_doc_registry:
            return fake_doc_registry[lookup]
        raise Exception(f"Document not found: {lookup}")

    fake.get_doc = _get_doc

    sys.modules["frappe"] = fake
    try:
        yield fake
    finally:
        if previous is None:
            sys.modules.pop("frappe", None)
        else:
            sys.modules["frappe"] = previous


class TestEnsureUserValidation(unittest.TestCase):
    def test_missing_password_raises_value_error(self):
        with fake_frappe():
            with self.assertRaises(ValueError) as cm:
                seed_permission_evidence.seed(user_a_password="", user_b_password="x", viewer_password="x", unauth_password="x")
            self.assertIn("Password required", str(cm.exception))

    def test_forbidden_roles_without_removal_flag_raises(self):
        with fake_frappe(existing_users=["user-a@example.com"]) as fake:
            # Simulate an existing user that already has a manager role
            user = fake.get_doc({
                "doctype": "User",
                "email": "user-a@example.com",
                "first_name": "X",
                "last_name": "Y",
            })
            user.insert()
            user.append("roles", {"role": "System Manager"})

            with self.assertRaises(seed_permission_evidence.UnsafeFixtureError) as cm:
                seed_permission_evidence._ensure_user(
                    email="user-a@example.com",
                    password="secret",
                    first_name="User",
                    last_name="A",
                    required_roles={"PKSP Document User"},
                    forbidden_roles={"System Manager", "PKSP Document Manager"},
                    remove_bypass_roles=False,
                )
            self.assertIn("forbidden roles", str(cm.exception).lower())

    def test_forbidden_roles_removed_when_flag_set(self):
        with fake_frappe(existing_users=["user-a@example.com"]) as fake:
            user = fake.get_doc({
                "doctype": "User",
                "email": "user-a@example.com",
                "first_name": "X",
                "last_name": "Y",
            })
            user.insert()
            user.append("roles", {"role": "System Manager"})

            result = seed_permission_evidence._ensure_user(
                email="user-a@example.com",
                password="secret",
                first_name="User",
                last_name="A",
                required_roles={"PKSP Document User"},
                forbidden_roles={"System Manager", "PKSP Document Manager"},
                remove_bypass_roles=True,
            )
            self.assertTrue(
                any("Removed forbidden roles" in a for a in result["actions"]),
                f"Expected removal action in {result['actions']}"
            )


class TestCreateDocumentIdempotency(unittest.TestCase):
    def test_reuses_existing_document_by_title_and_owner(self):
        with fake_frappe() as fake:
            # Pre-seed an existing document
            doc = fake.get_doc({
                "doctype": "PKSP Document",
                "title": "Fixture Private Draft B",
                "current_owner": "user-b@example.com",
                "category": "contract",
            })
            doc.insert()

            result = seed_permission_evidence._create_document(
                title="Fixture Private Draft B",
                owner="user-b@example.com",
                final_status="draft",
            )
            self.assertEqual(result["name"], doc.name)
            self.assertTrue(any("Updated existing" in a for a in result["actions"]))

    def test_updates_existing_document_state_and_child_tables(self):
        with fake_frappe() as fake:
            doc = fake.get_doc({
                "doctype": "PKSP Document",
                "title": "Fixture Editable with Viewer Share",
                "current_owner": "user-b@example.com",
                "category": "contract",
                "final_status": "final",
                "shares": [{"recipient": "stale@example.com"}],
            })
            doc.insert()

            result = seed_permission_evidence._create_document(
                title="Fixture Editable with Viewer Share",
                owner="user-b@example.com",
                final_status="draft",
                shares=[{"recipient": "viewer@example.com", "revoked": 0}],
            )

            self.assertEqual(result["name"], doc.name)
            self.assertEqual(doc.final_status, "draft")
            self.assertEqual(doc._data["shares"], [{"recipient": "viewer@example.com", "revoked": 0}])

    def test_creates_new_document_when_none_exists(self):
        with fake_frappe():
            result = seed_permission_evidence._create_document(
                title="Fixture Archivable",
                owner="user-b@example.com",
                final_status="final",
            )
            self.assertTrue(result["name"].startswith("DOC-"))
            self.assertTrue(any("Created document" in a for a in result["actions"]))


class TestSeedResultStructure(unittest.TestCase):
    def test_seed_returns_expected_document_keys(self):
        with fake_frappe():
            result = seed_permission_evidence.seed(
                user_a_password="pass-a",
                user_b_password="pass-b",
                viewer_password="pass-v",
                unauth_password="pass-u",
            )
            self.assertEqual(result["status"], "ok")
            self.assertIn("fixture_doc_private_b", result["documents"])
            self.assertIn("fixture_doc_shared_b", result["documents"])
            self.assertIn("fixture_doc_revoke", result["documents"])
            self.assertIn("fixture_doc_editable", result["documents"])
            self.assertIn("fixture_doc_archivable", result["documents"])
            self.assertIn("fixture_doc_bulk_mixed", result["documents"])
            self.assertIn("operator_export", result)

    def test_operator_export_matches_document_names(self):
        with fake_frappe():
            result = seed_permission_evidence.seed(
                user_a_password="pass-a",
                user_b_password="pass-b",
                viewer_password="pass-v",
                unauth_password="pass-u",
            )
            export = result["operator_export"]
            docs = result["documents"]
            self.assertEqual(export["PKSP_PERMISSION_FIXTURE_DOC_PRIVATE_B"], docs["fixture_doc_private_b"])
            self.assertEqual(export["PKSP_PERMISSION_FIXTURE_DOC_SHARED_B"], docs["fixture_doc_shared_b"])
            self.assertEqual(export["PKSP_PERMISSION_FIXTURE_DOC_REVOKE"], docs["fixture_doc_revoke"])
            self.assertEqual(export["PKSP_PERMISSION_FIXTURE_DOC_EDITABLE"], docs["fixture_doc_editable"])
            self.assertEqual(export["PKSP_PERMISSION_FIXTURE_DOC_ARCHIVABLE"], docs["fixture_doc_archivable"])
            self.assertEqual(export["PKSP_PERMISSION_FIXTURE_DOC_BULK_MIXED"], docs["fixture_doc_bulk_mixed"])

    def test_bulk_mixed_contains_three_comma_separated_names(self):
        with fake_frappe():
            result = seed_permission_evidence.seed(
                user_a_password="pass-a",
                user_b_password="pass-b",
                viewer_password="pass-v",
                unauth_password="pass-u",
            )
            bulk = result["documents"]["fixture_doc_bulk_mixed"]
            names = bulk.split(",")
            self.assertEqual(len(names), 3)
            self.assertTrue(all(n.startswith("DOC-") for n in names))

    def test_unauth_user_has_no_pksp_role(self):
        with fake_frappe():
            result = seed_permission_evidence.seed(
                user_a_password="pass-a",
                user_b_password="pass-b",
                viewer_password="pass-v",
                unauth_password="pass-u",
            )
            unauth = result["users"]["unauth"]
            self.assertEqual(unauth["roles"], [])

    def test_unauth_existing_document_role_requires_explicit_removal(self):
        with fake_frappe(existing_users=["unauth@example.com"]) as fake:
            user = fake.get_doc({
                "doctype": "User",
                "email": "unauth@example.com",
                "first_name": "Unauthorized",
                "last_name": "User",
            })
            user.insert()
            user.append("roles", {"role": "PKSP Document User"})

            with self.assertRaises(seed_permission_evidence.UnsafeFixtureError):
                seed_permission_evidence._ensure_user(
                    email="unauth@example.com",
                    password="secret",
                    first_name="Unauthorized",
                    last_name="User",
                    required_roles=set(),
                    forbidden_roles={"System Manager", "PKSP Document Manager", "PKSP Document User"},
                    remove_bypass_roles=False,
                )


if __name__ == "__main__":
    unittest.main()
