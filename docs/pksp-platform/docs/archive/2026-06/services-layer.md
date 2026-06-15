# Services Layer

## Purpose

The `services.py` module in each business app contains all workflow state transition logic. Views call service functions; services do not know about HTTP.

## Pattern

Every state transition follows the same pattern:

```python
def transition_name(record, user, *args):
    # 1. Permission check
    if not condition:
        raise PermissionDenied("پیام فارسی")

    # 2. Business rule validation
    if not business_condition:
        raise ValidationError("پیام فارسی")

    # 3. Save old status for audit
    old_status = record.status

    # 4. Mutate state
    record.status = NewStatus
    record.timestamp_field = timezone.now()
    record.save(update_fields=[...])

    # 5. Log to audit
    log_action(
        record,
        actor=user,
        action_type=AuditLogEntry.ActionType.TRANSITION,
        message="پیام فارسی",
        from_status=old_status,
        to_status=record.status,
        metadata={"reason": reason} if reason else {},
    )
```

## Service Function Catalog

### Procurement

| Function | From | To | Who |
|----------|------|----|-----|
| `submit_purchase_request` | Draft/Returned | DivisionReview | Requester |
| `approve_purchase_request` | DivisionReview/ManagementReview/FinanceReview | Next stage or Approved | Stage reviewer |
| `reject_purchase_request` | Any review stage | Rejected | Stage reviewer |
| `return_purchase_request` | Any review stage | Returned | Stage reviewer |
| `cancel_purchase_request` | Draft/Returned | Cancelled | Requester |

### Correspondence

| Function | From | To | Who |
|----------|------|----|-----|
| `submit_letter` | Draft/Returned | Review | Creator |
| `approve_letter` | Review | Approved | Correspondence Officer |
| `reject_letter` | Review | Rejected | Correspondence Officer |
| `return_letter` | Review | Returned | Correspondence Officer |
| `mark_letter_sent` | Approved | Sent | Correspondence Officer |
| `archive_letter` | Approved/Sent | Archived | Correspondence Officer |

### Payment Claims

| Function | From | To | Who |
|----------|------|----|-----|
| `submit_payment_claim` | Draft/Returned | TechnicalReview | Requester |
| `approve_payment_claim` | TechnicalReview/FinanceReview | Next stage or Approved | Stage reviewer |
| `reject_payment_claim` | TechnicalReview/FinanceReview | Rejected | Stage reviewer |
| `return_payment_claim` | TechnicalReview/FinanceReview | Returned | Stage reviewer |
| `mark_payment_claim_paid` | Approved | Paid | Finance |

## Validation Rules

- **Reject and Return**: Always require a reason (`normalize_action_reason()` validates non-empty, ≤1000 chars).
- **Submit**: Validates required fields exist (title, department, items for PRs; period dates for claims).
- **Approve at final stage**: Sets `approved_at` timestamp.
- **Mark paid**: Only from `approved` status.

## Permission Enforcement

Service functions call `_ensure_stage_reviewer()` or check `can_edit()`/`can_view()` before mutating state. Admin users bypass all checks via `is_admin_user()`.
