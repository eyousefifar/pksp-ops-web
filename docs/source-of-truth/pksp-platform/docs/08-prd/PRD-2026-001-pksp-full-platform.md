# PRD: PKSP Internal Platform

**Status**: Draft  
**PRD ID**: PRD-2026-001  
**Version**: 1.0  
**Author**: Codex, based on PKSP manager-chat requirements and current project docs  
**Date**: 2026-05-25

## Summary

PKSP needs a private internal platform for requests, approvals, documents, payments, project risk, site/head-office decisions, reporting, and AI-assisted work. The product promise is simple:

> Every important item has an owner, status, deadline, history, next action, and decision record.

The active implementation direction is an ERPNext/Frappe backend with a Persian RTL Next.js frontend. The original Opsflow Django MVP is now archived as business/reference material only; it should not guide new implementation except where its business rules are deliberately mapped into `pksp_erp`.

## Current Baseline

The active platform docs define ERPNext/Frappe as the backend and system of record, a source-controlled Frappe app named `pksp_erp` for PKSP-specific behavior, and a Persian RTL Next.js app as the white-labeled user shell.

| Area | Current Capability |
|------|--------------------|
| Backend foundation | ERPNext/Frappe local Docker sandbox and custom `pksp_erp` app exist. |
| Frontend foundation | Next.js App Router, React, Tailwind, Persian RTL shell, BFF routes, and ERPNext session bridge exist. |
| Document Control | Most mature vertical slice: document list/detail/create, metadata, versions, sharing, comments, archive, bulk operations, export, and retention/final-status flows where supported. |
| Live smoke coverage | Playwright scripts exist for ERPNext health and multiple document journeys. |
| Secondary modules | Correspondence is not MVP-ready; tasks, meetings, and reports remain placeholders or future-module work. |
| Deployment | Local integration is advanced; staging/production hardening, secrets, backup/restore, CI smoke gates, and release checklist remain required. |

## Product Direction

The platform should move PKSP from scattered follow-up to controlled operations:

- From paper, WhatsApp, Excel, verbal approvals, and lost files to structured workflows.
- From "where is this stuck?" to visible owner, reason, waiting time, and next action.
- From late board reporting to early risk and financial exposure visibility.
- From isolated head-office decisions to mandatory site/project-manager input for risky actions.
- From engineering changes with hidden impact to multi-department review before approval.
- From rigid ERP customization to configurable rules where it is safe, and explicit workflows where control matters.
- From manual form hunting to AI-assisted drafting, search, explanation, and status lookup.

## Users And Roles

| Role | Main Jobs |
|------|-----------|
| Employee / Requester | Create requests, attach files, track status, respond to returns, use assistant guidance. |
| Manager / Approver | Review, approve, reject, return, delegate, and unblock team work. |
| Finance / CFO Office | Review commitments, payments, invoices, claims, delays, budgets, and financial exposure. |
| Engineering | Submit changes, technical reviews, drawings/specification impact, alternatives. |
| Site Project Manager | Add local conditions, execution risk, permit/regulation checks, recommendation. |
| PMO / Project Control | Track project status, formulas, risks, milestones, blockers, and reports. |
| DCC / Correspondence | Control letters, document versions, finalization, archive quality, rejection reasons. |
| Procurement / Contracts | Review suppliers, contractors, quotes, lead times, contracts, price history, purchase risk. |
| Warehouse | Confirm stock, material availability, material movement, unused material impact. |
| HR / Admin | Leave, attendance, HR requests, career paths, recruitment needs, employee records. |
| Quality / QHSE | Quality/safety risk, rework, standards, inspections, issue closure. |
| CEO / Board | Decision queue, project risk, financial exposure, stuck approvals, final authority. |
| Main Admin | Company rules, permissions, workflows, thresholds, formulas, dashboards, limited admins. |
| Limited Admin | Area-specific configuration within permissions granted by Main Admin. |

## Product Principles

