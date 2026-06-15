"""
PKSP Auth read-model mapping helpers.

These functions are intentionally isolated from Frappe imports so they can be
unit-tested outside a full bench environment.
"""

from __future__ import annotations


PLATFORM_MODULES = [
    {"code": "CORR", "label_fa": "مکاتبات", "href": "/correspondence", "required_roles": ["PKSP Correspondence User", "System Manager"]},
    {"code": "DOC", "label_fa": "مستندات", "href": "/documents", "required_roles": ["PKSP Document User", "System Manager"]},
    {"code": "TASK", "label_fa": "کارها", "href": "/tasks", "required_roles": ["PKSP Task User", "System Manager"]},
    {"code": "MEET", "label_fa": "جلسات", "href": "/meetings", "required_roles": ["PKSP Meeting User", "System Manager"]},
    {"code": "REPORT", "label_fa": "گزارش‌ها", "href": "/reports", "required_roles": ["PKSP Report User", "System Manager"]},
]


def build_module_access(roles: list[str]) -> list[dict]:
    """Build module access list based on user roles."""
    role_set = set(roles)
    return [
        {
            "code": module["code"],
            "label_fa": module["label_fa"],
            "href": module["href"],
            "can_read": any(role in role_set for role in module["required_roles"]),
        }
        for module in PLATFORM_MODULES
    ]


def build_current_profile_response(
    email: str,
    full_name: str,
    roles: list[str],
    modules: list[dict] | None = None,
) -> dict:
    """Build the response for pksp_erp.api.auth.current_profile."""
    return {
        "email": email,
        "full_name": full_name,
        "roles": roles,
        "modules": modules or build_module_access(roles),
    }
