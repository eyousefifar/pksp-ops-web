# ERPNext MVP Phased Plan

- **Status**: Implementation plan
- **Date**: 2026-06-02
- **Backend**: ERPNext / Frappe
- **Frontend**: Next.js / React / Tailwind / Persian RTL

This plan brings PKSP from architecture decision to a pilotable ERP MVP. It starts with infrastructure and shared foundations, then builds reusable components, then turns those components into modules and workflows.

## Inputs Reviewed

- `PKSP01_Requirements_Backlog.xlsx`
- `PKSP01_Product_Technical_Specification.docx`
- [ERPNext and Next.js System Design Base](../01-architecture/erpnext-nextjs-system-design-base.md)
- [ERPNext, Next.js, And Mattermost Target Architecture](../01-architecture/erpnext-nextjs-mattermost-target-architecture.md)
- [Next.js Persian Frontend Architecture](../04-code-standards/nextjs-persian-frontend-architecture.md)
- [Frappe and ERPNext Backend Standards](../04-code-standards/frappe-erpnext-backend-standards.md)
- [TDD and Browser E2E Strategy](../04-code-standards/tdd-and-browser-e2e.md)
- [ERPNext and Frappe Reference Snapshots](../09-reference/erpnext-frappe/README.md)

## Backlog Shape

The workbook contains 138 requirements.

| Phase | Count | Meaning |
|-------|-------|---------|
| Foundation | 17 | platform shell, identity, org, RBAC, security, audit, RTL/Jalali, notification center, integration base |
| MVP-1 | 43 | office automation core: correspondence, documents, tasks, meetings, search, mobile actions/signatures |
| MVP-2 | 54 | BPMS, project control, reporting dashboards, chat/work collaboration, goods/payment workflows |
| MVP-3 | 23 | HR, service desk, announcements, external integrations, OCR/scanning, advanced admin |
| MVP-4 | 1 | advanced intelligence |

Module counts:

| Module | Count |
|--------|-------|
| DOC | 18 |
| CORR | 17 |
| MEET | 17 |
| TASK | 14 |
| BPMS | 13 |
| PROJ | 13 |
| REPORT | 11 |
| SEC | 11 |
| PLAT | 9 |
| HR | 7 |
| CHAT | 4 |
| ORG | 2 |
| ANN | 1 |
| SERV | 1 |

## MVP Definition

The first pilotable MVP is:

1. ERPNext/Frappe installed and operational in staging.
2. `pksp_erp` custom app with source-controlled DocTypes, fixtures, workflow APIs, permissions, audit, and reports.
3. Next.js Persian RTL app shell at the operational UI layer.
4. Work desk with "Needs my action", returned items, and my requests.
5. Correspondence lifecycle.
6. Document repository and archive core.
7. Task management tied to letters, meetings, and workflow records.
8. Meeting management with minutes and decisions-to-tasks.
9. Permission-filtered search and simple reports.
10. Browser e2e for the critical user journeys.

Procurement/payment can be pulled earlier if PKSP decides finance and buying workflows are more urgent than the office automation sequence. Otherwise they belong to the next management-control release after MVP-1.

## Phase Gates

Every phase has:

- instructions
- deliverables
- acceptance criteria
- tests
- rollback/exit notes

No phase is accepted without updated docs and passing relevant tests.

## Phase 0: Decision, POC, and Scope Freeze

**Goal**: Prove ERPNext + Next.js can satisfy PKSP safety and Persian UX before committing to broad implementation.

Instructions:

1. Create a staging-only ERPNext/Frappe site.
2. Create a minimal `pksp_erp` app.
3. Create one custom DocType for a letter or payment request.
4. Create one Frappe workflow action method.
5. Create one Next.js page that reads the record and performs the action server-side.
6. Verify Persian RTL layout and Jalali display.
7. Verify audit entry and permission checks.
8. Send one Mattermost test notification only if channel/security rules are approved.

Deliverables:

- POC branch
- POC staging site
- one vertical slice
- POC decision note

Acceptance:

- Next.js can call Frappe without exposing credentials.
- Frappe blocks forbidden user action.
- UI is Persian and RTL.
- Audit trail records the action.
- Browser e2e covers the happy path and forbidden path.

Rollback:

- Delete POC site and containers.
- No production data is touched.

## Phase 1: Infrastructure Foundation

