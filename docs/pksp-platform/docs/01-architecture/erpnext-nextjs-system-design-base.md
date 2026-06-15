# ERPNext and Next.js System Design Base

- **Status**: MVP baseline
- **Date**: 2026-06-02
- **Audience**: product owner, ERP implementers, frontend engineers, backend engineers, QA, DevOps

This document is the shared system design base for the PKSP ERP MVP. Use it before creating screens, DocTypes, APIs, reports, tests, or deployment scripts.

The direction is:

> Next.js displays and orchestrates. Frappe/ERPNext decides and records.

## Source Inputs

Local sources reviewed:

- `PKSP01_Requirements_Backlog.xlsx`: 138 backlog rows across Foundation, MVP-1, MVP-2, MVP-3, and MVP-4.
- `PKSP01_Product_Technical_Specification.docx`: unified platform, shared identity, permissions, workflow engine, audit trail, reports, and Persian user promise.
- [ERPNext, Next.js, And Mattermost Target Architecture](erpnext-nextjs-mattermost-target-architecture.md)
- [Full PKSP Internal Platform PRD](../08-prd/PRD-2026-001-pksp-full-platform.md)
- [Implementation Standards](../../../implementation-standards.md)
- [Architecture Naming And Boundaries](../../../../architecture/docs/02-standards/naming-and-boundaries.md)
- [Architecture Review And Done](../../../../architecture/docs/02-standards/review-and-done.md)
- [Taskyn-inspired domain layout](../../../../architecture/docs/04-decisions/0004-taskyn-inspired-react-native-domain-layout.md)

External reference snapshots saved:

- [ERPNext and Frappe Reference Snapshots](../09-reference/erpnext-frappe/README.md)
- Local Next.js reference mirror under `pksp-website/docs/05-reference/nextjs-docs/`

## Non-Negotiable Invariants

| Invariant | Rule |
|-----------|------|
| Persian frontend | Every user-facing label, action, validation message, empty state, status, and notification in the operational UI is Persian. |
| English code | Code identifiers, filenames, DocType internal names, API names, tests, and database fields stay English. |
| Frappe authority | Final business state, workflow transitions, permissions, audit, attachments, reports, and ERP records live in Frappe/ERPNext. |
| Next.js BFF | Next.js calls Frappe from server-side code. Browser JavaScript never receives Frappe API keys, webhook secrets, or service tokens. |
| No duplicate ERP state | Next.js may cache read models briefly, but must not become a second source of truth for approvals, payments, letters, documents, or tasks. |
| Every active item has next action | Any queue/detail view must show owner, status, due date or age, next action, history, and blocking reason when blocked. |
| Jalali display, standard storage | The UI displays Jalali/Persian dates. Frappe stores standard timestamps and canonical date values. |
| Permission filtered everywhere | Lists, details, reports, search, exports, attachments, and actions must use the same permission model. |
| Audit important actions | Create, edit, submit, approve, return, reject, cancel, sign, archive, export, download, config change, and permission change are auditable. |
| Rollback exists | Infrastructure, migration, deployment, workflow config, fixtures, and data imports need a rollback path. |

## Target Runtime

```mermaid
flowchart LR
    User["PKSP user"] --> Ops["ops.pkspco.com<br/>Next.js Persian UI"]
    Ops --> BFF["Next.js server actions<br/>route handlers<br/>Frappe client"]
    BFF --> ERP["erp.pkspco.com<br/>ERPNext / Frappe"]
    ERP --> DB["ERPNext database"]
    ERP --> Files["Private files / object storage"]
    ERP --> Jobs["Frappe workers<br/>notifications, reports, imports"]
    ERP --> MM["chat.pkspco.com<br/>Mattermost notifications"]
    MM --> Ops
    Admin["ERP admin"] --> ERP
```

## Service Boundaries

| Service | Owns | Must not own |
|---------|------|--------------|
| ERPNext/Frappe | DocTypes, ERP master data, workflow transitions, permissions, audit, files, reports, scheduled jobs, ERP modules. | Persian work-surface ergonomics for every role. |
| Next.js | Persian app shell, work desk, role-specific screens, forms, dashboards, BFF route handlers, client interactivity, browser e2e surface. | Final approvals, payment state, archive state, permission decisions, durable ERP data. |
| Mattermost | Notifications, channels, discussions, safe links, later slash commands. | Approval state, payment decisions, official archive, ERP source records. |

## Domain Slices

The MVP uses a modular product shape even when implementation lives in one Frappe app and one Next.js app.

