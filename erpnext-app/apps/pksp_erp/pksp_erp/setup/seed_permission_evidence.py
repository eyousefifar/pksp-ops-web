"""
PKSP Staging Permission Fixture Seeder

Idempotent seeder for the cross-user permission evidence fixtures required by
acceptance checks 7.3 through 7.9.

Creates four non-bypassing test accounts and the fixture PKSP Document records
with appropriate shares and versions.  Safe by default: refuses to run if
fixture users already have manager/bypass roles unless an explicit flag is set.

Called via bench execute::

    bench --site <site> execute \
        pksp_erp.setup.seed_permission_evidence.seed --kwargs '<json>'

Returns a summary dict containing fixture document names for operator export
into PKSP_PERMISSION_FIXTURE_* environment variables.
"""

from __future__ import annotations

MANAGER_ROLES = {"System Manager", "PKSP Document Manager"}
EVIDENCE_ROLE = "PKSP Document User"


class UnsafeFixtureError(Exception):
    """Raised when evidence users have bypass roles and removal was not opted in."""

    pass


def _ensure_user(
    email: str,
    password: str,
    first_name: str,
    last_name: str,
    required_roles: set[str],
    forbidden_roles: set[str],
    remove_bypass_roles: bool,
) -> dict:
    """
    Idempotently ensure a user exists with the exact required role set.

    Returns an action log.  Never includes the password value.
    """
    import frappe

    try:
        from frappe.utils.password import update_password
    except Exception:
        update_password = lambda user, pwd: None

    actions = []

    if not frappe.db.exists("User", email):
        user = frappe.get_doc(
            {
                "doctype": "User",
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
                "enabled": 1,
                "send_welcome_email": 0,
            }
        )
        user.insert(ignore_permissions=True)
        actions.append(f"Created user: {email}")
    else:
        user = frappe.get_doc("User", email)
        actions.append(f"Updated user: {email}")

    existing_roles = {r.role for r in user.roles}

    # Safety check for forbidden bypass roles
    found_forbidden = existing_roles & forbidden_roles
    if found_forbidden:
        if remove_bypass_roles:
            actions.append(
                f"Removed forbidden roles from {email}: {sorted(found_forbidden)}"
            )
            user.roles = [r for r in user.roles if r.role not in forbidden_roles]
            existing_roles = {r.role for r in user.roles}
        else:
            raise UnsafeFixtureError(
                f"User {email} already has forbidden roles {sorted(found_forbidden)}. "
                f"Pass remove_bypass_roles=True to allow removal, or fix the account manually."
            )

    user.enabled = 1

    # Add required roles
    for role in required_roles:
        if role not in existing_roles:
            user.append("roles", {"role": role})
            actions.append(f"Assigned role {role} to {email}")

    user.save(ignore_permissions=True)
    update_password(email, password)
    actions.append("Password updated (redacted)")
    frappe.db.commit()
    return {"user": email, "actions": actions}


def _default_version(owner: str, file_name: str = "fixture.pdf", comment: str = "Fixture version") -> dict:
    import frappe

    return {
        "version_label": "v1.0",
        "file_name": file_name,
        "file_type": "PDF",
        "file_size_label": "1.0 MB",
        "author": owner,
        "uploaded_at": frappe.utils.now(),
        "comment": comment,
        "is_current": 1,
        "scan_status": "clean",
    }


def _replace_child_rows(doc, fieldname: str, rows: list[dict] | None) -> None:
    rows = rows or []
    if hasattr(doc, "set"):
        doc.set(fieldname, [])
    elif hasattr(doc, "_data"):
        doc._data[fieldname] = []
    else:
        setattr(doc, fieldname, [])

    for row in rows:
        doc.append(fieldname, row)


