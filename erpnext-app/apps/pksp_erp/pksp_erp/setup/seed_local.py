"""
PKSP Local Seed Data

Idempotent: creates or updates the e2e user and seeds one PKSP Document
with a child version only when none exist.

Called via bench execute:
  bench --site <site> execute pksp_erp.setup.seed_local.seed --kwargs '<json>'
"""

from __future__ import annotations

import frappe
from frappe.utils.password import update_password


def seed(
    user: str = "pksp.e2e@example.com",
    password: str = "pksp-e2e-local-password",
    first_name: str = "PKSP",
    last_name: str = "E2E",
) -> dict:
    """
    Idempotently ensure the e2e user exists with required roles,
    then seed one PKSP Document with a child version if none exist.

    Returns a summary dict for CLI visibility.
    """
    result = {"user": user, "actions": []}

    # Ensure user
    if not frappe.db.exists("User", user):
        doc = frappe.get_doc(
            {
                "doctype": "User",
                "email": user,
                "first_name": first_name,
                "last_name": last_name,
                "enabled": 1,
                "send_welcome_email": 0,
            }
        )
        doc.insert(ignore_permissions=True)
        result["actions"].append(f"Created user: {user}")
    else:
        doc = frappe.get_doc("User", user)
        doc.enabled = 1
        doc.save(ignore_permissions=True)
        result["actions"].append(f"Updated user: {user}")

    update_password(user, password)
    result["actions"].append(f"Set password for: {user}")

    required_roles = ["PKSP Document User", "System Manager"]
    existing_roles = {r.role for r in doc.roles}
    for role in required_roles:
        if role not in existing_roles:
            doc.append("roles", {"role": role})
            result["actions"].append(f"Assigned role: {role}")
    doc.save(ignore_permissions=True)
    frappe.db.commit()
    result["actions"].append("User roles updated.")

    # Seed document
    existing = frappe.db.get_value("PKSP Document", {}, "name")
    if existing:
        result["actions"].append(f"PKSP Document already exists ({existing}). Skipping seed.")
    else:
        doc = frappe.get_doc(
            {
                "doctype": "PKSP Document",
                "title": "سند نمونه محلی",
                "category": "contract",
                "current_owner": user,
                "department": "IT",
                "folder": "/",
                "classification": "internal",
                "tags": "نمونه, تست",
                "final_status": "final",
                "archive_state": "active",
                "description": "این یک سند نمونه برای تست محلی است.",
                "versions": [
                    {
                        "version_label": "v1.0",
                        "file_name": "sample-contract.pdf",
                        "file_type": "PDF",
                        "file_size_label": "1.2 MB",
                        "author": user,
                        "uploaded_at": frappe.utils.now(),
                        "comment": "نسخه اولیه",
                        "is_current": 1,
                        "scan_status": "clean",
                    }
                ],
            }
        )
        doc.insert(ignore_permissions=True)
        frappe.db.commit()
        result["actions"].append(f"Seeded PKSP Document: {doc.name}")

    result["status"] = "ok"
    return result
