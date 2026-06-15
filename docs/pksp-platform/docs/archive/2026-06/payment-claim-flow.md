# Payment Claim Flow

## End-to-End Flow

```mermaid
sequenceDiagram
    participant R as Requester
    participant TR as Technical Reviewer
    participant FM as Finance Reviewer

    R->>R: Draft claim
    R->>TR: Submit (→ technical_review)

    TR->>TR: Review and set reviewed_amount
    alt Approve
        TR->>FM: Approve (→ finance_review)
    else Reject
        TR->>R: Reject (→ rejected, reason required)
    else Return
        TR->>R: Return (→ returned, reason required)
    end

    FM->>FM: Review and set approved_amount
    alt Approve
        FM->>FM: Approve (→ approved)
        FM->>FM: Mark paid (→ paid)
    else Reject
        FM->>R: Reject (→ rejected, reason required)
    else Return
        FM->>R: Return (→ returned, reason required)
    end
```

## Step-by-Step

### 1. Draft Creation

- Requester fills title, contractor, contract reference, work period dates, claimed amount, department.
- Auto-generated claim number (e.g., `PC-2026-000001`).

### 2. Submission

- Only from `draft` or `returned`.
- Validates: claimed amount ≥ 0, period end ≥ period start.
- → `technical_review`.

### 3. Technical Review

- Technical reviewer evaluates the work statement.
- Sets `reviewed_amount` (defaults to `claimed_amount` if unchanged).
- Three options:
  - **Approve**: → `finance_review`.
  - **Reject**: → `rejected`. Reason required.
  - **Return**: → `returned`. Reason required.

### 4. Finance Review

- Finance reviewer evaluates the claim.
- Sets `approved_amount` (defaults to `reviewed_amount` or `claimed_amount`).
- Three options:
  - **Approve**: → `approved`. Sets `approved_at`.
  - **Reject**: → `rejected`. Reason required.
  - **Return**: → `returned`. Reason required.

### 5. Mark Paid

- From `approved`, the finance reviewer records payment.
- Sets `paid_at` timestamp. → `paid`. Terminal.

## Amount Flow Summary

| Stage | Who Sets | Field | Default |
|-------|----------|-------|---------|
| Submission | Requester | `claimed_amount` | — |
| Technical Review | Technical Reviewer | `reviewed_amount` | `claimed_amount` |
| Finance Review | Finance Reviewer | `approved_amount` | `reviewed_amount` or `claimed_amount` |