1. **Responsibility is always visible**: every active item must show who owns the next action.
2. **AI suggests, humans sign**: AI can draft and recommend; a human must click final actions.
3. **Risk cannot quietly disappear**: lowering risk urgency requires CEO/CFO permission and audit history.
4. **Board views are decision views**: show blockers, exposure, urgency, and owner, not decorative charts.
5. **Start from today forward**: build reliable data through daily use; import old data only when useful.
6. **Keep workflows explicit where control matters**: use configuration for thresholds, SLAs, forms, and visibility without hiding business logic.
7. **Audit everything important**: decisions, transitions, edits, returns, rejections, payments, archives, formulas, permissions, and AI-assisted final actions.

## Features

### F1. Work Desk

**Purpose**: Give each user one simple daily operating page.

**Build Requirements**

- Show "Needs My Action", "My Requests", returned items, reminders, deadlines, calendar items, and quick create actions.
- Tailor the first view by role: normal user sees personal work; manager sees approvals; board sees decision queue; DCC/finance/project users see their operational queues.
- Keep normal users away from complex dashboards on first entry.

**Acceptance**

- A user can open one page and understand what needs their action today, what they requested, what is overdue, and what to do next.

### F2. Workflow Core

**Purpose**: Make every business process traceable and actionable.

**Build Requirements**

- Every workflow item has type, owner, current status, current responsible user/group, deadline, related project/department, attachments, comments, history, and next action.
- Support draft, submit, approve, reject, return, edit after return, cancel where allowed, archive/close where relevant.
- Reject and return always require a reason.
- Add delegation, backup approver, SLA warning, and escalation after current pending-action pages are not enough.

**Acceptance**

- For any workflow item, users with access can answer: where is it, who owns it, how long has it waited, why is it delayed, and what action is required.

### F3. Purchase Requests

**Purpose**: Digitize procurement requests and authority routing.

**Build Requirements**

- Preserve current line-item purchase request flow: requester, department, cost center, needed date, items, quantity, unit, estimated price, attachments, comments, audit.
- Preserve current threshold behavior while mapping it to business authority: requests below 400,000,000 IRR follow manager then CFO authority; requests at or above 400,000,000 IRR require CEO/management authority before final finance completion.
- Add supplier, urgency, quotation, technical specification, project impact if delayed, and previous purchase reference.
- Keep current explicit workflow services and stage-aware visibility unless a future architecture PRD changes that.

**Acceptance**

- A purchase request follows the correct approval path, cannot skip required stages, records every decision, and exposes the next owner.

### F4. Payment Claims, Invoices, And Finance Visibility

**Purpose**: Make financial waiting points and payment delays visible.

**Build Requirements**

- Extend current payment claims into a broader finance queue for claims, invoices, approved commitments, pending payments, due dates, payment status, and delay reasons.
- Track current owner, stage, waiting time, approval history, amount, contractor/supplier, project, contract reference, and paid date.
- Provide delay KPIs by project, department, supplier, approval stage, approver, and reason.
- Add payment prioritization using due date, delay duration, approval completeness, project urgency, supplier importance, contract risk, amount, and operational dependency.

**Acceptance**

- Finance and management can identify unpaid/delayed items, where each one is stuck, who must act, why it matters, and which items should be handled first.

### F5. Correspondence And Document Control

**Purpose**: Control official letters and important documents without creating a full DMS too early.

**Build Requirements**

- Keep current letter lifecycle: create, submit, review, approve, send, archive, reject, return.
- Add templates, search, document links to requests/projects, and AI-assisted letter drafting.
- Add important-document version control: latest version, previous versions, editor, change reason, change time, and impact note.
- Add finalization flow: direct manager marks final; DCC archives or rejects with reason; rejected documents return to manager.
- Show important-document impact only to authorized roles such as CEO/admin where sensitive.

**Acceptance**

- A user can find the latest official document, see whether it is final/archived, understand rejected archive reasons, and trace important edits.

### F6. Project And Board Control

**Purpose**: Give leadership early control before risks become expensive.

**Build Requirements**

- Board dashboard answers six questions: what needs CEO/board decision, which projects are blocked/at risk, what financial commitments are pending/approved, which approvals are delayed, which contracts/documents are unfinished, and who owns the next action.
- Use a map for physical projects such as Zarch, Bahadoran, Neyriz, and office-based/non-location items.
- Use a red warning zone with urgency levels only: critical red, high red, watch red.
- Warning popups show issue, project/department, urgency, estimated exposure, owner, decision needed, delayed days, related documents, and approval status.
- Project managers may raise urgency freely; lowering urgency requires CEO/CFO permission and audit history.