def _ensure_doctype_permissions() -> list[str]:
    """
    Ensure the PKSP Document User role has read, write, and share permissions
    on the PKSP Document DocType via Custom DocPerm.

    This is idempotent: it creates or updates the permission record as needed.
    """
    import frappe

    actions = []
    doctype = "PKSP Document"
    role = EVIDENCE_ROLE

    perm_fields = {
        "parent": doctype,
        "parenttype": "DocType",
        "parentfield": "permissions",
        "idx": 1,
        "role": role,
        "permlevel": 0,
        "select": 0,
        "read": 1,
        "write": 1,
        "create": 1,
        "delete": 0,
        "submit": 0,
        "cancel": 0,
        "amend": 0,
        "report": 0,
        "export": 0,
        "import": 0,
        "share": 1,
        "print": 1,
        "email": 0,
        "if_owner": 0,
    }

    existing = frappe.db.get_value(
        "Custom DocPerm",
        {"parent": doctype, "role": role, "permlevel": 0},
        "name",
    )

    if existing:
        doc = frappe.get_doc("Custom DocPerm", existing)
        changed = False
        for field, value in perm_fields.items():
            if getattr(doc, field, None) != value:
                setattr(doc, field, value)
                changed = True
        if changed:
            doc.save(ignore_permissions=True)
            actions.append(f"Updated Custom DocPerm for {role} on {doctype}")
        else:
            actions.append(f"Custom DocPerm for {role} on {doctype} already correct")
    else:
        doc = frappe.get_doc({"doctype": "Custom DocPerm", **perm_fields})
        doc.insert(ignore_permissions=True)
        actions.append(f"Created Custom DocPerm for {role} on {doctype}")

    frappe.db.commit()
    return actions


def _create_document(
    title: str,
    owner: str,
    final_status: str = "draft",
    archive_state: str = "active",
    shares: list[dict] | None = None,
    versions: list[dict] | None = None,
    naming_hint: str | None = None,
) -> dict:
    """
    Idempotently create a PKSP Document fixture.

    If a document with the same title and owner already exists, reuse it.
    Otherwise create a new one.  Returns the document name and actions.
    """
    import frappe

    actions = []

    existing = frappe.db.get_value(
        "PKSP Document",
        {"title": title, "current_owner": owner},
        "name",
    )

    base_fields = {
        "title": title,
        "category": "contract",
        "current_owner": owner,
        "department": "IT",
        "folder": "/",
        "classification": "internal",
        "tags": "fixture,permission-evidence",
        "final_status": final_status,
        "archive_state": archive_state,
        "description": f"Permission evidence fixture: {title}",
    }

    prepared_versions = versions or [_default_version(owner)]
    prepared_shares = shares or []

    if existing:
        doc = frappe.get_doc("PKSP Document", existing)
        for fieldname, value in base_fields.items():
            setattr(doc, fieldname, value)
        _replace_child_rows(doc, "versions", prepared_versions)
        _replace_child_rows(doc, "shares", prepared_shares)
        doc.save(ignore_permissions=True)
        frappe.db.commit()
        actions.append(f"Updated existing document: {doc.name}")
        return {"name": doc.name, "actions": actions}

    doc_dict = {
        "doctype": "PKSP Document",
        **base_fields,
    }

    if naming_hint:
        doc_dict["naming_series"] = naming_hint

    doc_dict["versions"] = prepared_versions
    doc_dict["shares"] = prepared_shares

    doc = frappe.get_doc(doc_dict)
    doc.insert(ignore_permissions=True)
    frappe.db.commit()
    actions.append(f"Created document: {doc.name}")
    return {"name": doc.name, "actions": actions}