**Goal**: Create repeatable local, staging, and production-ready foundations.

Instructions:

1. Create repositories or workspace folders for `pksp_erp` and `pksp-ops-web`.
2. Configure Frappe Docker or approved server deployment.
3. Create local dev compose, staging compose, and production skeleton.
4. Configure MariaDB/PostgreSQL choice according to ERPNext support and deployment decision.
5. Configure Redis, workers, scheduler, storage, backups, and logs.
6. Configure Next.js environment variables and deployment target.
7. Add secret management rules.
8. Add CI skeleton for backend tests, frontend lint/test/build, and Playwright.
9. Document restore and rollback commands.

Deliverables:

- local dev startup guide
- staging environment
- production checklist draft
- CI pipeline draft
- backup/restore runbook draft

Acceptance:

- Developer can start ERPNext and Next.js locally.
- Staging deploy is reproducible.
- Secrets are not committed.
- Backup and restore drill passes on staging.
- Health checks exist for ERPNext, workers, database, Redis, storage, and Next.js.

Tests:

- Frappe test runner smoke
- `npm run lint`
- `npm run build`
- browser opens app shell

## Phase 2: ERP Core Configuration

**Goal**: Configure ERPNext's base records before custom workflows.

Instructions:

1. Configure company, fiscal settings, currency, and basic system settings.
2. Create departments, organization units, positions, and manager relationships.
3. Create users, employees, roles, role profiles, and user permissions.
4. Configure projects, cost centers, suppliers, items, warehouses only if in MVP scope.
5. Configure naming series for PKSP objects.
6. Export all important configuration as fixtures or setup scripts.
7. Create deterministic test fixtures for users and org data.

Deliverables:

- `pksp_erp` fixtures
- org/role matrix
- test data seed
- setup script

Acceptance:

- roles map to real PKSP responsibilities
- deactivated users cannot act
- users are scoped by department/project where required
- setup can run on a fresh staging site

Tests:

- role and user permission tests
- setup script idempotency test
- login/session smoke test

## Phase 3: System Design and UI Foundation

**Goal**: Build the Persian operational shell and reusable UI base.

Instructions:

1. Implement Next.js App Router shell.
2. Set `lang="fa"` and `dir="rtl"` for authenticated app.
3. Add local Persian font.
4. Add Tailwind tokens matching the measurement system.
5. Build layout: topbar, sidebar, content region, user menu, notification icon.
6. Build shared components: button, icon button, badge, status badge, table, empty state, error state, form field, textarea, select, date display, timeline.
7. Add Persian copy registry.
8. Add Jalali/date display helpers and digit normalization.
9. Add accessibility baseline: focus states, labels, keyboard behavior.

Deliverables:

- app shell
- shared UI components
- Persian copy registry
- design tokens
- component tests

Acceptance:

- shell renders in Persian RTL
- no English placeholder text in app shell
- responsive desktop/tablet/mobile layouts work
- components use documented measurements

Tests:

- component tests for status labels and form errors
- Playwright shell test at desktop/tablet/mobile widths
- browser visual verification

## Phase 4: Frappe API and Next.js BFF Foundation

**Goal**: Create the safe bridge between the Persian UI and ERPNext.

Instructions:

1. Implement `src/lib/frappe/client.ts`.
2. Implement session handling and authenticated server-side Frappe calls.
3. Add Frappe error normalization.
4. Add Zod schemas for common responses.
5. Implement Next.js route handlers/server actions for workflow writes.
6. Add request id/correlation id propagation.
7. Add no-store/private-cache rules for user-specific data.
8. Add API contract tests.

Deliverables:

- Frappe client
- session helpers
- common schemas
- API error handling
- first read/write contract tests

Acceptance:

- browser never receives Frappe credentials
- malformed backend responses fail fast in tests
- user-specific pages are not publicly cached
- Frappe permission errors display safe Persian messages

Tests:

- route handler tests
- schema tests
- forbidden action API test
- Playwright login/session test

## Phase 5: Work Desk, Audit, and Notifications

**Goal**: Give every user one operational home before building module screens.

Instructions:

1. Create Frappe report method `work_desk`.
2. Return needs-my-action, returned items, my open requests, overdue items, and recent notifications.
3. Implement `Workflow Audit Event`.
4. Implement `Notification Outbox`.
5. Implement Next.js dashboard page.
6. Build notification list UI.
7. Add drill-down links from every item.
8. Add audit timeline shared component.

