# Testing

## Test Runner

```bash
python manage.py test
```

Current test count: 85 tests (as of 2026-05-17).

## Test Structure

Tests are in each app's `tests.py`. The naming convention is `test_<module>_<scenario>`.

## Coverage Areas

### Models (core)

- Document sequence generation
- Attachment file name normalization
- `can_view` / `can_edit` permission logic

### Procurement

- Purchase request creation and submission
- Approval path routing (below threshold vs above threshold)
- Reject and return with required reason
- Cancel from valid/invalid states
- List view filtering and CSV export
- Permission enforcement at each stage

### Correspondence

- Letter creation and submission
- Approve, reject, return state transitions
- Mark sent and archive
- List view filtering and CSV export
- Stage-specific visibility

### Payment Claims

- Claim creation and submission
- Technical → Finance → Approved → Paid flow
- Reject and return with reason
- List view filtering and CSV export
- Amount validation

### Reporting

- Dashboard metrics aggregation
- Pending actions query accuracy
- Aging report filtering

## Test Patterns

### Permission Tests

```python
def test_division_manager_can_approve_own_division(self):
    """Division manager can approve a PR in their division at division_review."""
    pr = PurchaseRequestFactory(status=PurchaseRequest.Status.DIVISION_REVIEW, ...)
    self.client.force_login(self.division_manager)
    response = self.client.post(reverse("purchase-request-action", args=[pr.pk, "approve"]))
    assertRedirects(response, ...)
    pr.refresh_from_db()
    self.assertEqual(pr.status, PurchaseRequest.Status.FINANCE_REVIEW)
```

### Visibility Tests

```python
def test_requester_cannot_see_others_drafts(self):
    """A requester should not see another user's draft PR."""
    other_pr = PurchaseRequestFactory(
        requester=self.other_user,
        status=PurchaseRequest.Status.DRAFT,
    )
    self.client.force_login(self.user)
    response = self.client.get(reverse("purchase-request-detail", args=[other_pr.pk]))
    self.assertEqual(response.status_code, 404)
```

## What Is Not Tested

- Browser-level smoke tests (manual only — no Playwright/Selenium)
- Print view templates
- Attachment upload validation edge cases
