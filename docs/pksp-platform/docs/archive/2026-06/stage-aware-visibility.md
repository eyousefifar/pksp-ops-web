# Stage-Aware Visibility

## Principle

A user should see a record **only when they have a reason to see it**. This is the core security model — it prevents information leakage between stages and roles.

## How It Works

Visibility is enforced at three layers:

### 1. Detail View (Object Level)

The `can_view()` method on each model checks:

- **Ownership**: The record creator/requester can always see their own records.
- **Admin override**: Admin users can see everything.
- **Stage matching**: A reviewer can see records only at the stage they are responsible for.
- **Department matching**: Department managers and division managers can see records in their org unit (at the appropriate stage).

### 2. List View (Query Level)

The `visible_*()` functions in each module's `services.py` filter the queryset:

```python
def visible_purchase_requests(user):
    if is_admin_user(user):
        return PurchaseRequest.objects.all()
    filters = Q(requester=user)
    if user_in_group(user, ROLE_DIVISION_MANAGER):
        filters |= Q(department__division_id__in=..., status=DIVISION_REVIEW)
    if user_in_group(user, ROLE_FINANCE_REVIEWER):
        filters |= Q(status=FINANCE_REVIEW)
    return queryset.filter(filters).distinct()
```

This means:
- A requester sees only their own records.
- A division manager sees all records in their divisions **that are at division_review status**.
- A finance reviewer sees all records **at finance_review status** (across all departments).

### 3. Attachment Download

`AttachmentDownloadView` checks `content_object.can_view(request.user)` before serving a file. A user cannot download an attachment from a record they cannot see.

## Visibility Matrix

### Purchase Request

| User | Draft | Submitted | Division Review | Management Review | Finance Review | Approved | Rejected | Returned | Cancelled |
|------|-------|-----------|----------------|-------------------|----------------|----------|----------|----------|-----------|
| Requester (owner) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Division Manager | ❌ | ❌ | ✅ (own div) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Management Reviewer | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Finance Reviewer | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### Correspondence

| User | Draft | Review | Approved | Sent | Archived | Rejected | Returned |
|------|-------|--------|----------|------|----------|----------|----------|
| Creator | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Correspondence Officer | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Department Manager | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### Payment Claim

| User | Draft | Technical Review | Finance Review | Approved | Paid | Rejected | Returned |
|------|-------|-----------------|----------------|----------|------|----------|----------|
| Requester (owner) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Technical Reviewer | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Finance Reviewer | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Department Manager | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Admin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