Deliverables:

- work desk report API
- notification outbox
- audit event DocType
- Persian work desk page
- timeline component

Acceptance:

- user sees only permitted work
- every item has status, owner, due date/age, and next action
- drill-down links open correct detail page
- audit timeline can display workflow events

Tests:

- report permission tests
- audit creation tests
- dashboard component tests
- browser work desk journey

## Phase 6: Document and Attachment Core

**Goal**: Build secure document/file primitives used by correspondence, meetings, and workflows.

Instructions:

1. Define `PKSP Document` metadata over Frappe `File`.
2. Define classifications, tags, owner, project/department, archive state, and retention fields.
3. Implement file upload route/API.
4. Validate file type, size, linked record, and permission.
5. Implement permission-checked download route if direct Frappe file access is not sufficient.
6. Build document list, detail, metadata form, upload component, and attachment list component.
7. Add version/finalization display.

Deliverables:

- document DocType and API
- upload/download behavior
- document UI components
- attachment list component

Acceptance:

- allowed user can upload and download
- forbidden user cannot see title or download file
- metadata is searchable within permission scope
- version/finalization status is visible

Tests:

- file validation tests
- attachment permission tests
- browser upload/download journey

## Phase 7: Correspondence MVP

**Goal**: Deliver the first full business module.

Instructions:

1. Create `Correspondence Letter` DocType.
2. Create letter types: incoming, outgoing, internal.
3. Create secretariat and numbering rules.
4. Create lifecycle: draft, registered/submitted, referred, in review, returned, approved/signed, sent, archived, rejected, cancelled.
5. Create referral/paraph/action assignment.
6. Create print/template baseline.
7. Build list, create/edit, detail, action panel, attachment section, timeline, and archive queue.
8. Support mobile-critical actions.
9. Add search fields.

Deliverables:

- correspondence DocTypes
- workflow methods
- Persian UI screens
- templates/print baseline
- audit and notification integration

Acceptance:

- secretariat can register incoming/outgoing/internal letters
- user can create and submit a letter
- manager can approve/return/reject with reason where required
- DCC can archive or reject archive with reason
- status and owner are visible throughout
- history shows every transition

Tests:

- workflow transition tests
- required reason tests
- permission tests
- browser correspondence lifecycle
- mobile browser check

## Phase 8: Tasks MVP

**Goal**: Prevent actions from becoming forgotten notes.

Instructions:

1. Decide where to use Frappe ToDo and where PKSP needs custom task links.
2. Build quick task creation.
3. Support owner, due date, priority, status, comments, files.
4. Link tasks to letters, documents, meetings, and workflow records.
5. Show tasks in work desk.
6. Add progress/status updates.

Deliverables:

- task API/read model
- task list/detail UI
- task creation component
- task links from correspondence

Acceptance:

- task can be assigned to person/team
- assignee sees task in work desk
- task has status, due date, priority, comments, files
- source record shows linked tasks

Tests:

- task permission tests
- task link tests
- browser create/assign/complete task journey

## Phase 9: Meeting MVP

**Goal**: Convert meetings into traceable decisions and tasks.

Instructions:

1. Create `Meeting Record` and `Meeting Decision` DocTypes.
2. Support Persian calendar display, agenda, internal/external invitees, attendance, minutes, decisions.
3. Convert decisions to tasks.
4. Link meetings to documents/projects/letters where relevant.
5. Add reminder notifications.

Deliverables:

- meeting DocTypes
- meeting UI
- decision-to-task workflow
- meeting notifications

Acceptance:

- user can create meeting with agenda
- attendance and minutes can be recorded
- decision becomes task with owner and due date
- task appears in assignee work desk

Tests:

- meeting validation tests
- decision-to-task tests
- browser meeting-to-action journey

## Phase 10: Search and MVP Reports

**Goal**: Make records findable and management-visible without leaking restricted data.

Instructions:

1. Implement permission-filtered global search across correspondence, documents, tasks, meetings.
2. Implement saved filters for common queues.
3. Implement MVP reports: pending actions, aging, correspondence status, document archive status, meeting action completion.
4. Add exports only after permission and audit behavior are tested.
5. Add dashboard cards that drill down to exact records.

Deliverables:

- search API
- search UI
- report APIs
- report pages
- export baseline if approved

Acceptance:

- search returns only permitted objects
- reports drill down to exact records
- metrics show owner, status, age/delay reason, and next action
- exports are permission-safe and auditable

Tests:

- search leakage tests
- report filter tests
- browser search/report drill-down journey

## Phase 11: Pilot Hardening

**Goal**: Make MVP-1 safe for real users.

Instructions:

1. Run all backend, frontend, and browser tests.
2. Complete staging restore drill.
3. Complete permissions review with sample users.
4. Run mobile/RTL browser checks.
5. Train pilot users.
6. Write support/runbook notes.
7. Create pilot feedback channel and triage workflow.
8. Freeze scope except critical fixes.

Deliverables:

- pilot checklist
- training notes
- support runbook
- known issues list
- go/no-go note

Acceptance:

- all critical journeys pass in browser
- restore drill passes
- permissions review passes
- pilot users can complete common tasks without developer help

Tests:

- full backend suite
- full frontend suite
- Playwright e2e suite
- production-like smoke test on staging

## Phase 12: Production Rollout Decision

**Goal**: Decide whether MVP-1 is ready for production rollout.

Instructions:

1. Compare MVP-1 against the approved requirements and acceptance criteria.
2. Decide data import scope.
3. Rehearse data import on staging.
4. Prepare rollback plan.
5. Prepare DNS/deployment plan.
6. Get leadership approval.

Deliverables:

- data import plan
- rollback plan
- production smoke checklist
- approval note

Acceptance:

- no critical requirement gap remains unresolved
- rollback path is accepted
- production support owner is assigned

## Post-MVP-1: ERP Management Control Release

After MVP-1 is stable, build the next slices in this order unless business priority changes:

1. BPMS workflow engine primitives and electronic forms.
2. Goods request and warehouse fulfillment.
3. Payment request/payment claim queue.
4. Purchase/material request integration with ERPNext Material Request and Purchase Order.
5. Project planning/control and project dashboard.
6. Report builder/custom dashboards.
7. Mattermost notifications and safe slash status commands.

Do not start all of these at once. Each gets a vertical slice: DocType/config, API, Persian UI, audit, permissions, tests, browser journey.

## Component Build Order

Build reusable components in this order:

1. Persian app shell
2. status badge registry
3. table/list component
4. empty/loading/error states
5. form field components
6. action dialog/reason dialog
7. attachment list/uploader
8. audit timeline
9. notification item/list
10. date/amount display
11. search box/filter bar
12. report metric/drill-down card

Do not build a large generic component library before the first correspondence/document screens prove the components.

## Best Practices By Area

| Area | Practice |
|------|----------|
| Next.js | Server Components by default; route handlers/server actions for BFF; no public caching of private data. |
| React | Small components; client components only for interaction; serializable props across server/client boundary. |
| Tailwind | Use shared tokens and 4 px spacing grid; avoid arbitrary values. |
| Frappe | Custom app, explicit workflow methods, fixtures, permission tests, no core fork. |
| ERPNext | Reuse standard DocTypes before creating custom ones; map custom records to ERP documents where accounting/stock/project behavior matters. |
| Validation | Validate in Next.js for UX and in Frappe for authority. |
| Permissions | Frappe is final authority; reports/search/attachments must match detail permission. |
| Audit | Business-readable Persian audit messages for important state changes. |
| Testing | TDD for workflow actions; browser e2e for critical journeys. |
| Docs | Update GitBook docs before phase acceptance. |

## Do

- Start with POC and infrastructure.
- Build reusable foundations before module screens.
- Keep every phase small enough for line-by-line review.
- Treat Persian/RTL/Jalali as foundation, not polish.
- Keep business decisions in Frappe.
- Use Next.js to make ERPNext usable for PKSP roles.
- Test permission leakage in lists, details, attachments, reports, and search.
- Run browser checks before accepting user-facing work.

## Do Not

- Do not begin with dashboards before records and workflows are reliable.
- Do not import existing source data before the workflow is proven and the import scope is approved.
- Do not add AI, OCR, chat approvals, or report builder complexity before MVP-1 is stable.
- Do not duplicate ERP state in Next.js.
- Do not depend on raw ERPNext Desk screens as the main user experience for ordinary PKSP users.
- Do not call a phase complete without tests and docs.