**Acceptance**

- A board user can open the dashboard and decide which urgent item needs action first, who owns it, and what exposure is growing.

### F7. Site And Head-Office Decision Review

**Purpose**: Prevent costly head-office decisions from ignoring local project reality.

**Build Requirements**

- Detect important actions that affect payment, cost, schedule, quality, safety, contract, scope, technical plan, local authority, permit, or execution risk.
- Pause risky actions before commitment and route a decision request to the site project manager.
- Site project manager submits comment, local conditions, risks, permit/regulation check, estimated cost/delay impact, and recommendation.
- Store the site input in the official decision record even if final approval remains with head office or a decision group.
- Include local authority questions for county/city/power/oil authorities and duplicate-payment risk.

**Acceptance**

- A risky head-office action cannot continue without recorded site input or an explicit not-applicable decision with audit history.

### F8. Engineering Change Impact Review

**Purpose**: Prevent engineering changes from creating hidden cost, delay, quality, warehouse, procurement, or contract impact.

**Build Requirements**

- Trigger review for changes to drawings, specifications, technical instructions, bill of materials, construction method, material requirement, quality requirement, or execution plan.
- Required reviewers can include engineering, finance, site/project manager, warehouse, procurement, quality/QHSE, contracts, and management.
- Each reviewer records impact, comments, approval/rejection/revision request, and missing information.
- Final impact summary shows reason, affected project/document, estimated cost, delay, quality risk, procurement impact, warehouse/material impact, contract impact, budget impact, reviewer status, final decision, date, and decision owner.

**Acceptance**

- Serious engineering changes cannot reach final approval until all required reviews are submitted or explicitly waived by an authorized role.

### F9. Procurement Intelligence

**Purpose**: Help procurement and transaction committees make evidence-based buying decisions.

**Build Requirements**

- Store supplier/contractor profiles, resumes, previous projects, previous prices, contracts, performance notes, and supporting documents.
- Build purchase history from new requests first; import Hamkaran/Rahkaran Excel exports when useful; digitize paper history only when needed.
- Compare requested items with historical PKSP purchases and approved market references.
- Support source capture for Torob, Digikala, supplier websites, known vendors, and international references only after reliability/legal review.

**Acceptance**

- A procurement reviewer can see previous price, current reference range, source timestamp, supplier history, and supporting documents in the purchase context.

### F10. Warehouse And Materials

**Purpose**: Connect stock reality to purchases, payments, and engineering changes.

**Build Requirements**

- Show material availability, current stock, replacement options, unused stock caused by changes, and warehouse confirmation status.
- Link material movement and warehouse confirmation to project cost and invoice/payment review.
- Surface delays caused by missing warehouse confirmation.

**Acceptance**

- Purchase, payment, and change records show whether warehouse/material status is blocking the next action.

### F11. HR, Recruitment, And Career Paths

**Purpose**: Make employee administration and growth paths visible.

**Build Requirements**

- Support HR requests, leave, attendance visibility/correction, employee request history, and manager approval.
- Define career levels, role progression, required skills, trainings, experience, performance criteria, and next possible roles.
- Link recruitment requests to department/project need, budget approval, role requirements, and internal talent review before external hiring.
- Show promotion/salary/training financial impact where approval is needed.

**Acceptance**

- Employees can see their current role and next growth requirements; HR/managers can track requests, recruitment needs, and financial impact.

### F12. Quality And QHSE

**Purpose**: Make quality and safety part of operational decisions.

**Build Requirements**

- Require quality/QHSE review for relevant engineering changes and risky decisions.
- Track quality risks, safety risks, inspection requirements, standards compliance, rework, cost impact, delay impact, owner, and closure date.
- Report quality issue count, rework cost, rework caused by design changes, average closure time, and quality risk of approved changes.

**Acceptance**

- Relevant changes and decisions show quality/QHSE review status and impact before approval.

### F13. Admin Control Room

**Purpose**: Let PKSP adapt rules without expensive vendor-style customization.

