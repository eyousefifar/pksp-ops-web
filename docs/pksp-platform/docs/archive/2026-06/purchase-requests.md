# Purchase Requests

## Purpose

Models the company's procurement process — from a staff member requesting goods/services through multi-stage approval to final sign-off.

## Data Model

```
PurchaseRequest
  request_number          Auto: PR-2026-000001
  title                   Short description
  description             Detailed justification
  requester               FK to User
  department              FK to Department
  cost_center             FK to CostCenter (optional)
  status                  Enum (draft → division_review → management_review → finance_review → approved)
  current_reviewer_group  Which role is currently responsible (for pending-actions queries)
  needed_by_date          Date by which items are needed
  total_estimated_amount  Auto-calculated from line items
  currency                Default IRR
  submitted_at / approved_at / rejected_at / returned_at

PurchaseRequestItem (inline, 1-to-many)
  purchase_request        FK to PurchaseRequest
  item_name               What is being requested
  specification           Technical specs
  quantity                How many
  unit                    Unit of measure
  estimated_unit_price    Price per unit (IRR)
  estimated_total_price   Auto-calculated: quantity × unit_price
```

## State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted : submit\n(legacy, not used)
    Draft --> DivisionReview : submit
    Draft --> Cancelled : cancel

    DivisionReview --> ManagementReview : approve (≥ threshold)
    DivisionReview --> FinanceReview : approve (< threshold)
    DivisionReview --> Rejected : reject
    DivisionReview --> Returned : return

    ManagementReview --> FinanceReview : approve
    ManagementReview --> Rejected : reject
    ManagementReview --> Returned : return

    FinanceReview --> Approved : approve
    FinanceReview --> Rejected : reject
    FinanceReview --> Returned : return

    Returned --> DivisionReview : re-submit
    Returned --> Cancelled : cancel

    Submitted --> DivisionReview : (legacy migration path)
```

## Approval Path Decision

The `requires_management_approval()` method checks the total against `PURCHASE_MANAGEMENT_APPROVAL_THRESHOLD_RIAL` (default 400,000,000 IRR):

- **Below threshold**: Division Review → Finance Review → Approved
- **At or above threshold**: Division Review → Management Review → Finance Review → Approved

## Key Methods

| Method | Purpose |
|--------|---------|
| `can_view(user)` | Stage-aware access: requester always, admin always, division manager at division_review, management at management_review, finance at finance_review |
| `can_edit(user)` | Requester can edit in draft/returned; admin can always edit |
| `refresh_totals()` | Recalculate `total_estimated_amount` from line items |
| `requires_management_approval()` | Check if amount exceeds threshold |
