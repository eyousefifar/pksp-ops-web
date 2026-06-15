# Correspondence (Letters)

## Purpose

Models official company correspondence — incoming letters (وارده), outgoing letters (صادره), and internal memos (داخلی) — with a review and approval flow managed by the correspondence officer.

## Data Model

```
Letter
  letter_number           Auto: LT-2026-000001
  direction               Enum: incoming / outgoing / internal
  subject                 Letter subject line
  body_summary            Brief content summary
  sender_name             Who sent it (for incoming)
  recipient_name          Who receives it (for outgoing)
  source_reference        External reference number
  status                  Enum (draft → review → approved → sent → archived)
  creator                 FK to User who created the letter
  department              FK to Department
  current_reviewer_group  Which role is currently responsible
  due_date                Optional deadline
  submitted_at / approved_at / archived_at
```

## State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review : submit
    Draft --> Submitted : (legacy, not used)

    Review --> Approved : approve
    Review --> Rejected : reject
    Review --> Returned : return

    Approved --> Sent : mark as sent
    Approved --> Archived : archive

    Sent --> Archived : archive

    Returned --> Review : re-submit

    Submitted --> Review : (legacy migration path)
```

## Key Methods

| Method | Purpose |
|--------|---------|
| `can_view(user)` | Creator and admin always; correspondence officer always; department manager if same department |
| `can_edit(user)` | Creator in draft/returned; admin always |
