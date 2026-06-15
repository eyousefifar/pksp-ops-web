# Role Catalog

## Overview

Roles are implemented as **Django auth groups**. Group membership determines what a user can see and do. There is no custom permission system.

## Role Definitions

| Role | Group Name | Persian | Responsibility | Module Access |
|------|-----------|---------|---------------|---------------|
| Requester | `requester` | درخواست‌کننده | Creates and submits purchase requests and payment claims | Procurement, Payment Claims |
| Department Manager | `department_manager` | مدیر واحد | Views department records | All modules (own department) |
| Division Manager | `division_manager` | مدیر معاونت | Reviews PRs at division level | Procurement |
| Finance Reviewer | `finance_reviewer` | کارشناس مالی | Financial review, approval, payment recording | Procurement, Payment Claims |
| Management Reviewer | `management_reviewer` | کارشناس مدیریت | Reviews high-value PRs above threshold | Procurement |
| Procurement Reviewer | `procurement_reviewer` | کارشناس خرید | Reserved for future procurement expansion | None currently |
| Correspondence Officer | `correspondence_officer` | کارشناس مکاتبات | Full lifecycle management of letters | Correspondence |
| Technical Reviewer | `technical_reviewer` | کارشناس فنی | Reviews contractor payment claims technically | Payment Claims |
| Admin | `admin` | مدیر سامانه | Full system access, bypasses all checks | All |

## Group Initialization

Groups are created by the `ensure_groups()` function in `accounts/utils.py`. This is called during database migrations and seed operations.

## How Permissions Work

Permissions are enforced at two levels:

### 1. Model-Level `can_view` / `can_edit`

Every business model has instance methods that check the user's groups against the record's current status:

```python
def can_view(self, user) -> bool:
    if not user.is_authenticated:
        return False
    if user == self.requester or user_in_any_group(user, ROLE_ADMIN):
        return True
    if self.status == self.Status.DIVISION_REVIEW
        and user_in_group(user, ROLE_DIVISION_MANAGER)
        and user_manages_division(user, self.department.division):
        return True
    # ... stage-specific checks
    return False
```

### 2. Service-Level Permission Checks

Workflow services (`services.py`) check permissions before performing state transitions:

```python
def _ensure_stage_reviewer(purchase_request, user):
    if is_admin_user(user):
        return
    if purchase_request.status == DIVISION_REVIEW:
        if not user_in_group(user, ROLE_DIVISION_MANAGER) or not user_manages_division(user, ...):
            raise PermissionDenied(...)
```

### 3. Query-Level Visibility

List views filter records based on the user's roles:

```python
def visible_purchase_requests(user):
    if is_admin_user(user):
        return queryset
    filters = Q(requester=user)
    if user_in_group(user, ROLE_DIVISION_MANAGER):
        filters |= Q(department__division_id__in=..., status=DIVISION_REVIEW)
    # ...
    return queryset.filter(filters).distinct()
```

## Role-to-Stage Mapping

### Purchase Request

| Status | Can Act |
|--------|---------|
| Draft | Requester (owner) |
| Division Review | Division Manager (of that division) |
| Management Review | Management Reviewer |
| Finance Review | Finance Reviewer |
| Approved | Read-only |
| Rejected | Read-only |
| Returned | Requester (owner) |
| Cancelled | Read-only |

### Correspondence

| Status | Can Act |
|--------|---------|
| Draft | Creator |
| Review | Correspondence Officer |
| Approved → Sent → Archived | Correspondence Officer |
| Returned | Creator |

### Payment Claim

| Status | Can Act |
|--------|---------|
| Draft | Requester (owner) |
| Technical Review | Technical Reviewer |
| Finance Review | Finance Reviewer |
| Approved | Read-only (Finance can mark paid) |
| Paid | Read-only |
| Returned | Requester (owner) |
