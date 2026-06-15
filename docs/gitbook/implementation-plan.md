# PKSP Two-Platform Implementation Plan

Last updated: 2026-06-02

## Purpose

This page turns the existing documents into one clear implementation plan for non-technical readers. It covers two platforms:

1. **Public Website**: `pkspco.com`, used by clients, partners, investors, job seekers, and the public.
2. **Internal ERP Platform**: `ops.pkspco.com`, used by PKSP staff for controlled internal operations.

The two platforms stay separate. They have different audiences, risks, data, permissions, and release cycles.

## Executive Decisions

| Decision | Meaning |
|----------|---------|
| Keep the website and ERP separate | No shared app, database, runtime, or deployment path. |
| Migrate before redesigning the website | Move the current public website safely first; redesign after staging is verified. |
| Build the internal ERP on ERPNext/Frappe | ERPNext/Frappe is the backend and system of record; Persian Next.js is the frontend. |
| Use custom architecture and code standards | Backend, frontend, data model, UI, permissions, and tests are reviewed against PKSP standards. |
| Review every code change | Timeline assumes small reviewable releases, code review, QA, and GitBook updates for each phase. |
| Keep GitBook readable for managers | Technical details remain available, but the first pages explain decisions, scope, owners, and gates. |

## Platform 1: Public Website

The public website should present PKSP as a serious renewable energy and decarbonization company. It should explain who PKSP is, what it does, what projects it delivers, and how clients or partners contact the company.

### Website Scope

| Area | Required Outcome |
|------|------------------|
| Brand and positioning | Renewable energy, solar power plants, flare gas recovery, energy efficiency, carbon reduction, self-consumption solutions. |
| Content | Home, About, Solutions, Projects, Sustainability/Impact, News, Careers, Contact, legal/privacy pages. |
| Migration | Move from NetAfraz to a separate Liara website app only after staging passes. |
| DNS and email | Preserve NetAfraz mail/MX/SPF/DKIM/DMARC records. Do not move nameservers in the first cutover. |
| Redesign | Use ACCIONA-style inspiration as a reference, adapted to PKSP's brand and content. |
| CMS | Optional later. Do not add CMS complexity until editing needs are confirmed. |

### Website Current State

- Live website: `https://pkspco.com`
- Current host: NetAfraz at `89.42.44.77`
- DNS authority: NetAfraz nameservers
- Mail: appears tied to NetAfraz DNS and IP records
- This repo has a `pksp-website/website-source` Next.js scaffold, but it is not yet a verified production source copy.
- The current production website source repo, exact build/export command, contact form behavior, redirects, SEO baseline, and analytics are still open items.

## Platform 2: Internal ERP Platform

The internal ERP uses ERPNext/Frappe as the backend and system of record, with a custom Persian RTL Next.js frontend for daily work. The product promise is:

> Every important item has an owner, status, deadline, history, next action, and decision record.

### ERP Architecture

| Layer | Product | Responsibility |
|-------|---------|----------------|
| Backend / system of record | ERPNext / Frappe | DocTypes, ERP modules, permissions, workflows, audit, files, reports, accounting, procurement, stock, HR, projects. |
| Custom app | `pksp_erp` | PKSP workflow methods, custom DocTypes, fixtures, reports, permissions, notifications, integration helpers. |
| Frontend | Next.js / React / Tailwind | Persian RTL work desk, forms, dashboards, queues, reports, browser e2e surface, backend-for-frontend route handlers. |
| Collaboration | Mattermost when approved | Notifications, status lookup, safe links back to the operational UI. |

Core rule: **Next.js displays and orchestrates; Frappe decides and records.**

Use the active ERP planning pack:

1. [ERPNext And Next.js System Design Base](docs/../pksp-platform/docs/01-architecture/erpnext-nextjs-system-design-base.md)
2. [ERPNext MVP Phased Plan](docs/../pksp-platform/docs/07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
3. [Frappe And ERPNext Backend Standards](docs/../pksp-platform/docs/04-code-standards/frappe-erpnext-backend-standards.md)
4. [Next.js Persian Frontend Architecture](docs/../pksp-platform/docs/04-code-standards/nextjs-persian-frontend-architecture.md)
5. [TDD And Browser E2E Strategy](docs/../pksp-platform/docs/04-code-standards/tdd-and-browser-e2e.md)

### Target ERP Modules

| Module | Plain-language outcome |
|--------|------------------------|
| Work Desk | Every user sees their own tasks, requests, returned items, deadlines, and next actions. |
| Workflow Core | Every workflow records owner, stage, deadline, comments, attachments, decisions, and history. |
| Purchase Requests | Procurement requests follow the correct authority path and expose the next owner. |
| Finance Queue | Claims, invoices, commitments, pending payments, delays, and priorities become visible. |
| Correspondence / DCC | Official letters and important documents have status, finalization, versioning, and archive control. |
| Project And Board Control | Leadership sees decision needs, blocked projects, exposure, urgency, and owners. |
| Site Decision Review | Risky head-office actions require site/project-manager input or an audited exception. |
| Engineering Change Review | Technical changes are reviewed for cost, delay, quality, procurement, warehouse, and contract impact. |
| Procurement Intelligence | Supplier history, previous prices, contracts, and evidence support buying decisions. |
| Warehouse And Materials | Stock, alternatives, unused material, and warehouse confirmation affect requests and payments. |
| HR And Careers | HR requests, recruitment needs, career paths, skills, training, and financial impact are trackable. |
| Quality / QHSE | Quality and safety risks become part of relevant decisions before approval. |
| Admin Control Room | Approved business rules can be configured safely and audited. |
| Reporting And KPIs | Managers can drill from a metric to delayed records, owner, reason, and next action. |
| AI Assistant | AI helps draft, summarize, search, and explain, but humans confirm every sensitive action. |

## Review And Delivery Model

The timeline below assumes PKSP will implement with a fully custom architecture and review every code change.

Each phase should follow this pattern:

1. Approve the phase scope and open questions.
2. Create or update the PRD for the phase.
3. Break the work into small reviewable tickets.
4. Implement ERPNext/Frappe backend behavior, Persian Next.js frontend, data, permissions, tests, and deployment changes together.
5. Review code line by line against PKSP standards.
6. Run functional, permission, data, and deployment checks.
7. Update GitBook before the phase is considered done.

No phase is accepted only because code exists. A phase is accepted when business users can run the workflow, the owner can review the code, the tests pass, and the GitBook explains the delivered behavior.

Use [PKSP Implementation Standards](implementation-standards.md) as the shared backend/frontend review standard for both platforms.

## Code Review Gates

Every implementation ticket should be small enough for line-by-line review. The reviewer should be able to answer these questions before approving:

| Gate | What must be true |
|------|-------------------|
| Business scope | The ticket links to an approved PRD, workflow, or GitBook requirement. |
| Backend standard | Data model, service layer, permissions, audit logging, validation, migrations, and rollback notes are clear. |
| Frontend standard | UI states, Persian/RTL behavior, accessibility, responsive layout, form errors, and empty/loading states are handled. |
| Data safety | Sensitive records, attachments, financial data, and personnel data obey the visibility rules for the current stage. |
| Tests | Unit, workflow, permission, reporting, and smoke tests cover the behavior touched by the change. |
| Operations | Environment variables, storage, backups, monitoring, and deploy steps are updated when affected. |
| Documentation | GitBook is updated before the ticket is considered done. |

## Timeline Assumptions

| Assumption | Effect on dates |
|------------|-----------------|
| One main implementation stream plus owner review | Timeline includes review/QA buffer and avoids pretending all modules can move at once. |
| Website and ERP can have some overlap | Website migration/redesign can finish earlier if someone handles it separately from ERP feature work. |
| Missing data arrives during early ERP phases | If authority matrix, organization data, cost centers, finance rules, or DCC rules are late, later dates move by the same delay. |
| Every code change is reviewed | Estimate includes about 30-40% capacity for review, rework, tests, and documentation. |

## ERP Phase Timeline

The authoritative ERP timeline is [ERPNext MVP Phased Plan](docs/../pksp-platform/docs/07-pilot-and-roadmap/erpnext-mvp-phased-plan.md). The active sequence is:

| Phase | Main Outcome | Decision Gate |
|-------|--------------|---------------|
| 0. Decision, POC, and scope freeze | One ERPNext + Next.js vertical slice proves permissions, audit, Persian RTL, and workflow action. | Continue broad build only if safety and UX are proven. |
| 1. Infrastructure foundation | Repeatable local/staging/production foundations, CI, backups, logs, and rollback skeleton. | Developer and staging environments are reproducible. |
| 2. ERP core configuration | Company, users, org, roles, projects/cost centers, fixtures, and test data. | Fresh site setup can reproduce required base configuration. |
| 3. System design and UI foundation | Persian RTL app shell, tokens, shared components, Jalali helpers, accessibility states. | Browser checks pass on desktop, tablet, and mobile. |
| 4. Frappe API and Next.js BFF foundation | Safe server-side Frappe client, session handling, schemas, route handlers/server actions. | Browser never receives Frappe credentials. |
| 5. Work desk, audit, and notifications | Needs-my-action, returned items, audit events, notification outbox, drill-down links. | Users see only permitted work and every item has next action. |
| 6. Document and attachment core | Secure document metadata, upload/download, permissions, version/finalization display. | Forbidden users cannot see or download restricted documents. |
| 7. Correspondence MVP | Letter lifecycle, secretariat rules, referrals, signing/approval, archive, history. | Full correspondence browser journey passes. |
| 8. Tasks MVP | Tasks tied to letters, meetings, and workflow records. | Assignees see and complete task work from the desk. |
| 9. Meeting MVP | Agenda, attendance, minutes, decisions, decision-to-task flow. | Meeting decisions become traceable tasks. |
| 10. Search and MVP reports | Permission-filtered search, queues, aging, archive status, drill-down metrics. | Reports do not leak restricted data. |
| 11. Pilot hardening | Full tests, restore drill, permissions review, training, support notes. | Business users can complete common work without developer help. |
| 12. Production rollout decision | Data import scope, staging rehearsal, rollback, production smoke checklist, approval. | Leadership approves production rollout. |

## Website Timeline Detail

| Step | Best-case date | Notes |
|------|----------------|-------|
| Source repo and build access | By 2026-06-09 | Required before accurate migration estimate. |
| Current site inventory | 2026-06-10 to 2026-06-30 | Pages, forms, redirects, assets, analytics, SEO, DNS, mail. |
| Liara staging as-is | 2026-07-01 to 2026-07-21 | Use Static if truly exported; use NextJS only if runtime features are needed. |
| Production cutover | 2026-07-22 to 2026-08-11 | Preserve NetAfraz mail records and keep old hosting for rollback. |
| Redesign/content MVP | 2026-08-12 to 2026-10-06 | Depends on approved copy, brand direction, project data, and images. |

## Data And Decisions Still Needed

| Area | Needed Data / Decision | Why It Matters |
|------|------------------------|----------------|
| Website source | Current production source repo, build/export command, and deployment path. | Required before staging or migration can be trusted. |
| Website content | Final page list, project facts, service copy, images, legal pages, careers info, contact recipients. | Required for redesign and nontechnical editing. |
| Website forms | Whether the contact form depends on NetAfraz/WordPress/PHP mail. | Affects hosting and rollback risk. |
| DNS and mail | Full NetAfraz DNS export, DKIM/DMARC records, and email owner. | Prevents website migration from breaking email. |
| ERP authority matrix | Transaction regulation PDF or approved authority table. | Required to map CFO, CEO, management reviewer, and finance authority correctly. |
| Organization data | Final divisions, departments, personnel, cost centers, and managers. | Required for routing, visibility, and reporting. |
| Finance reports | The first board/CFO reports that matter most. | Prevents building dashboards nobody uses. |
| DCC policy | Naming, versioning, finalization, archive, rejection, and retention rules. | Required before document control expansion. |
| HR/QHSE priority | Which HR and quality workflows enter first. | Prevents overbuilding low-priority modules. |
| External data policy | Allowed price/data sources and reliability/legal rules. | Required before automating supplier/market comparisons. |

## How Managers Should Use This Plan

- Use this page for sequence, dates, and decision gates.
- Use the internal ERP PRD for feature details.
- Use the website docs for migration and content decisions.
- Use the source coverage page to see which documents contributed to the plan.
- Keep every phase small enough for code review and user testing.
