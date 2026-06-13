# ERPNext, Next.js, And Mattermost Architecture

- **Status**: Target architecture
- **Date**: 2026-06-02
- **Audience**: PKSP leadership, product owner, ERP implementers, frontend engineers, DevOps, and reviewers
- **Decision Type**: Backend/frontend architecture and implementation plan

This document describes the active target architecture for PKSP's internal ERP platform.

## Purpose

PKSP needs an internal ERP platform where every important item has an owner, status, deadline, history, next action, and decision record.

The architecture uses:

| Layer | Product | Responsibility |
|-------|---------|----------------|
| ERP system of record | ERPNext / Frappe | Business records, workflows, permissions, audit, reports, attachments, accounting, stock, procurement, HR, quality, and custom DocTypes. |
| Custom work surface | Next.js | Persian-first operational UI, role-specific desks, dashboards, forms, drill-down reports, and Mattermost callback endpoints. |
| Collaboration layer | Mattermost | Notifications, channels, discussions, slash commands, and safe links back to the operational UI. |

The core rule is simple: **Next.js displays and orchestrates; Frappe decides and records; Mattermost notifies and collaborates.**

## Current Recommendation

Use ERPNext/Frappe as the ERP backend, build PKSP-specific behavior in a source-controlled Frappe app named `pksp_erp`, and place a custom Next.js application on top for the primary Persian user experience.

Mattermost should not become the ERP. It should receive ERP events, show links to action pages, support status lookup, and later support carefully controlled chat commands.

ERPNext/Frappe is the backend because PKSP needs ERP coverage across finance, procurement, warehouse/materials, HR, QHSE, project control, document workflows, and management reporting. Next.js is the frontend because PKSP needs a focused Persian RTL work surface that is simpler than raw ERPNext Desk for ordinary users.

## Decision Status

| Area | Status |
|------|--------|
| ERP backend | ERPNext/Frappe. |
| Custom UI | Next.js App Router application at `ops.pkspco.com`. |
| Collaboration layer | Mattermost at `chat.pkspco.com` when approved for internal collaboration. |
| System of record | ERPNext/Frappe. |
| Frontend language | Persian RTL. |

This document should be read beside:

- [Full PKSP Internal Platform PRD](../08-prd/PRD-2026-001-pksp-full-platform.md)
- [ERPNext And Next.js System Design Base](erpnext-nextjs-system-design-base.md)
- [ERPNext MVP Phased Plan](../07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
- [Frappe And ERPNext Backend Standards](../04-code-standards/frappe-erpnext-backend-standards.md)
- [Next.js Persian Frontend Architecture](../04-code-standards/nextjs-persian-frontend-architecture.md)

## Target Runtime View

```mermaid
flowchart LR
    User["PKSP User"] --> Ops["ops.pkspco.com<br/>Next.js PKSP UI"]
    Ops --> Frappe["erp.pkspco.com<br/>ERPNext / Frappe"]
    Frappe --> ERPDB["ERPNext Database<br/>Records, Workflow, Audit"]
    Frappe --> Files["Private Attachments<br/>ERPNext / Object Storage"]
    Frappe --> MM["chat.pkspco.com<br/>Mattermost"]
    MM --> Ops
    Ops --> MM

    Admin["ERP/Admin User"] --> Frappe
```

## Target Domains

| Domain | Owner | Purpose |
|--------|-------|---------|
| `erp.pkspco.com` | ERPNext/Frappe | ERP Desk, admin, ERP records, custom DocTypes, workflow engine, APIs, audit. |
| `ops.pkspco.com` | Next.js | Main PKSP operational UI for staff, managers, board, finance, DCC, project control, and site users. |
| `chat.pkspco.com` | Mattermost | Internal chat, notification channels, discussion threads, slash commands, and action links. |

The public website remains separate from all three internal services.

## System Boundaries

### ERPNext / Frappe Owns

- Authoritative business records.
- Custom DocTypes for PKSP workflows.
- Workflow state transitions and validations.
- Role and user permissions.
- Audit history and document history.
- Attachments and record-linked files.
- Accounting, stock, buying, projects, HR, and quality data.
- Server-side reports and query/script reports where the ERP is the source of truth.
- Outbound notifications to Mattermost.

### Next.js Owns

- Persian-first, RTL operational experience.
- Role-specific work desks and dashboards.
- Forms that are easier and safer than raw ERPNext Desk screens.
- Board and management dashboards with drill-down.
- Jalali display, Persian labels, local status language, and dense operational layout.
- Server-side calls to Frappe APIs.
- Mattermost slash-command and callback endpoints when those endpoints are easier to host in the UI app.
- Presentation logic only, not final business authority.

### Mattermost Owns

- Channels for board, finance, procurement, DCC, QHSE, projects, and site teams.
- Incoming webhook notifications.
- Discussion around ERP records.
- Status lookup and quick navigation.
- Later, carefully controlled slash commands.

Mattermost must not store the final state of approvals, payments, archive decisions, or risk changes. It can reference records, but Frappe remains the authority.

## Frappe Custom App Strategy

Create one source-controlled Frappe app:

```text
pksp_erp/
  pksp_erp/
    doctype/
      payment_claim/
      correspondence_letter/
      decision_request/
      engineering_change/
      risk_warning/
      qhse_issue/
      procurement_intelligence_record/
    api/
      workflow.py
      reports.py
      mattermost.py
    hooks.py
    permissions.py
    notifications.py
```

The app should avoid forking ERPNext core. ERPNext should be extended through custom DocTypes, hooks, whitelisted methods, reports, permissions, fixtures, and configuration.

### Custom DocTypes

| PKSP Concept | Frappe/ERPNext Representation |
|--------------|-------------------------------|
| Payment Claim | Custom DocType linked to Supplier, Project, Contract, Purchase Invoice, Payment Entry, and attachments. |
| Correspondence Letter | Custom DocType for incoming, outgoing, and internal letters with status, owner, archive state, and linked files. |
| Decision Request | Custom DocType for site/head-office decision review and audited exceptions. |
| Engineering Change | Custom DocType for cost, delay, quality, procurement, warehouse, contract, and budget impact review. |
| Risk Warning | Custom DocType for board-visible urgency, exposure, owner, decision needed, and delay days. |
| Procurement Intelligence Record | Custom DocType or report layer over supplier, item, quotation, price history, and external references. |
| QHSE Issue | Custom DocType linked to project, standard, risk, severity, owner, and closure status. |
| HR Request / Career Path | Frappe HR where possible, custom DocTypes where PKSP policy requires it. |

### Workflow Methods

Use Frappe Workflow where it fits, but put critical PKSP transitions behind explicit server-side methods.

Example API surface:

```text
POST /api/method/pksp_erp.api.workflow.submit_payment_claim
POST /api/method/pksp_erp.api.workflow.approve_payment_claim
POST /api/method/pksp_erp.api.workflow.return_payment_claim
POST /api/method/pksp_erp.api.workflow.lower_risk_urgency
POST /api/method/pksp_erp.api.workflow.submit_site_input
POST /api/method/pksp_erp.api.workflow.finalize_correspondence_letter
```

Each method must:

- Load the record as the authenticated user.
- Check role, user, project, department, workflow stage, and record ownership.
- Validate required fields and required reasons.
- Update state in one transaction.
- Write audit/history entries.
- Return the next owner, next status, and user-facing message.
- Send Mattermost notification when the next action changes.

## Next.js UI Strategy

The Next.js app should be a backend-for-frontend, not a second ERP. It should call Frappe from server-side code and never expose ERP API tokens to browser JavaScript.

Recommended responsibilities:

| UI Area | Behavior |
|---------|----------|
| Work Desk | Show "Needs My Action", "My Requests", returned items, reminders, deadlines, and quick create actions. |
| Purchase Requests | Guided Persian forms, line items, attachments, approval history, previous prices, and next action. |
| Finance Queue | Claims, invoices, commitments, due dates, delay reasons, payment priority, and drill-down. |
| Correspondence/DCC | Letter lifecycle, templates, archive readiness, version status, and rejection/return reasons. |
| Board Dashboard | Blockers, exposure, urgent decisions, delayed approvals, unfinished contracts/documents, and next owner. |
| Project Control | Project status, risks, milestones, blockers, financial exposure, and linked records. |
| Admin Control | Safe configuration pages only for rules approved for configuration. |
| Reporting | Metrics must drill into exact records, owner, status, delay reason, and next action. |

### Next.js API Pattern

Use server-side wrappers for Frappe:

```text
src/lib/frappe/client.ts
src/lib/frappe/session.ts
src/app/(work)/payment-claims/[name]/page.tsx
src/app/api/mattermost/slash/route.ts
```

Client-side components may render tables, filters, dialogs, and charts, but record writes go through server actions or route handlers that call Frappe methods.

### UI Invariants

- Persian labels and RTL layout are first-class.
- Jalali dates are display-level; authoritative timestamps remain standard server timestamps.
- Buttons for forbidden actions are hidden or disabled with a clear reason.
- Every workflow detail page shows owner, status, deadline, history, next action, attachments, comments, and decision record.
- Dashboards always drill down to records, not only charts.

## Forms And Task Management

ERPNext/Frappe should hold the record definitions and validation rules. Next.js should provide the user-friendly form experience.

| Need | Recommended Approach |
|------|----------------------|
| Internal workflow forms | Next.js forms backed by custom Frappe DocTypes and whitelisted write methods. |
| Simple request intake | Frappe Web Forms where public-style or lightweight internal intake is enough. |
| Complex approvals | Next.js detail pages with Frappe workflow methods, required reasons, attachments, and audit. |
| User task lists | Frappe assignments, ToDo, workflow owners, deadlines, and custom report methods. |
| Team task visibility | Next.js work desk grouped by role, project, department, stage, and delayed days. |
| Chat reminders | Mattermost notifications that link back to the Next.js task or approval page. |

Task management should not become a separate isolated project board. A PKSP task is useful only when it is tied to the source record: purchase request, payment claim, letter, engineering change, QHSE issue, decision request, or project risk.

## Mattermost Integration Strategy

Start with low-risk notifications. Add commands later after identity mapping and audit are verified.

### Phase 1: Incoming Webhooks

Create Mattermost webhooks for:

| Channel | Notifications |
|---------|---------------|
| `pksp-board` | Urgent decision requests, risk warnings, delayed executive approvals. |
| `pksp-finance` | Payment claims, invoices, pending payments, finance review queues. |
| `pksp-procurement` | Purchase requests, quotation needs, supplier review. |
| `pksp-dcc` | Letters returned, archive required, document control blockers. |
| `pksp-qhse` | Quality/safety review requests and unresolved risks. |

Webhook messages should contain:

- Record title and number.
- Current status.
- Current owner or responsible group.
- Deadline or delayed days.
- One safe link to the Next.js detail page.

### Phase 2: Slash Commands

Add a Mattermost command:

```text
/pksp status PC-2026-00042
/pksp my-actions
/pksp risk PRJ-001
```

Mattermost sends requests to:

```text
POST https://ops.pkspco.com/api/mattermost/slash
```

The route handler must verify the Mattermost token, map the Mattermost user to a Frappe user, call Frappe as that user or through a permission-checking service account, and return an ephemeral response for private data.

### Phase 3: Controlled Actions

Direct approval from chat is deferred. The safe first pattern is:

1. Mattermost notification appears.
2. User clicks "Open Approval".
3. Next.js opens the full record with attachments, history, and required reason fields.
4. User confirms action.
5. Frappe records the decision and audit entry.
6. Mattermost receives a state-change notification.

Only low-risk actions should be considered for direct chat commands after identity, audit, and permission behavior are proven.

## API Contracts

### Read APIs

Use Frappe resource APIs for simple list/detail reads when default permissions are enough:

```text
GET /api/resource/Payment Claim?fields=["name","status","owner"]
GET /api/resource/Payment Claim/PC-2026-00042
```

Use custom report methods for dashboard views that need joins, derived status, aging, or permission-aware aggregation:

```text
GET /api/method/pksp_erp.api.reports.work_desk
GET /api/method/pksp_erp.api.reports.board_dashboard
GET /api/method/pksp_erp.api.reports.finance_queue
```

### Write APIs

Use custom methods for all workflow actions:

```text
POST /api/method/pksp_erp.api.workflow.approve_purchase_request
POST /api/method/pksp_erp.api.workflow.return_purchase_request
POST /api/method/pksp_erp.api.workflow.mark_payment_claim_paid
POST /api/method/pksp_erp.api.workflow.archive_letter
```

Every write response should return:

```json
{
  "name": "PC-2026-00042",
  "doctype": "Payment Claim",
  "status": "finance_approved",
  "next_owner": "finance_manager@example.com",
  "message": "Payment claim approved and routed to payment scheduling."
}
```

### Mattermost APIs

Next.js route handlers:

```text
POST /api/mattermost/slash
POST /api/mattermost/interactive
```

Frappe outbound notification helper:

```text
pksp_erp.api.mattermost.send_record_notification(record, event_type)
```

## Identity And Security

Preferred identity model:

1. Use one identity provider for ERPNext, Next.js, and Mattermost if possible.
2. Use OAuth/OIDC or SSO for user login.
3. Use email as the shared identity key across systems.
4. Store any service tokens only in server-side environment variables.
5. Keep ERPNext/Frappe as the final permission authority.

Security requirements:

- No Frappe API keys in browser JavaScript.
- No Mattermost webhook secrets in browser JavaScript.
- Attachments are downloaded only through permission-checked routes.
- Next.js must not cache private user-specific data publicly.
- Slash commands must return private/ephemeral responses unless the data is explicitly safe for the channel.
- AI features must obey the same permissions as the user and must not submit sensitive final actions without confirmation.

## Mapping To PKSP Target Modules

| PKSP Module | ERPNext/Frappe Base | Custom PKSP Work |
|-------------|---------------------|------------------|
| F1 Work Desk | Assignments, ToDo, reports | Role-specific Next.js desk and pending-action aggregation. |
| F2 Workflow Core | Workflow, DocTypes, Version/history | Explicit methods, owner/deadline/next-action model, audit rules. |
| F3 Purchase Requests | Buying, Material Request, Purchase Order | PKSP authority matrix, previous price context, stage-aware visibility. |
| F4 Finance Queue | Accounts, Payment Entry, Purchase Invoice | Payment claim lifecycle, delay reasons, payment priority, board exposure. |
| F5 Correspondence/DCC | Attachments and custom DocTypes | Letter lifecycle, archive control, templates, version/finalization status. |
| F6 Project/Board Control | Projects, reports, dashboards | Board decision queue, risk exposure, warning popups, drill-down. |
| F7 Site Review | Custom DocTypes | Site input gate for risky head-office actions. |
| F8 Engineering Change | Projects, stock, quality | Multi-discipline impact review and final decision record. |
| F9 Procurement Intelligence | Supplier, item, quotation, price list | Supplier history, imported references, market context, evidence display. |
| F10 Warehouse/Materials | Stock, Warehouse, Stock Entry | Material blockers linked to purchases, payments, and changes. |
| F11 HR/Careers | Frappe HR | Career paths, recruitment approval, skills/training progression. |
| F12 QHSE | Quality module | Safety/quality risk workflows and mandatory review gates. |
| F13 Admin Control Room | Roles, permissions, fixtures, settings | Audited business-rule configuration and limited-admin scopes. |
| F14 Reporting/KPIs | Reports, dashboards | PKSP-specific dashboards with drill-down to exact delayed records. |
| F15 AI Assistant | APIs and permissioned data access | Drafting, summaries, lookup, rule explanation, human confirmation. |

## Implementation Path

### Phase 0: Proof Of Concept

Duration: 2-3 weeks.

Build a small ERPNext/Frappe site and prove:

- Persian/RTL feasibility.
- Jalali display approach.
- One purchase request flow with PKSP roles.
- One payment claim custom DocType and workflow.
- One correspondence custom DocType and attachment flow.
- Mattermost notification from Frappe to a test channel.
- Next.js page that reads a Frappe record and performs one safe workflow action.

Decision gate: continue broad implementation only if permissions, audit, UX, and workflow behavior satisfy PKSP safety requirements.

### Phase 1: ERP Foundation

- Install and configure ERPNext/Frappe.
- Configure company, users, departments, projects, cost centers, suppliers, items, warehouses, roles, and naming series.
- Create `pksp_erp` app.
- Add source-controlled fixtures and setup scripts.
- Configure backups, staging, production, monitoring, and restore drill.

### Phase 2: Core Workflow Build

- Build purchase requests, payment claims, correspondence, documents, tasks, and meetings according to the approved backlog phase.
- Import or manually recreate only verified data needed for launch.
- Test stage visibility, attachments, audit, reports, dashboard behavior, and browser journeys.

### Phase 3: Management Control

- Add board dashboard, risk warnings, financial exposure, decision queue, delayed approvals, and site input gates.
- Add Mattermost notifications for high-value events.

### Phase 4: ERP Expansion

- Add engineering change impact review, warehouse/material checks, procurement intelligence, payment prioritization, HR, QHSE, and admin control.
- Keep each module behind business-owner acceptance and permission tests.

### Phase 5: Cutover

Cut over only after:

- Required workflows are accepted by business owners.
- Data import is rehearsed where data import is needed.
- Restore drill passes.
- Production smoke test passes.
- Users are trained.
- Rollback plan is written and accepted.

## Risks And Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| ERPNext configuration becomes hidden business logic | Hard to review and debug | Put critical transitions in source-controlled methods and fixtures. |
| Next.js becomes a second ERP | Conflicting state and audit gaps | All writes go through Frappe APIs; no final state stored only in Next.js. |
| Mattermost actions bypass review | Unsafe approvals | Start with links only; defer direct chat approvals. |
| Persian/RTL/Jalali support is incomplete | Poor adoption | Prove in Phase 0 before broad implementation. |
| Data import is underestimated | Cutover risk | Import only verified data first; rehearse import; keep rollback path. |
| Permissions differ from current stage-aware model | Information leakage | Permission tests for list, detail, report, attachment, and action access. |
| Odoo-style open-core surprise is avoided but ERPNext customization still grows | Long-term maintenance cost | Avoid core forks; document custom app boundaries and review every module. |

## Acceptance Criteria

The architecture is ready for production rollout only when:

1. A proof of concept demonstrates one complete workflow in ERPNext, Next.js, and Mattermost.
2. PKSP can enforce stage-aware visibility for list, detail, report, attachment, and workflow actions.
3. Critical transitions are source-controlled and auditable.
4. Persian RTL and Jalali display are acceptable to real users.
5. Next.js can deliver the work desk and board dashboard without duplicating ERP state.
6. Mattermost notifications link users to the correct action page and do not leak private data.
7. Backup, restore, monitoring, and rollback are documented for the new stack.
8. PKSP leadership approves production rollout.

## Source Notes

Local PKSP sources:

- [Full PKSP Internal Platform PRD](../08-prd/PRD-2026-001-pksp-full-platform.md)
- [ERPNext MVP Phased Plan](../07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
- [ERPNext And Next.js System Design Base](erpnext-nextjs-system-design-base.md)

External sources reviewed:

- [ERPNext Docs](https://docs.erpnext.com/)
- [Frappe Framework Docs](https://docs.frappe.io/framework/user/en)
- [Frappe REST API](https://docs.frappe.io/framework/user/en/api/rest)
- [Frappe Web Forms](https://docs.frappe.io/framework/v15/user/en/web-form)
- [Odoo Licenses](https://www.odoo.com/documentation/19.0/legal/licenses.html)
- [Odoo Editions](https://www.odoo.com/page/editions)
- [Axelor Open Suite](https://axelor.com/axelor-open-suite/)
- [Tryton Docs](https://docs.tryton.org/latest/index.html)
- [Mattermost Integrations](https://docs.mattermost.com/integrations-guide/)

## Open Questions

| Question | Owner Needed |
|----------|--------------|
| Which identity provider should be shared across ERPNext, Next.js, and Mattermost? | IT / security |
| Which existing source records must be imported, and which should stay outside the MVP? | Product owner / operations |
| Which Mattermost channels and notification rules are acceptable for sensitive financial or HR data? | Department owners |
| Which ERPNext modules should be enabled in the first production cutover? | Product owner / implementation lead |