def seed(
    user_a_email: str = "user-a@staging.example.com",
    user_a_password: str = "",
    user_b_email: str = "user-b@staging.example.com",
    user_b_password: str = "",
    viewer_email: str = "viewer@staging.example.com",
    viewer_password: str = "",
    unauth_email: str = "unauth@staging.example.com",
    unauth_password: str = "",
    remove_bypass_roles: bool = False,
) -> dict:
    """
    Seed staging permission evidence fixtures.

    Parameters are passed as kwargs to ``bench execute``.  Passwords must be
    supplied by operators and are never echoed in the return value.

    :param remove_bypass_roles: If True, automatically strip ``System Manager``
        and ``PKSP Document Manager`` from the four evidence users when found.
        If False (default) and any evidence user has a forbidden role, the
        seeder raises ``UnsafeFixtureError`` before saving that user.

    :returns: Summary dict with fixture document names and redacted account info.
    """
    import frappe

    result = {
        "status": "ok",
        "users": {},
        "documents": {},
        "actions": [],
    }

    # ------------------------------------------------------------------
    # 0. Ensure DocType permissions
    # ------------------------------------------------------------------
    result["actions"].extend(_ensure_doctype_permissions())

    # ------------------------------------------------------------------
    # 1. Validate passwords are provided
    # ------------------------------------------------------------------
    passwords = {
        "user_a": user_a_password,
        "user_b": user_b_password,
        "viewer": viewer_password,
        "unauth": unauth_password,
    }
    missing = [k for k, v in passwords.items() if not v]
    if missing:
        raise ValueError(
            f"Password required for all evidence users. Missing: {', '.join(missing)}"
        )

    # ------------------------------------------------------------------
    # 2. Ensure evidence users
    # ------------------------------------------------------------------
    evidence_users = [
        {
            "key": "user_a",
            "email": user_a_email,
            "password": user_a_password,
            "first_name": "User",
            "last_name": "A",
            "required_roles": {EVIDENCE_ROLE},
        },
        {
            "key": "user_b",
            "email": user_b_email,
            "password": user_b_password,
            "first_name": "User",
            "last_name": "B",
            "required_roles": {EVIDENCE_ROLE},
        },
        {
            "key": "viewer",
            "email": viewer_email,
            "password": viewer_password,
            "first_name": "View",
            "last_name": "Only",
            "required_roles": {EVIDENCE_ROLE},
        },
        {
            "key": "unauth",
            "email": unauth_email,
            "password": unauth_password,
            "first_name": "Unauthorized",
            "last_name": "User",
            "required_roles": set(),
            "forbidden_roles": MANAGER_ROLES | {EVIDENCE_ROLE},
        },
    ]

    for spec in evidence_users:
        user_result = _ensure_user(
            email=spec["email"],
            password=spec["password"],
            first_name=spec["first_name"],
            last_name=spec["last_name"],
            required_roles=spec["required_roles"],
            forbidden_roles=spec.get("forbidden_roles", MANAGER_ROLES),
            remove_bypass_roles=remove_bypass_roles,
        )
        result["users"][spec["key"]] = {
            "email": spec["email"],
            "roles": sorted(spec["required_roles"]),
            "actions": user_result["actions"],
        }
        result["actions"].extend(user_result["actions"])

    # ------------------------------------------------------------------
    # 3. Create fixture documents
    # ------------------------------------------------------------------
    now = frappe.utils.now()

    # 3a. Private draft owned by User B; User A must not see it
    private_b = _create_document(
        title="Fixture Private Draft B",
        owner=user_b_email,
        final_status="draft",
        archive_state="active",
        shares=None,
        versions=[
            {
                "version_label": "v1.0",
                "file_name": "private-b.pdf",
                "file_type": "PDF",
                "file_size_label": "1.0 MB",
                "author": user_b_email,
                "uploaded_at": now,
                "comment": "Private draft fixture",
                "is_current": 1,
                "scan_status": "clean",
            }
        ],
    )
    result["documents"]["fixture_doc_private_b"] = private_b["name"]
    result["actions"].extend(private_b["actions"])

    # 3b. Draft document shared only with User B; User A must not download it (7.4)
    shared_b = _create_document(
        title="Fixture B Only Shared Draft",
        owner="Administrator",
        final_status="draft",
        archive_state="active",
        shares=[
            {
                "recipient": user_b_email,
                "shared_by": "Administrator",
                "shared_at": now,
                "message": "B-only share for direct-download permission fixture",
                "revoked": 0,
            }
        ],
        versions=[
            {
                "version_label": "v1.0",
                "file_name": "b-only-shared.pdf",
                "file_type": "PDF",
                "file_size_label": "1.0 MB",
                "author": "Administrator",
                "uploaded_at": now,
                "comment": "B-only shared fixture",
                "is_current": 1,
                "scan_status": "clean",
            }
        ],
    )
    result["documents"]["fixture_doc_shared_b"] = shared_b["name"]
    result["actions"].extend(shared_b["actions"])

    # 3c. Document owned by User A for share/revoke test (7.6)
    revoke_doc = _create_document(
        title="Fixture Share Revoke by A",
        owner=user_a_email,
        final_status="final",
        archive_state="active",
        shares=[],
        versions=[
            {
                "version_label": "v1.0",
                "file_name": "share-revoke.pdf",
                "file_type": "PDF",
                "file_size_label": "1.0 MB",
                "author": user_a_email,
                "uploaded_at": now,
                "comment": "Share revoke fixture",
                "is_current": 1,
                "scan_status": "clean",
            }
        ],
    )
    result["documents"]["fixture_doc_revoke"] = revoke_doc["name"]
    result["actions"].extend(revoke_doc["actions"])

    # 3d. Draft document with read-only share for viewer (7.7)
    editable = _create_document(
        title="Fixture Editable with Viewer Share",
        owner=user_b_email,
        final_status="draft",
        archive_state="active",
        shares=[
            {
                "recipient": viewer_email,
                "shared_by": user_b_email,
                "shared_at": now,
                "message": "Read-only share for view-only user fixture",
                "revoked": 0,
            }
        ],
        versions=[
            {
                "version_label": "v1.0",
                "file_name": "editable.pdf",
                "file_type": "PDF",
                "file_size_label": "1.0 MB",
                "author": user_b_email,
                "uploaded_at": now,
                "comment": "Editable fixture",
                "is_current": 1,
                "scan_status": "clean",
            }
        ],
    )
    result["documents"]["fixture_doc_editable"] = editable["name"]
    result["actions"].extend(editable["actions"])

    # 3e. Archivable document owned by User B (7.8)
    archivable = _create_document(
        title="Fixture Archivable",
        owner=user_b_email,
        final_status="final",
        archive_state="active",
        shares=None,
        versions=[
            {
                "version_label": "v1.0",
                "file_name": "archivable.pdf",
                "file_type": "PDF",
                "file_size_label": "1.0 MB",
                "author": user_b_email,
                "uploaded_at": now,
                "comment": "Archivable fixture",
                "is_current": 1,
                "scan_status": "clean",
            }
        ],
    )
    result["documents"]["fixture_doc_archivable"] = archivable["name"]
    result["actions"].extend(archivable["actions"])

    # 3f. Bulk mixed documents (7.9)
    # DOC-A: owned by User A (User A can access)
    bulk_a = _create_document(
        title="Fixture Bulk A",
        owner=user_a_email,
        final_status="final",
        archive_state="active",
        shares=None,
    )
    result["actions"].extend(bulk_a["actions"])

    # DOC-B: owned by User B, final (User A can read because non-draft)
    bulk_b = _create_document(
        title="Fixture Bulk B",
        owner=user_b_email,
        final_status="final",
        archive_state="active",
        shares=None,
    )
    result["actions"].extend(bulk_b["actions"])

    # DOC-C: owned by User B, draft, no share with User A (User A cannot access)
    bulk_c = _create_document(
        title="Fixture Bulk C",
        owner=user_b_email,
        final_status="draft",
        archive_state="active",
        shares=None,
    )
    result["actions"].extend(bulk_c["actions"])

    result["documents"]["fixture_doc_bulk_mixed"] = ",".join(
        [bulk_a["name"], bulk_b["name"], bulk_c["name"]]
    )

    # ------------------------------------------------------------------
    # 4. Operator export summary
    # ------------------------------------------------------------------
    result["operator_export"] = {
        "PKSP_PERMISSION_FIXTURE_DOC_PRIVATE_B": private_b["name"],
        "PKSP_PERMISSION_FIXTURE_DOC_SHARED_B": shared_b["name"],
        "PKSP_PERMISSION_FIXTURE_DOC_REVOKE": revoke_doc["name"],
        "PKSP_PERMISSION_FIXTURE_DOC_EDITABLE": editable["name"],
        "PKSP_PERMISSION_FIXTURE_DOC_ARCHIVABLE": archivable["name"],
        "PKSP_PERMISSION_FIXTURE_DOC_BULK_MIXED": result["documents"]["fixture_doc_bulk_mixed"],
    }

    return result
