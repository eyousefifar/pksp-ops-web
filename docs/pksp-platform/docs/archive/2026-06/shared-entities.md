# Shared Entities

## Organization Hierarchy

The org model has three levels, all managed in the `core` app:

```mermaid
graph TD
    Division[Division<br/>معاونت<br/>e.g., توسعه و زیرساخت]
    Department[Department<br/>واحد<br/>e.g., فنی و مهندسی]
    CostCenter[Cost Center<br/>مرکز هزینه<br/>e.g., 101-بازارگاه]
    User[User<br/>user profile<br/>belongs to one department]

    Division --> Department
    Department --> CostCenter
    Department --> User

    style Division fill:#e1f5fe
    style Department fill:#f3e5f5
    style CostCenter fill:#fff3e0
    style User fill:#e8f5e9
```

## Division

- Top-level organizational unit.
- Has a unique code and name.
- Departments belong to one division.
- Users can be assigned as managers of divisions they do not personally belong to (via `managed_divisions` M2M on `UserProfile`).

## Department

- Operational unit within a division.
- Users belong to a department (via `UserProfile.department`).
- Records (purchase requests, letters, payment claims) are associated with a department.

## Cost Center

- Financial tracking code linked to a department.
- Used in purchase requests to identify the budget source.

## VendorOrContractor

- External party with a `kind` field distinguishing vendor from contractor.
- Vendors supply goods (used in purchase requests).
- Contractors provide services (used in payment claims).

## UserProfile

One-to-one extension of Django's `User` model. Adds:

| Field | Type | Description |
|-------|------|-------------|
| `department` | FK to Department | User's organizational unit |
| `title` | CharField | Job title/سمت |
| `phone` | CharField | Contact phone |
| `managed_divisions` | M2M to Division | Divisions the user manages (for division managers whose profile department differs) |

## DocumentSequence

Thread-safe auto-increment counter for document numbering:

```
PR-2026-000001
LT-2026-000001
PC-2026-000001
```

Uses `select_for_update()` within a transaction to prevent duplicate numbers.

## AuditLogEntry

Immutable log record with GenericForeignKey link:

| Field | Description |
|-------|-------------|
| `actor` | User who performed the action |
| `action_type` | create / update / submit / approve / reject / return / cancel / archive / mark_paid / send |
| `message` | Persian human-readable description |
| `from_status` / `to_status` | Status transition |
| `metadata` | JSON — stores rejection/return reasons |
| `content_type` + `object_id` | GenericForeignKey to any model |

## Attachment

File uploaded and attached to any business record via GenericForeignKey:

- Stored at `attachments/{module_type}/{YYYY/MM}/{timestamp}{ext}`
- Served through authenticated download view
- Validated for extension, size, MIME type

## Comment

Free-text note attached to any business record via GenericForeignKey.

## PilotFeedback

Authenticated user feedback for pilot testing:

| Field | Description |
|-------|-------------|
| `title` | Short summary |
| `category` | bug / ux / workflow / reporting / other |
| `severity` | low / medium / high / blocker |
| `status` | new / reviewing / planned / done / wont_do |
| `admin_note` | Internal admin triage notes |
