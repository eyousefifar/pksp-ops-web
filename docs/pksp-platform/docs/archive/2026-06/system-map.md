# System Map

## High-Level Architecture

Opsflow is a server-rendered Django modular monolith. The system consists of a shared core layer, three business modules, and a reporting layer — all within a single Django process.

```mermaid
graph TB
    subgraph Infrastructure
        DB[(PostgreSQL / SQLite)]
        FS[File Storage<br/>Local / S3]
    end

    subgraph Django Process
        subgraph Core
            CORE[core<br/>Divisions, Departments<br/>Cost Centers, Vendors<br/>Attachments, Comments<br/>DocumentNumbering<br/>PilotFeedback]
            ACCT[accounts<br/>UserProfile<br/>Role Helpers]
            AUDIT[auditlog<br/>AuditLogEntry]
        end

        subgraph Business
            PR[procurement<br/>PurchaseRequest<br/>PurchaseRequestItem]
            CORR[correspondence<br/>Letter]
            PC[payment_claims<br/>PaymentClaim]
        end

        subgraph Reporting
            DASH[reporting<br/>Dashboard<br/>Aging Report<br/>Pending Actions<br/>CSV Exports]
        end

        subgraph UI
            TEMPLATES[templates/<br/>Django Templates<br/>Persian RTL]
            STATIC[static/<br/>CSS]
        end

        PR --> CORE
        PR --> AUDIT
        CORR --> CORE
        CORR --> AUDIT
        PC --> CORE
        PC --> AUDIT
        DASH --> PR
        DASH --> CORR
        DASH --> PC
    end

    subgraph Users
        WEB[Browser]
    end

    WEB -->|HTTP| TEMPLATES
    DB -->|Django ORM| CORE
    DB -->|Django ORM| PR
    DB -->|Django ORM| CORR
    DB -->|Django ORM| PC
    FS -->|FileField| CORE
```

## Module Responsibilities

| Module | Responsibility |
|--------|---------------|
| `opsflow/` | Django settings, root URL config, WSGI entrypoint |
| `core/` | Shared organization models (Division, Department, CostCenter, Vendor), Attachment, Comment, DocumentSequence, PilotFeedback, health check |
| `accounts/` | UserProfile, group-based role helpers, constants |
| `auditlog/` | Generic audit entry model and logger service |
| `procurement/` | Purchase request and line item workflow |
| `correspondence/` | Letter/correspondence workflow |
| `payment_claims/` | Payment claim/work statement workflow |
| `reporting/` | Dashboard, pending actions, aging report, operations summary, CSV exports |
| `templates/` | Django templates — Persian-first, RTL |
| `static/` | Local CSS assets |

## Request Lifecycle

```mermaid
sequenceDiagram
    participant User
    participant Django
    participant View
    participant Service
    participant Model
    participant Audit

    User->>Django: HTTP POST /procurement/1/actions/approve/
    Django->>View: URL dispatch + login_required
    View->>Service: approve_purchase_request()
    Service->>Model: Validate permissions + business rules
    Service->>Model: Update status + timestamps
    Service->>Audit: log_action()
    Audit->>Model: Create AuditLogEntry
    Service-->>View: Success
    View-->>User: Redirect to detail page + success message
```

## URL Structure

| Prefix | Module |
|--------|--------|
| `/healthz/` | Health check |
| `/admin/` | Django admin |
| `/login/` / `/logout/` | Authentication |
| `/` | Dashboard |
| `/accounts/` | User profiles |
| `/procurement/` | Purchase requests |
| `/correspondence/` | Letters |
| `/payment-claims/` | Payment claims |
| `/reports/` | Reports |
| `/feedback/` | Pilot feedback |
| `/files/` | Attachment downloads |
