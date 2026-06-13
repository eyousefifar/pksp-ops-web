# 05 — Phased Implementation Plan

> **Status**: Approved implementation plan  
> **Date**: 2026-06-10  
> **Scope**: Persian CRM MVP — 6 phases from scaffold to pilot

---

## Phase 0: Scaffold CRM Domain

**Duration**: 1-2 days  
**Goal**: Create the CRM domain skeleton, verify ERPNext connectivity, and prove the data pipeline end-to-end.

### Instructions

1. Create `src/domains/crm/` folder structure (adapters, components, screens, usecases).
2. Write `model.ts` with Zod schemas for Lead, Opportunity, Customer, Contact, Communication.
3. Write `copy.ts` with Persian labels.
4. Write `crm-errors.ts` adapter for error normalization.
5. Write first adapter pair: `fetch-lead.ts` + `parse-lead.ts`.
6. Verify `fetchLead()` works against local ERPNext (return raw JSON).
7. Write a simple test: `parse-lead.test.ts` that validates a mock Frappe response.
8. Add CRM navigation item to app shell sidebar.

### Deliverables

- `src/domains/crm/` folder with model, copy, index, and first adapter
- Passing Zod schema test for Lead
- Verified Frappe connectivity for Lead DocType
- CRM nav item in sidebar

### Acceptance Criteria

- `fetchLead("LEAD-2026-00001")` returns valid data from local ERPNext (or handles not-found gracefully).
- `parseLead()` validates the response without errors.
- Zod schema catches invalid data (missing required fields).
- CRM nav item is visible and RTL-aligned.

### Tests

- `src/domains/crm/adapters/frappe/parse-lead.test.ts`
- `src/domains/crm/model.test.ts`
- Playwright: CRM nav item is visible in sidebar

### Rollback

- Delete `src/domains/crm/` folder.
- No production data touched.

---

## Phase 1: Lead Management

**Duration**: 3-4 days  
**Goal**: Full Lead CRUD — list, detail, create, edit, status updates.

### Instructions

1. Write all Lead adapters: list, detail, create, update, delete.
2. Write Lead screens: list, detail, create.
3. Write Lead components: list item, detail header, form, status badge.
4. Write server actions: `create-lead-action.ts`, `update-lead-action.ts`.
5. Create page routes: `/crm/leads`, `/crm/leads/[name]`, `/crm/leads/new`.
6. Add filters to lead list: by status, source, territory, search by name.
7. Add activity timeline to lead detail (fetch Communications).
8. Implement "Convert to Opportunity" action.

### Deliverables

- Lead list page with filters and pagination
- Lead detail page with header, actions, activity timeline
- Lead create/edit form with validation
- "Convert to Opportunity" flow
- All Persian labels and RTL layout

### Acceptance Criteria

- User can create a lead with name, company, email, phone, source, territory.
- Created lead appears in the list immediately.
- User can view lead detail with all fields.
- User can update lead status.
- User can convert lead to opportunity (creates Opportunity with `opportunity_from: "Lead"`).
- Activity timeline shows communications linked to the lead.
- Forbidden actions are hidden for users without permission.
- Empty state shows "سرنخی یافت نشد" with "ثبت سرنخ جدید" action.

### Tests

- Unit: all Lead adapters parse correctly
- Component: LeadForm validates fields, shows errors
- Component: LeadStatusBadge renders correct Persian label
- e2e: Create lead → view detail → update status → convert to opportunity
- e2e: Permission test — non-sales user cannot see create button

### Rollback

- Remove Lead page routes.
- Lead data remains in ERPNext (no data loss).

---

## Phase 2: Opportunity & Pipeline

**Duration**: 3-4 days  
**Goal**: Opportunity CRUD + visual sales pipeline.

### Instructions

1. Write all Opportunity adapters: list, detail, create, update.
2. Write Opportunity screens: list, detail, create.
3. Write Opportunity components: card, form, pipeline column.
4. Write server actions for opportunity CRUD.
5. Create page routes: `/crm/opportunities`, `/crm/opportunities/[name]`, `/crm/opportunities/new`.
6. Build Pipeline screen (`/crm/pipeline`): column per sales stage, cards per opportunity.
7. Add pipeline metrics: count and total amount per stage.
8. Implement "Mark as Lost" and "Mark as Won/Converted" actions.

### Deliverables

- Opportunity list, detail, create pages
- Pipeline dashboard with stage columns
- Opportunity amount in IRR with Persian formatting
- Probability slider/input
- Expected closing date (Jalali picker / ISO storage)

### Acceptance Criteria

- User can create an opportunity from a lead or from scratch.
- Opportunity list shows amount, stage, probability, expected close date.
- Pipeline view groups opportunities by sales stage.
- Pipeline shows count and total amount per stage.
- User can move opportunity between stages (via edit or drag in future).
- "Mark as Lost" requires a reason field.
- Persian labels for all sales stages.

### Tests

- Unit: Opportunity adapter tests
- Component: Pipeline metric calculation
- e2e: Create opportunity → move stage → mark as lost with reason
- e2e: Pipeline page loads with correct stage counts

### Rollback

- Remove Opportunity and Pipeline routes.
- Opportunity data remains in ERPNext.

---

## Phase 3: Customer & Contact

**Duration**: 2-3 days  
**Goal**: Customer profiles and linked contacts.

### Instructions

1. Write Customer adapters: list, detail, create, update.
2. Write Customer screens: list, detail, create.
3. Write Contact adapters: list, detail, create, update.
4. Write Contact screens: list, detail, create.
5. Create page routes for customers and contacts.
6. Link contacts to customers via Contact `links` child table.
7. Show customer detail with linked contacts list.
8. Show "Converted From" link (Lead → Customer) if applicable.

