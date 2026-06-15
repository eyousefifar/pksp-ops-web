"""
PKSP ERP install hooks.

Idempotent role and permission setup executed before and after app installation.
"""

from __future__ import annotations

import frappe


REQUIRED_ROLES = [
    "PKSP Document Manager",
    "PKSP Document User",
]


def _ensure_roles():
    """Create required roles if they do not already exist."""
    for role_name in REQUIRED_ROLES:
        if not frappe.db.exists("Role", role_name):
            role = frappe.get_doc(
                {
                    "doctype": "Role",
                    "role_name": role_name,
                    "desk_access": 1,
                }
            )
            role.insert(ignore_permissions=True)
            frappe.db.commit()


def before_install():
    """Create required roles before DocType sync so permissions resolve cleanly."""
    _ensure_roles()


def after_install():
    """Ensure required roles exist after installation (idempotent)."""
    _ensure_roles()