| Slice | ERPNext/Frappe base | PKSP custom layer | MVP priority |
|-------|--------------------|-------------------|--------------|
| Platform | User, Role, Department, Employee, ToDo, File, Communication, Version | org routing, shared audit, notification outbox, work desk reports | Foundation |
| Security | roles, permissions, sessions, 2FA, file permissions | least-privilege role matrix, stage-aware report filters, sensitive action logging | Foundation |
| Correspondence | File, Communication, print formats, custom DocTypes | `Correspondence Letter`, referrals, paraph, numbering, signature, archive workflow | MVP-1 |
| Documents | File, Version, custom DocTypes | metadata, classifications, access rules, version/finalization status | MVP-1 |
| Tasks | ToDo, assignments, Project Task where useful | Persian task surface, meeting/letter/workflow links, reminders | MVP-1 |
| Meetings | Event/Calendar where useful, custom DocTypes | agenda, minutes, decisions, action conversion | MVP-1 |
| Search | Frappe search + custom reports | permission-filtered cross-module search | MVP-1 |
| Procurement | Material Request, Supplier, Item, Purchase Order | PKSP request UI, authority matrix, previous price context, site/project metadata | MVP-2 after MVP-1 office core or earlier if business demands |
| Finance | Purchase Invoice, Payment Entry, Expense Claim where useful | payment request/claim queue, delay reasons, priority, exposure reporting | MVP-2 after workflow parity |
| Projects | Project, Task, cost centers | board risk, project blockers, decision queue, drill-down | MVP-2 |
| HR | HRMS/Frappe HR where adopted | personnel request and recruitment workflow | MVP-3 |

## Codebase Shape

Target repository layout when implementation begins:

```text
erpnext-app/
  apps/
    pksp_erp/
      pksp_erp/
        api/
          auth.py
          documents.py
          reports.py
          workflow.py
          mattermost.py
        doctype/
          correspondence_letter/
          pksp_document/
          pksp_task_link/
          meeting_record/
          payment_request/
          workflow_audit_event/
          notification_outbox/
        fixtures/
        patches/
        permissions.py
        hooks.py
      pyproject.toml
      README.md

pksp-ops-web/
  src/
    app/
      (auth)/
      (work)/
      api/
    components/
      app-shell/
      data-display/
      feedback/
      forms/
      navigation/
      workflow/
    domains/
      correspondence/
        adapters/
        components/
        screens/
        usecases/
        entities/
        types/
        model.ts
        copy.ts
        index.ts
      documents/
      meetings/
      platform/
      tasks/
    i18n/
      fa.ts
    lib/
      frappe/
      jalali/
      permissions/
      validation/
    styles/
      globals.css
      tokens.css
    tests/
```

## API Pattern

Use Frappe resource APIs only for simple reads where default DocType permissions are enough. Use explicit whitelisted methods for workflow actions, cross-DocType writes, reports, and anything with side effects.

| Need | Pattern |
|------|---------|
| Simple list/detail | `GET /api/resource/:doctype` or `/api/v2/document/:doctype` from server-side Next.js. |
| Dashboard/read model | `GET /api/method/pksp_erp.api.reports.work_desk` and similar custom report methods. |
| Workflow write | `POST /api/method/pksp_erp.api.workflow.<action>` with server-side permission checks. |
| File upload | Frappe upload method or custom method that validates type, size, linked record, and permissions. |
| Mattermost callback | Next.js route handler verifies Mattermost token, maps identity, then calls Frappe. |

Write response shape:

```json
{
  "doctype": "Correspondence Letter",
  "name": "CORR-2026-0001",
  "status": "manager_review",
  "next_owner": "manager@example.com",
  "message_fa": "نامه برای بررسی مدیر ارسال شد."
}
```

## Identity and Session Model

Preferred for production:

1. Shared OIDC/SSO identity provider for ERPNext, Next.js, and Mattermost.
2. Email is the shared stable identity key.
3. Frappe remains the final permission authority.

Acceptable MVP bridge:

1. Next.js login route calls Frappe login server-side.
2. Next.js stores only secure, HttpOnly, same-site session material needed to call Frappe as that user.
3. Browser code never sees Frappe tokens.
4. Service tokens are allowed only for background/system jobs and must still enforce an acting user when touching user-owned data.

## Measurement System

Use this system to avoid inconsistent UI measurements.

