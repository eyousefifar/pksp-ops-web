# PRD Process

## Purpose

This document defines how feature proposals (PRDs) are created, reviewed, approved, and tracked for the PKSP internal ERP platform.

## Lifecycle

```mermaid
flowchart LR
    A[Idea] --> B[Research]
    B --> C[Draft PRD]
    C --> D[Review]
    D --> E[Approved]
    E --> F[Implementation]
    F --> G[QA / Verification]
    G --> H[Delivery]
    D --> I[Rejected]
    D --> J[Changes Required]
    J --> C
```

## Roles

| Role | Responsibility |
|------|---------------|
| **Author** | Writes the PRD, gathers feedback, drives the process |
| **Reviewers** | Technical, product, and domain experts who validate the proposal |
| **Approver** | Decision-maker who approves or rejects the PRD |
| **Implementer** | Developer(s) who build the feature |
| **QA** | Person who verifies the implementation matches the PRD |

## Steps

### 1. Idea

Any team member can propose a feature. Capture the idea in a brief paragraph and share it for initial discussion.

### 2. Research

Before writing a PRD, gather:
- Current behavior in the codebase (if applicable)
- Existing documentation or discussions
- User feedback (from pilot feedback, interviews, etc.)
- Technical constraints

### 3. Draft PRD

Use the [template.md](template.md). Fill in at minimum:
- Summary
- Context
- Goals and Non-Goals
- Functional Requirements (at least "Must Have" priority)
- Acceptance Framing

### 4. Review

- Share the PRD with reviewers.
- Collect feedback as comments or inline suggestions.
- Update the PRD to address feedback.
- Repeat until reviewers are satisfied or the PRD is rejected.

### 5. Approval

- The approver signs off on the PRD.
- Change status to `Approved`.
- Assign a PRD ID (if not already assigned).

### 6. Implementation

- The implementer creates implementation tickets based on the PRD.
- Each ticket references the PRD ID.
- The PRD author is available for clarification during implementation.

### 7. QA / Verification

- QA verifies the implementation against the PRD's acceptance criteria.
- Any discrepancies are reported as bugs or clarification requests.

### 8. Delivery

- Feature is deployed to production.
- PRD status changes to `Delivered`.
- (Optional) Post-delivery review to capture lessons learned.

## PRD Versioning

- PRDs are versioned. No overwriting.
- When scope changes, create a new version (1.1, 2.0, etc.)
- The version history is preserved in the file.

## Tracking

PRDs are stored as markdown files in this directory. Each PRD file follows the naming convention:

```
PRD-YYYY-NNN-descriptive-name.md
```

The `NNN` is a sequential number per year.
