# Principles

## Design Tenets

### 1. Explicit Over Generic

Each workflow is written as explicit Python functions, not configured in a generic engine. State transitions are plain functions that validate permissions, apply business rules, update the model, and log to audit. This makes the system easy to understand, debug, and change without learning a workflow DSL.

### 2. Modular Monolith

A single Django project with clearly separated apps. Business modules (`procurement`, `correspondence`, `payment_claims`) are independent but share core infrastructure (`core`, `auditlog`, `accounts`). If scale ever demands it, modules can be split into separate services, but there is no premature distribution.

### 3. Persian-First, English Code

- All user-facing strings (labels, messages, templates, error text) are in Persian.
- Code identifiers (class names, variable names, function names) are in English.
- Template timestamps render in Jalali format; storage and exports remain Gregorian.

### 4. Stage-Aware Visibility

Users see only what they need to see at each stage of a workflow. A division manager sees purchase requests only when they reach division review. A requester sees their own drafts but not other users'. This is enforced through `can_view` / `can_edit` model methods and filtered list queries.

### 5. Audit Everything

Every state transition, creation, edit, rejection, and return is logged with actor, timestamp, from-status, to-status, and a human-readable Persian message. Rejections and returns require a mandatory written reason stored in audit metadata.

### 6. Group-Based RBAC

Django auth groups define roles. There is no custom permission system — group membership determines what a user can do. The nine roles (requester, department_manager, division_manager, etc.) map directly to workflow stages.

### 7. No SPA, No API

The UI is server-rendered Django templates with minimal JavaScript. There is no SPA frontend and no public REST API. This keeps development fast, avoids CORS and auth complexity, and matches the team's skill profile.

### 8. Production Ready but Simple

PostgreSQL for production, SQLite for development. Local file storage by default, S3 when needed. Liara PaaS deployment with mounted disk. No Docker required. Minimal dependencies.

### 9. Test the Workflows

Tests cover the critical paths: permission checks, state transitions, list views, CSV exports. Not 100% coverage, but the core workflows have regression protection.

### 10. Keep the Public Website Separate

Opsflow is internal only. The public website (`pkspco.com`) is a separate project with a separate codebase, hosting, and deployment lifecycle.