| Token | Value | Use |
|-------|-------|-----|
| Base grid | 4 px | All spacing, sizing, padding, and gaps are multiples of 4. |
| Page max width | 1440 px for dense ERP pages | Avoid very wide scanning lines; use full width only for dashboards/tables that need it. |
| App sidebar | 280 px desktop, collapsible to icon rail | Main navigation. |
| Top bar | 56 px | User, search, notifications, environment marker. |
| Form control height | 40 px default, 32 px compact table filters | Inputs, selects, date fields. |
| Icon button | 36 px | Toolbar actions with tooltip. |
| Table row | 44 px compact, 52 px comfortable | Queues and reports. |
| Status badge | 24 px height, 8 px horizontal padding | Workflow states. |
| Card radius | 8 px max | Only repeated items, dialogs, and framed tools. |
| Page padding | 24 px desktop, 16 px tablet, 12 px mobile | Operational pages. |
| Section gap | 24 px | Between major page bands. |
| Field gap | 12 px | Between related form controls. |

Do not introduce arbitrary values like `17px`, `23px`, or one-off Tailwind arbitrary sizes unless a documented component token requires it.

## Persian UI Baseline

| Area | Baseline |
|------|----------|
| Direction | `html dir="rtl" lang="fa"` for authenticated app pages. Use logical CSS properties where practical. |
| Font | Use a Persian-readable font loaded locally, preferably Vazirmatn for MVP unless PKSP mandates a licensed font. |
| Numbers | Display Persian digits for user-facing read-only text where it improves readability. Convert Persian/Arabic digits to canonical ASCII before validation/API calls. |
| Dates | Display Jalali dates via a shared wrapper. Store/send canonical ISO date/time values. |
| Text | Persian UI strings in `src/i18n/fa.ts`; never hard-code Persian copy inside domain logic. |
| Icons | Use icons for common actions with Persian tooltips; do not replace clear text labels for destructive or final workflow actions. |
| Forms | Labels above fields, Persian validation messages near the field, required markers, submit states, return/reject reason fields. |
| Tables | Sticky header for long queues, clear status/owner/deadline columns, permission-safe export. |

## Status Language

All modules should map internal English states to Persian labels through one shared status registry.

| Internal state | Persian label | Color intent |
|----------------|---------------|--------------|
| `draft` | پیش نویس | neutral |
| `submitted` | ثبت شده | info |
| `in_review` | در حال بررسی | info |
| `needs_action` | نیازمند اقدام | warning |
| `returned` | برگشت داده شده | warning |
| `approved` | تایید شده | success |
| `rejected` | رد شده | danger |
| `cancelled` | لغو شده | neutral |
| `archived` | بایگانی شده | neutral |
| `paid` | پرداخت شده | success |
| `overdue` | دیرکرد دارد | danger |

## Data and Audit Baseline

Every workflow-capable DocType needs:

- `owner_user`
- `current_responsible_user` or `current_responsible_role`
- `status`
- `priority` or `urgency` when business meaningful
- `due_at` or `needed_by`
- `submitted_at`
- `closed_at`
- `related_project`
- `related_department`
- attachments
- comments
- audit/history entries

Audit entries must include:

- actor
- timestamp
- action
- from status
- to status
- reason when required
- user-facing Persian message
- changed fields when meaningful
- request id / correlation id when triggered by Next.js

## Reporting Baseline

Every metric must drill down to records. Do not ship decorative dashboards.

Required report behavior:

- Queue counts link to filtered lists.
- Aging metrics show owner, status, delayed days, and reason.
- Finance/project exposure metrics link to source claims, requests, invoices, purchase orders, or project records.
- Search and reports enforce the same permissions as detail pages.

## Operational Baseline

Infrastructure starts with staging before production:

| Environment | Purpose | Data |
|-------------|---------|------|
| Local dev | feature work and tests | generated fixtures only |
| Staging | integration, browser e2e, migration rehearsal | masked or approved test data |
| Production | live ERP work | live PKSP data |

Minimum operational gates:

- backup schedule configured
- restore drill completed
- HTTPS enforced
- secrets stored outside repo
- monitoring for ERPNext, workers, database, Redis, Next.js, and storage
- rollback command path documented
- smoke test checklist written

## Architecture Decisions To Preserve

Do:

- build one source-controlled Frappe app named `pksp_erp`
- keep ERPNext core unmodified
- keep Next.js as a BFF and Persian work surface
- use explicit server-side workflow methods for critical transitions
- keep fixtures and migration scripts reviewed
- keep docs updated with every accepted phase

Do not:

- fork ERPNext core for normal business customization
- store final workflow state in Next.js
- hide important business rules only in UI code
- expose restricted record titles through search/report leakage
- make Mattermost a place where official decisions can happen before identity/audit are proven
- skip Persian/RTL/mobile checks until the end
