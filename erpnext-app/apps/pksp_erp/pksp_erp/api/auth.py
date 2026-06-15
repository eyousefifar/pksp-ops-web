"""
PKSP Auth API.

Whitelisted methods consumed by the Next.js frontend via Frappe REST.
"""

from __future__ import annotations

import frappe
from frappe import _

from pksp_erp.api.auth_mapping import build_current_profile_response, build_module_access


@frappe.whitelist()
def current_profile() -> dict:
    """
    Return the current user's profile matching the frontend
    ``parseCurrentProfile`` contract.

    Shape:
      - email
      - full_name
      - roles
      - modules (optional) with code, label_fa, href, can_read
    """
    user = frappe.session.user

    if not user or user == "Guest":
        frappe.throw(
            _("Authentication required."),
            frappe.AuthenticationError,
        )
        return {}  # unreachable

    # Resolve email and full_name
    if user == "Administrator":
        # Administrator is a special system user; resolve to a real email
        # from the first active User doc, or fallback to a safe default.
        email = _resolve_administrator_email()
        full_name = "Administrator"
    else:
        email = user
        full_name = frappe.db.get_value("User", user, "full_name") or user

    roles = list(frappe.get_roles(user))
    modules = build_module_access(roles)

    return build_current_profile_response(
        email=email,
        full_name=full_name,
        roles=roles,
        modules=modules,
    )


def _resolve_administrator_email() -> str:
    """Return a real email for the Administrator session user."""
    # Prefer the actual Administrator User document if it has a valid email
    admin_email = frappe.db.get_value("User", "Administrator", "email")
    if admin_email and "@" in admin_email:
        return admin_email

    # Fallback to the first non-Guest user with an email
    fallback = frappe.db.get_value(
        "User",
        {"enabled": 1, "name": ("!=", "Guest"), "email": ("like", "%@%")},
        "email",
        order_by="creation asc",
    )
    if fallback:
        return fallback

    return "admin@example.com"
