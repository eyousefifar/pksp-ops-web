# Letter Lifecycle

## End-to-End Flow

```mermaid
sequenceDiagram
    participant C as Creator
    participant CO as Correspondence Officer

    C->>C: Draft letter
    C->>CO: Submit (→ review)

    alt Approve
        CO->>CO: Approve (→ approved)
        CO->>CO: Send (→ sent)
        CO->>CO: Archive (→ archived)
    else Reject
        CO->>C: Reject (→ rejected, reason required)
    else Return
        CO->>C: Return (→ returned, reason required)
    end
```

## Step-by-Step

### 1. Draft Creation

- Creator fills direction (incoming/outgoing/internal), subject, body summary, sender/recipient names, department, due date.
- `body_summary` is a brief text field — the full letter content may exist as an attachment.
- Auto-generated letter number (e.g., `LT-2026-000001`).

### 2. Submission

- Only possible from `draft` or `returned` status.
- Moves to `review` status.
- Sets `current_reviewer_group` to `correspondence_officer`.
- Timestamps `submitted_at`.

### 3. Review (by Correspondence Officer)

- The correspondence officer is the only reviewer for letters.
- Three options:
  - **Approve**: → `approved`. Sets `approved_at`.
  - **Reject**: → `rejected`. Terminal. Reason required.
  - **Return**: → `returned`. Creator can edit and resubmit. Reason required.

### 4. Send

- From `approved` status, the correspondence officer marks the letter as physically sent.
- → `sent`.

### 5. Archive

- From `approved` or `sent` status, the correspondence officer archives the letter.
- → `archived`. Sets `archived_at`.

## Business Rules

- Only the correspondence officer or admin can review, send, or archive.
- Creator can only edit in `draft` or `returned`.
- Rejection is terminal; return allows resubmission.
- Three directions (incoming/outgoing/internal) affect the form fields shown but not the workflow.