**Build Requirements**

- Main Admin controls users, roles, permissions, departments, cost centers, workflow templates, status names, required fields, approval paths, financial thresholds, warning timers, escalation paths, board visibility, urgency rules, project formulas, document categories, and limited-admin scopes.
- Limited admins manage only their assigned area.
- Admin changes are audited with old value, new value, actor, date, reason, and approval if needed.

**Acceptance**

- A rule owner can change approved business rules without code changes where configuration is safe, and every admin change is traceable.

### F14. Reporting And KPIs

**Purpose**: Turn workflow data into operational control.

**Build Requirements**

- Provide project and department views for pending actions, aging, bottlenecks, cycle time, approval delay, payment delay, document archive status, commitments, risks, quality issues, and HR/workflow activity.
- Reports drill down to the underlying records.
- Exports support CSV/Excel where appropriate.
- KPIs should come from real system activity, not manual self-reporting where avoidable.

**Acceptance**

- A manager can click from a metric to the exact delayed records and see status, owner, delay reason, and next action.

### F15. AI Assistant And Voice Future

**Purpose**: Make the platform easier to use without giving AI decision authority.

**Build Requirements**

- Text-first assistant can explain rules, choose the right form, ask missing questions, prepare request drafts, summarize records, draft letters/comments, compare previous prices, find files, and report request status.
- AI must obey the same permissions as the current user.
- AI cannot submit, approve, reject, return, archive, pay, mark final, or change urgency without human preview and click.
- Add voice input only after text assistant workflows are reliable.

**Acceptance**

- AI-prepared actions are visible drafts with source/context where possible, and sensitive actions always require human confirmation.

## Product Data Concepts

These are product concepts for implementation planning, not approved migrations.

| Concept | Purpose | Key Fields |
|---------|---------|------------|
| `Request` | Shared business request envelope. | Type, requester, project, department, status, owner, current step, deadline, attachments, history. |
| `Approval` | Required or completed decision step. | Target, approver, role, due date, status, decision, comment, timestamp, escalation. |
| `Document` | Controlled file or official artifact. | Title, category, version, owner, related item, final status, archive status, impact note. |
| `Project` | Physical or non-physical initiative. | Name, type, location, manager, status, formulas, risks, exposure. |
| `DecisionRequest` | Risky action review record. | Trigger, project, creator, site input, reviewers, risk analysis, final decision. |
| `EngineeringChange` | Technical change under impact review. | Source document, change reason, affected scope, impacts, reviewers, decision. |
| `RiskWarning` | Board/management warning item. | Urgency, issue type, exposure, owner, decision needed, deadline, source. |
| `FinancialItem` | Claim, invoice, payment, commitment, or exposure. | Amount, currency, supplier, project, due date, approval status, payment status, priority. |
| `SupplierContractorProfile` | Procurement knowledge base entry. | Name, type, history, prices, contracts, resumes, performance notes. |
| `HRRequest` | HR workflow item. | Employee, request type, manager, status, effective date, financial impact. |
| `CareerPath` | Promotion and growth structure. | Role, level, next role, skills, trainings, performance, experience. |
| `QualityIssue` | Quality/QHSE issue or risk. | Project, severity, standard, cost impact, delay impact, owner, status, closure date. |
| `AIActionDraft` | AI-prepared action awaiting human confirmation. | User, intent, draft payload, source context, required confirmation, final status. |

## Rollout

The dates below assume work starts on **2026-05-27**, uses a fully custom architecture, and includes line-by-line code review, QA, documentation updates, deployment checks, and management acceptance. If required business data is late, the dependent phase moves by the same delay.

