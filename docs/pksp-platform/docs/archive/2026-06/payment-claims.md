# Payment Claims / Work Statements

## Purpose

Models the contractor payment process — from submission of a work statement through technical and financial review to approval and payment recording.

## Data Model

```
PaymentClaim
  claim_number            Auto: PC-2026-000001
  title                   Short description
  contractor              FK to VendorOrContractor (kind=contractor)
  contract_reference      Reference to the underlying contract
  period_start            Start of the work period
  period_end              End of the work period
  claimed_amount          Amount claimed by contractor
  reviewed_amount         Amount after technical review (set by technical reviewer)
  approved_amount         Amount after finance approval (set by finance reviewer)
  department              FK to Department
  requester               FK to User who submitted
  status                  Enum (draft → technical_review → finance_review → approved → paid)
  current_reviewer_group  Which role is currently responsible
  submitted_at / approved_at / rejected_at / paid_at
```

## State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> TechnicalReview : submit
    Draft --> Submitted : (legacy, not used)

    TechnicalReview --> FinanceReview : approve
    TechnicalReview --> Rejected : reject
    TechnicalReview --> Returned : return

    FinanceReview --> Approved : approve
    FinanceReview --> Rejected : reject
    FinanceReview --> Returned : return

    Approved --> Paid : mark as paid

    Returned --> TechnicalReview : re-submit

    Submitted --> TechnicalReview : (legacy migration path)
```

## Amount Flow

1. **Requester** sets `claimed_amount`
2. **Technical reviewer** sets `reviewed_amount` (defaults to `claimed_amount` if unchanged)
3. **Finance reviewer** sets `approved_amount` (defaults to `reviewed_amount` or `claimed_amount` if unchanged)

## Key Methods

| Method | Purpose |
|--------|---------|
| `can_view(user)` | Requester and admin always; technical_at technical_review; finance at finance_review/approved/paid; department manager for same department |
| `can_edit(user)` | Requester in draft/returned; technical reviewer at technical_review; finance at finance_review; admin always |
