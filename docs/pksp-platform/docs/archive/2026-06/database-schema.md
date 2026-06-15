# Database Schema

## Entity Relationships

```mermaid
erDiagram
    Division ||--o{ Department : "has"
    Department ||--o{ CostCenter : "has"
    Department ||--o{ UserProfile : "belongs to"
    Division ||--o{ "manager_profiles" : "managed by"
    UserProfile ||--|| User : "is"
    User ||--o{ PurchaseRequest : "requester"
    User ||--o{ Letter : "creator"
    User ||--o{ PaymentClaim : "requester"
    User ||--o{ Attachment : "uploaded by"
    User ||--o{ AuditLogEntry : "actor"
    User ||--o{ PilotFeedback : "submitted by"

    PurchaseRequest ||--o{ PurchaseRequestItem : "has items"
    PurchaseRequest ||--o{ Attachment : "has"
    PurchaseRequest ||--o{ Comment : "has"
    PurchaseRequest ||--o{ AuditLogEntry : "has"
    PurchaseRequest }o--|| Department : "department"
    PurchaseRequest }o--|| CostCenter : "cost center"

    Letter ||--o{ Attachment : "has"
    Letter ||--o{ Comment : "has"
    Letter ||--o{ AuditLogEntry : "has"
    Letter }o--|| Department : "department"

    PaymentClaim ||--o{ Attachment : "has"
    PaymentClaim ||--o{ Comment : "has"
    PaymentClaim ||--o{ AuditLogEntry : "has"
    PaymentClaim }o--|| Department : "department"
    PaymentClaim }o--|| VendorOrContractor : "contractor"

    AuditLogEntry }o--|| ContentType : "generic FK"
    Attachment }o--|| ContentType : "generic FK"
    Comment }o--|| ContentType : "generic FK"
```

## Key Tables

### Organization

| Table | Key Fields |
|-------|------------|
| `core_division` | `name`, `code` |
| `core_department` | `name`, `code`, `division_id` |
| `core_costcenter` | `name`, `code`, `department_id` |
| `core_vendororcontractor` | `name`, `kind` (vendor/contractor), `registration_id` |
| `accounts_userprofile` | `user_id`, `department_id`, `title`, `phone`, `managed_divisions` (M2M) |
| `core_documentsequence` | `prefix`, `year`, `last_value` — thread-safe auto-increment |

### Business Records

| Table | Key Fields |
|-------|------------|
| `procurement_purchaserequest` | `request_number`, `title`, `status`, `requester_id`, `department_id`, `cost_center_id`, `total_estimated_amount`, `currency`, `current_reviewer_group`, timestamps |
| `procurement_purchaserequestitem` | `purchase_request_id`, `item_name`, `quantity`, `unit`, `estimated_unit_price`, `estimated_total_price` |
| `correspondence_letter` | `letter_number`, `direction`, `subject`, `status`, `creator_id`, `department_id`, `current_reviewer_group`, timestamps |
| `payment_claims_paymentclaim` | `claim_number`, `title`, `contractor_id`, `claimed_amount`, `reviewed_amount`, `approved_amount`, `status`, `requester_id`, `department_id`, `current_reviewer_group`, timestamps |

### Cross-Cutting

| Table | Key Fields |
|-------|------------|
| `auditlog_auditlogentry` | `actor_id`, `action_type`, `target_model`, `target_id`, `message`, `from_status`, `to_status`, `metadata` (JSON), `content_type_id`, `object_id` |
| `core_attachment` | `file`, `original_name`, `uploaded_by_id`, `module_type`, `content_type_id`, `object_id`, `content_mime` |
| `core_comment` | `body`, `created_by_id`, `content_type_id`, `object_id` |
| `core_pilotfeedback` | `title`, `category`, `severity`, `status`, `description`, `submitted_by_id`, `admin_note` |

## Generic Foreign Key Pattern

`Attachment`, `Comment`, and `AuditLogEntry` use Django's `GenericForeignKey` to link to any business model. This avoids adding foreign key columns to every business table while supporting cross-cutting features.

## Document Numbering

Document numbers are generated using `SELECT ... FOR UPDATE` to ensure thread safety:

```
PR-2026-000001  (Purchase Request)
LT-2026-000001  (Letter)
PC-2026-000001  (Payment Claim)
```