| Phase | Dates | Outcome | Main Scope |
|-------|-------|---------|------------|
| 0. Planning and standards | 2026-05-27 to 2026-06-30 | Scope, data gaps, architecture, frontend/backend standards, and review rules are approved. | GitBook baseline, authority/data questions, module boundaries, coding standards, release gates. |
| 1. Document Control MVP hardening | 2026-07-01 to 2026-08-11 | ERPNext-backed Document Control is safe for controlled internal testing. | Real users/roles/departments/cost centers, production smoke tests, backup verification, feedback triage, and Document Control acceptance. |
| 2. Daily operations | 2026-08-12 to 2026-10-06 | Users can work from one queue instead of paper/WhatsApp. | Work Desk, notifications/warnings, limited admins, document control, DCC archive, calendar. |
| 3. Management control | 2026-10-07 to 2026-12-01 | Board sees risk and decision needs early. | Board dashboard, project formulas, financial exposure, decision queue, risky head-office decision review. |
| 4. Project impact control | 2026-12-02 to 2027-02-09 | Changes, purchases, materials, and payments are reviewed with full impact. | Engineering change review, warehouse/material checks, procurement intelligence, payment prioritization. |
| 5. People, quality, and admin control | 2027-02-10 to 2027-04-06 | HR, QHSE, rules, and reporting become connected to operations. | HR requests, career paths, recruitment planning, quality issue tracking, QHSE reviews, admin control room, KPI drill-down. |
| 6. Assistant layer | 2027-04-07 to 2027-06-01 | Users operate faster through permission-aware AI support. | Text assistant first, then voice input and advanced external data automation only after text workflows are reliable. |
| 7. Broad rollout and stabilization | 2027-06-02 to 2027-07-14 | The platform is ready for wider staff use. | Training, monitoring, restore drill, feedback cleanup, support ownership, and operational handover. |

See the root [Master Implementation Plan](../../../implementation-plan.md) for the combined website and internal ERP program timeline.

## Non-Functional Requirements

- **Internal only**: no public registration or unauthenticated access.
- **Website separation**: the public website remains a separate project, app, domain surface, and deployment path.
- **Persian-first UI**: user-facing text is Persian RTL; code identifiers stay English.
- **Access control**: users see only records relevant to ownership, role, department, project, or workflow stage.
- **Auditability**: important actions have actor, timestamp, target, from/to status or value, and reason where required.
- **Attachment security**: downloads go through authenticated views and parent-record permission checks.
- **Operational safety**: production needs health checks, database/media backups, restore drill, rollback path, and media retention policy.
- **Architecture continuity**: keep ERPNext/Frappe as the system of record and Next.js as the Persian RTL operational shell unless an approved architecture PRD says otherwise.
- **Usability**: normal users start with their work and assistant, not complex analytics.

## Success Metrics

- Paper and WhatsApp approvals decrease.
- Approval and payment cycle time decrease.
- Fewer items have unknown status or owner.
- Manual follow-up calls decrease.
- More payments are on time and payment delay becomes explainable.
- More risky decisions include site/project-manager input before commitment.
- Engineering changes have complete required impact reviews before approval.
- Board sees blockers, financial exposure, and next owners earlier.
- DCC archive correctness improves.
- Workflow/report changes become cheaper and faster to adapt.
- AI usage grows through confirmed drafts, summaries, status lookups, and rule explanations.

## Open Questions

| Question | Why It Matters |
|----------|----------------|
| What is the full authority matrix from the transaction regulation PDF? | Needed to map direct manager, CFO, CEO, management reviewer, and finance reviewer precisely. |
| What are the final cost centers and organization chart? | Needed for routing, visibility, reports, and finance data. |
| What exact financial reports does the board want first? | Prevents building broad but unused finance dashboards. |
| Which external price/data sources are reliable and allowed? | Required before automating Torob, Digikala, supplier sites, exchange data, or currency rates. |
| What is the DCC naming/versioning/archive policy? | Needed before advanced document control implementation. |
| Which HR and quality workflows enter the first rollout? | Prevents overbuilding lower-priority modules too early. |
| Should project risk formulas be manual, automatic, or hybrid in v1? | Affects data source integration and audit expectations. |

## Acceptance Framing For This PRD

This PRD is ready for implementation planning when:

1. A manager can read it without chat history and understand what the platform must become.
2. A developer can identify the current baseline, the next build phase, and later expansion modules.
3. Each feature has a clear purpose, build requirements, and acceptance gate.
4. Current implemented workflows are clearly separated from target future capabilities.
5. AI/voice scope is explicitly assistant-first and human-confirmed.
6. Open questions are visible enough to become follow-up PRDs or implementation decisions.
