"""
PKSP Document custom permission hooks.

Enforces document-level access control for the PKSP Document DocType:
- Draft documents are private to their owner, managers, and explicitly shared users.
- Non-draft documents are visible to all users who have DocType-level read permission.
- Managers (System Manager, PKSP Document Manager) bypass all document-level checks.
- Active, non-revoked, non-expired shares grant read access to recipients.
"""
from __future__ import annotations

MANAGER_ROLES = ("System Manager", "PKSP Document Manager")


def _is_manager(user: str) -> bool:
    import frappe

    return any(role in frappe.get_roles(user) for role in MANAGER_ROLES)


def _has_active_share(doc, user: str) -> bool:
    shares = doc.get("shares") or []
    for share in shares:
        if share.get("recipient") != user:
            continue
        if share.get("revoked") or share.get("revoked_at"):
            continue
        expires_at = share.get("expires_at")
        if expires_at:
            from datetime import date
            try:
                expiry = date.fromisoformat(str(expires_at).split("T")[0])
                if expiry < date.today():
                    continue
            except Exception:
                continue
        return True
    return False


def get_permission_query_conditions(user: str | None = None) -> str | None:
    """
    Return SQL conditions for ``frappe.db.get_list`` on PKSP Document.

    - Managers see all documents (no extra conditions).
    - Other users see:
      * documents they own,
      * non-draft documents,
      * draft documents explicitly shared with them.
    """
    import frappe

    if not user:
        user = frappe.session.user

    if _is_manager(user):
        return None

    user_escaped = frappe.db.escape(user)
    return (
        f"(`tabPKSP Document`.`current_owner` = {user_escaped}"
        f" OR `tabPKSP Document`.`final_status` != 'draft'"
        f" OR EXISTS ("
        f" SELECT 1 FROM `tabPKSP Document Share`"
        f" WHERE `tabPKSP Document Share`.`parent` = `tabPKSP Document`.`name`"
        f" AND `tabPKSP Document Share`.`recipient` = {user_escaped}"
        f" AND `tabPKSP Document Share`.`revoked` = 0"
        f" AND (`tabPKSP Document Share`.`revoked_at` IS NULL OR `tabPKSP Document Share`.`revoked_at` = '')"
        f" AND (`tabPKSP Document Share`.`expires_at` IS NULL OR `tabPKSP Document Share`.`expires_at` >= CURDATE())"
        f"))"
    )


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
    """
    Document-level permission hook for PKSP Document.

    - Managers are always permitted.
    - Owners are always permitted for their own documents.
    - For ``read``:
      * Active shares grant access.
      * Draft documents are denied unless owner, manager, or shared.
      * Non-draft documents are allowed (Frappe role permissions enforce DocType-level access).
    - For ``write`` and ``share``:
      * Only owners and managers are permitted.
    - This hook never returns ``None`` because Frappe's ``has_controller_permissions``
      treats ``None`` as ``False`` (deny).
    """
    import frappe

    if not user:
        user = frappe.session.user

    if _is_manager(user):
        return True

    if doc.get("current_owner") == user:
        return True

    if ptype == "read":
        if _has_active_share(doc, user):
            return True
        if doc.get("final_status") == "draft":
            return False
        # Non-draft: allow Frappe role permissions to decide
        return True

    # write, share, and all other permission types are restricted to owner/manager
    return False