### Deliverables

- Customer list, detail, create pages
- Contact list, detail, create pages
- Customer detail shows linked contacts
- Contact detail shows linked customers/leads

### Acceptance Criteria

- User can create a customer with type, group, territory.
- User can create a contact and link it to a customer.
- Customer detail page shows all linked contacts.
- Contact list can be filtered by linked customer.
- Converted leads show the linked customer.

### Tests

- Unit: Customer and Contact adapter tests
- e2e: Create customer → add contact → view customer detail with contact
- e2e: Convert lead → verify customer is created with lead link

### Rollback

- Remove Customer and Contact routes.
- Customer/Contact data remains in ERPNext.

---

## Phase 4: Activities & Communications

**Duration**: 2-3 days  
**Goal**: Activity logging across all CRM entities.

### Instructions

1. Write Communication adapters: list, create.
2. Write Activity components: timeline, timeline item, log activity form.
3. Add activity timeline to Opportunity detail, Customer detail, Contact detail.
4. Implement quick activity actions: Log Call, Add Note, Schedule Meeting.
5. Activity form: subject, medium (Phone/Email/Meeting/Visit/Note), content, date.
6. Show activity counts on list cards (e.g., "3 activities" on lead list item).

### Deliverables

- Activity timeline on all detail pages
- Log activity form (dialog or inline)
- Activity type icons with Persian labels
- Activity count badges on list items

### Acceptance Criteria

- User can log a phone call on a lead.
- Logged activity appears in the timeline immediately.
- Timeline shows activities in reverse chronological order.
- Activity count is visible on list items.
- Different activity types have distinct visual indicators.

### Tests

- Unit: Communication adapter tests
- Component: ActivityTimeline renders items in correct order
- e2e: Log activity → verify timeline update

### Rollback

- Remove activity components from detail pages.
- Communication data remains in ERPNext.

---

## Phase 5: Dashboard & Reports

**Duration**: 2-3 days  
**Goal**: Management-visible pipeline metrics and conversion analytics.

### Instructions

1. Build CRM dashboard at `/crm` (redirects to `/crm/pipeline` or shows overview).
2. Add metric cards: Total Leads (Open), Total Opportunities, Total Customers, Total Revenue (Expected).
3. Add conversion funnel: Leads → Opportunities → Customers.
4. Add aging report: Opportunities by expected close date (overdue, this week, next week).
5. Add source report: Leads by source (pie/bar chart).
6. Ensure all metrics drill down to filtered lists.

### Deliverables

- CRM overview dashboard
- Pipeline stage metrics
- Conversion funnel visualization
- Aging report
- Source breakdown report

### Acceptance Criteria

- Dashboard shows accurate counts matching ERPNext data.
- Every metric card links to a filtered list.
- Conversion funnel shows correct ratios.
- Aging report shows overdue opportunities highlighted.
- All reports respect user permissions.

### Tests

- Unit: Dashboard metric calculation logic
- Component: Metric card renders correct Persian-formatted amount
- e2e: Dashboard loads, metrics match list counts
- e2e: Click metric → filtered list opens

### Rollback

- Remove dashboard components.
- No data affected.

---

## Phase 6: Pilot Hardening

**Duration**: 2-3 days  
**Goal**: Make CRM MVP safe for real users.

### Instructions

1. Run full test suite: unit, component, e2e.
2. Complete permission audit: list, detail, create, edit, delete for each role.
3. Run mobile/RTL browser checks on all CRM pages.
4. Test with Persian digits in form inputs.
5. Verify Jalali date display is correct across all screens.
6. Test error states: network failure, Frappe down, permission denied.
7. Write CRM-specific runbook: common issues, how to add a new sales stage.
8. Freeze scope except critical fixes.

### Deliverables

- All tests passing
- Permission audit report
- Mobile/RTL verification screenshots
- CRM runbook
- Known issues list
- Go/no-go note

### Acceptance Criteria

- All critical CRM journeys pass in browser.
- Permission tests confirm no data leakage.
- Mobile layout is usable (not perfect, but usable).
- Persian labels are complete (no English placeholders).
- Error states explain what to do next.

### Tests

- Full backend suite (if custom methods added)
- Full frontend Vitest suite
- Full Playwright e2e suite
- Manual mobile browser check
- Manual RTL layout check

### Rollback

- Revert CRM routes to placeholders if critical issues found.
- CRM data in ERPNext is unaffected.

---

## Component Build Order (Within Each Phase)

Build components in this order to maximize reuse:

1. Status badge registry (all CRM statuses)
2. Empty/loading/error states for CRM
3. List item cards (Lead list item, Opportunity card)
4. Detail header (reusable pattern)
5. Form field wrapper (CRM-specific labels + validation)
6. Activity timeline item
7. Activity timeline container
8. Pipeline column
9. Pipeline dashboard grid
10. Metric card
11. Filter bar
12. Search box

## Best Practices by Phase

| Phase | Practice |
|-------|----------|
| 0 | Prove data pipeline before building UI. |
| 1 | Get Lead working end-to-end before touching Opportunity. |
| 2 | Build Opportunity list/detail first, pipeline view second. |
| 3 | Link contacts to customers immediately — don't build isolated contact book. |
| 4 | Add timeline to one entity first, then replicate to others. |
| 5 | Metrics must drill down. No decorative charts. |
| 6 | Test permissions first, polish second. |

## Post-MVP Enhancements (Not in Scope)

- Email integration (send/receive via Frappe Email Account)
- Calendar integration (meetings sync)
- Task integration (link CRM activities to Tasks domain)
- Quotation and Sales Order integration
- Advanced reporting (custom filters, exports)
- Mattermost notifications for CRM events
- AI-assisted lead scoring
