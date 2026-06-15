# Purchase Request Approval Flow

## End-to-End Flow

```mermaid
sequenceDiagram
    participant R as Requester
    participant DM as Division Manager
    participant MM as Management Reviewer
    participant FM as Finance Reviewer

    R->>R: Draft PR with items
    R->>DM: Submit (→ division_review)

    alt Amount ≥ threshold (400M IRR)
        DM->>MM: Approve (→ management_review)
        MM->>FM: Approve (→ finance_review)
    else Amount < threshold
        DM->>FM: Approve (→ finance_review)
    end

    FM->>FM: Approve (→ approved)
    FM->>R: Reject (→ rejected, reason required)
    FM->>R: Return (→ returned, reason required)
```

## Step-by-Step

### 1. Draft Creation

- Requester fills the form with title, description, department, cost center, needed-by date, currency.
- Adds line items (item name, quantity, unit, unit price).
- Attaches supporting documents (optional).
- Saves as draft — no permissions checked beyond authentication.
- Auto-generated request number (e.g., `PR-2026-000001`).

### 2. Submission

- Only possible from `draft` or `returned` status.
- Validates: title, department, at least one line item.
- Moves to `division_review`.
- Sets `current_reviewer_group` to `division_manager`.
- Timestamps `submitted_at`.

### 3. Division Review

- Division manager of the requester's division sees the PR in pending actions.
- Three options:
  - **Approve**: If total ≥ threshold → `management_review`. If < threshold → `finance_review`.
  - **Reject**: With required reason. Terminal state.
  - **Return**: To requester for edits with required reason.

### 4. Management Review (conditional)

- Only triggered when total ≥ `PURCHASE_MANAGEMENT_APPROVAL_THRESHOLD_RIAL` (400,000,000 IRR).
- Management reviewer can approve → `finance_review`, reject, or return.

### 5. Finance Review

- Finance reviewer can approve → `approved`, reject, or return.
- Sets `approved_at` timestamp on approval.

### 6. Post-Approval

- Record is read-only in `approved` state.
- No further workflow steps in the current system (purchase ordering, receipt, etc. are out of scope).

### 7. Rejection and Return

- Rejection is terminal — the request cannot be resubmitted.
- Return sends the request back to the requester who can edit and resubmit.
- Both require a written reason stored in the audit trail.

### 8. Cancellation

- The requester can cancel their own draft or returned PR.
- Cancelled is terminal.

## Business Rules

- Requester cannot approve their own request.
- Division manager must manage the requesting department's division.
- Each review stage is sequential — skipping is not possible.
- Threshold comparison uses the raw numeric value; non-IRR currencies skip management review.
