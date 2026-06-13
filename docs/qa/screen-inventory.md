# PKSP Ops Web Screen Inventory

Audit date: 2026-06-10

Continued audit pass: 2026-06-11

This inventory was generated from `src/app/**/page.tsx` and is used as the checklist for the ERPNext compatibility, feature, UI, and UX audit.

## Audit Notes

- Desktop route sweep used authenticated Browser checks against `http://127.0.0.1:3100` with local ERPNext at `http://localhost:8080`.
- Mobile route sweeps used a temporary `390x844` viewport, then reset the Browser viewport.
- Dynamic routes were checked with available live/fixture records where discoverable, including `DOC-0178`, CRM records, `EV00001`, `LEAVE-26-00002`, and work-desk fixture links.
- The 2026-06-11 mobile continuation used current live records `DOC-0199`, `LETTER-26-00005`, `t17520np44`, `EV00003`, `CRM-LEAD-2026-00046`, `CRM-OPP-2026-00019`, `QA Customer Contact Fields 1781121232045`, its primary Contact, and `LEAVE-26-00006`. Later on 2026-06-11, audit seed records `PKSP-ATT-26-0007` and `PKSP-EXP-26-0008` were created in the local ERPNext Docker site and used to check attendance and expense detail/edit routes. An audit-only `Projects User` role grant plus project seed records `PROJ-0001`, `TASK-2026-00001`, and `TS-2026-00001` were then used to check project, project-task, and timesheet dynamic routes; default project role and timesheet child-row blockers remain tracked in `QA-003` and `QA-039`, while the HR current-user Employee path is fixed in `QA-013`.
- Component and feature coverage is tracked in `docs/qa/component-feature-inventory.md`.
- Detailed defects are recorded in `docs/qa/issues.md`.

## Verification Summary

- ERPNext Docker stack: running and healthy.
- Next.js dev server: running on port `3100`.
- ERPNext health through Next.js BFF: passed.
- Lint/typecheck/unit tests: passed.
- Browser checks: second-pass desktop sweep covered 105 concrete URLs; second-pass mobile sweep covered 21 key surfaces. The 2026-06-11 continuation added 48 authenticated mobile route checks plus a signed-out mobile `/login?signedOut=1` check.
- Current source reconciliation: 58 `src/app/**/page.tsx` files, 5 API `route.ts` handlers, 309 non-test source files under `src/components`/`src/domains`, and 207 unique component/helper symbols; component inventory missing-symbol count is 0.
- Empty-submit validation: covered 14 create forms; document-create title focus is fixed in `QA-010`.
- Live smoke: basic CRM create passed, `QA-015` fixes non-empty Lead notes, and `QA-016` fixes activity create/reload detail parsing; focused CRM checks still found missing edit-route and contact mapping regressions. Document smokes passed except batch upload, with selected CSV export content fixed in `QA-008` and the documents-read login flake fixed in `QA-009`.
- Authenticated non-document workflow pass: correspondence, task, meeting, and leave create/detail/edit passed against ERPNext.
- Focused CRM pass: lead-to-opportunity conversion from `CRM-LEAD-2026-00046` to `CRM-OPP-2026-00019` passed and appeared in the pipeline.
- API route pass: authenticated `/api/auth/session`, `/api/erpnext/health`, document download, document preview, and document export passed; selected document export content is fixed in `QA-008`, and export filenames/download hints are fixed in `QA-014`.
- No-cookie API route pass: `/api/auth/session` returns a null user, `/api/erpnext/health` remains public/healthy, and document download, preview, and export APIs return HTTP 401 `login_required` without `pksp_session`.
- Documents management pass: folder/classification/custom-view/form-template panels now render disabled ERPNext-unavailable states in `QA-020`; live batch upload payload creation and scoped smoke coverage are fixed in `QA-021`.
- Documents detail pass: live `DOC-0001` rendered cleanly on desktop/mobile; OCR and digital-stamp backend methods are absent, and `QA-022` now renders disabled backend-unavailable panels instead of hiding them.
- Work desk/reports pass: `QA-001` fixed the missing `pksp_erp.api.reports.work_desk` path by reading standard ERPNext resource lists when the custom report method is absent. `QA-002` fixed fixture/error fallback links by routing sample queue IDs to module list pages; `QA-023` now marks `/reports` as a planned `MVP-2` placeholder instead of a live ERPNext report surface.
- Projects pass: after an audit-only project role grant, list/create/detail/edit routes for projects, project tasks, and timesheets render without overflow or console errors on desktop and mobile. Project and task writes are now browser-verified after the adapter body fix; `QA-024` fixes project-form label associations and blank optional cost submission. Baseline role setup and timesheet child rows remain tracked in `QA-003` and `QA-039`.
- HR attendance/expense pass: list/create routes render without overflow, HR adapter JSON body encoding is fixed in `QA-012`, and `QA-013` now preloads the current user's Employee so Browser create submissions succeeded as `PKSP-ATT-26-0009` and `PKSP-EXP-26-0010`; `QA-025` now fixes the remaining attendance/expense label associations and blank optional hours submission.
- Cross-form source scan originally found 42 additional hand-written label/control accessibility gaps across correspondence, meetings, tasks, leave, CRM, HR, and project forms; `QA-024`, `QA-025`, and `QA-026` now fix the scanned gaps.
- Cross-form numeric validation scan originally found optional-looking `valueAsNumber` fields that can silently block submit when blank; `QA-024`, `QA-025`, and `QA-027` now fix the known optional numeric traps.
- Focused task form Browser check found the `reference_name` input was only discoverable by placeholder, not by label; `QA-028` now fixes it with a visible `نام مرجع` label.
- List-filter feature pass originally found 13 non-document list routes accepted query filters/search in code but exposed no filter/search controls; `QA-029` now adds visible route-backed filters to all 13 affected list screens and Browser-verifies status, date-range, search, and reset flows.
- Multi-filter adapter pass originally found correspondence, meetings, leave, and expense appended repeated ERPNext `filters` params; `QA-030` now serializes combined filters as one array and Browser-verifies the prior meetings failure case.
- Detail/action link pass reconciled hardcoded and template app links against all 58 `src/app` page routes; the CRM customer/opportunity dead edit links are fixed in `QA-017`, and only the implemented Lead edit link remains.
- Global shell action pass originally found search/notification/settings affordances rendered as enabled dead controls on `AppShell` routes; `QA-031` now renders them disabled with explanatory titles until real actions exist.
- Detail error-state pass originally found 13 non-document detail screens collapsed backend/schema errors into `notFound()`; `QA-032` now preserves true 404s while rendering recoverable detail/section error states for non-404 and secondary-fetch failures.
- Mutation error-feedback pass originally found 17 non-document create/update actions discarded ERPNext error categories and returned static failure copy; `QA-033` now preserves safe Frappe status messages, including ERPNext 417 validation failures.
- List pagination pass found CRM lists already truncated live records at 20 and other non-document lists hard-capped their first result set; `QA-034` now adds route-backed previous/next pagination to all 13 affected list screens and Browser-verifies live CRM page 2 plus filtered pagination.
- List sorting pass found non-document operational lists hard-sort in adapters and expose no sort controls, unlike Documents; `QA-035` now adds route-backed sort controls, safe adapter order whitelists, and Browser-verifies filtered CRM sorting.
- List read-error pass found 14 non-document list/pipeline screens hid ERPNext error categories behind generic load-failed text; `QA-036` now renders safe list error states with module chrome, retry/create actions, and DocType context.
- Link-field control pass found ERPNext `Link` and `Dynamic Link` fields are rendered as plain text inputs without lookup/autocomplete controls on representative CRM/project forms; `QA-013` adds a current-user Employee suggestion for HR attendance/expense, while broader Link-field coverage remains in `QA-037`.
- CRM select-option pass found Lead and Customer selects/parsers omit valid ERPNext values (`Lead`, `Partnership`); see `QA-038`.
- Timesheet required-field pass found `/projects/timesheets/new` has no editor or payload support for ERPNext-required `time_logs`; see `QA-039`.
- Record-name navigation encoding pass found list/detail links and post-create redirects use `encodeURIComponent`, with dynamic routes decoding before fetch.
- CRM field-name pass found Lead/Opportunity source controls and lead filters use nonexistent `source` instead of ERPNext `utm_source`; see `QA-040`.
- Local stack refresh found Next.js and ERPNext health endpoints are OK, but the documented helper scripts are absent from the current repo; see `QA-041`.
- Current test coverage pass originally found eight non-document operational domains with zero colocated unit/component/adapter tests; `QA-024` through `QA-026` have since added focused form tests across several domains, while the broader coverage gap remains in `QA-042`.
- Auth source pass confirmed `/login` uses labeled controls and safe same-site redirects, sealed HTTP-only session cookies, and local-session clearing before best-effort ERPNext logout.
- Shared primitive pass originally found `Input`, `Select`, and `Textarea` validation messages were visual-only; `QA-043` now ties generated field errors to invalid controls with `aria-describedby` and Browser-verifies a real create-form validation state.
- AppShell nav pass found disabled sidebar items remain real links with `href`, so keyboard users can still activate visually disabled modules; see `QA-044`.
- Non-CRM enum metadata pass found checked status/priority/type values mostly match ERPNext, but `/projects/new` leaves `Project.priority` as free text despite ERPNext defining it as `Medium/Low/High`; see `QA-045`.
- Adapter field-name pass found list/filter fields are compatible except the known Lead `source` filter, while Customer create/schema/defaults include unsupported `marketing`; see `QA-040` and `QA-046`.
- CRM activity option pass found the shared activity form/schema accepts unsupported Communication types and omits valid medium `Event`; see `QA-047`.
- Required-field metadata pass found no new create-blocking ERPNext mandatory-field mismatch beyond the existing Timesheet child-table gap; see `QA-039`.
- Fresh authenticated Browser sweep covered 49 desktop routes, 14 settled list routes, and 20 mobile routes. The sweep reconfirmed known project baseline permission/load failures, the now-fixed blank contact heading, the now-fixed shell gaps, and the now-fixed report planned-placeholder state, and found mobile horizontal overflow on correspondence/task/meeting lists; see `QA-004`, `QA-006`, `QA-023`, and `QA-048`.
- Full mobile Browser continuation covered all current static routes plus every dynamic route with a current live record. No additional mobile overflow or console-error issue was found beyond `QA-048`; the pass also reconfirmed `QA-001`, `QA-003`, the now-fixed `QA-004`, the now-fixed `QA-006`, and the now-fixed `QA-023`.
- HR dynamic-route seed pass created local audit Employee `HR-EMP-00001`, attendance `PKSP-ATT-26-0007`, and expense `PKSP-EXP-26-0008`, then Browser-checked `/hr/attendance`, `/hr/attendance/PKSP-ATT-26-0007`, `/hr/attendance/PKSP-ATT-26-0007/edit`, `/hr/expense`, `/hr/expense/PKSP-EXP-26-0008`, and `/hr/expense/PKSP-EXP-26-0008/edit` on desktop and mobile. The seeded list/detail/edit screens rendered without overflow or console errors; after `QA-013`, create submissions also succeeded with `PKSP-ATT-26-0009` and `PKSP-EXP-26-0010`.
- Project dynamic-route seed pass added `Projects User` to `pksp.e2e@example.com` for local audit coverage, seeded `Activity Type` `QA Audit Activity 20260611`, Project `PROJ-0001`, Task `TASK-2026-00001`, and Timesheet `TS-2026-00001`, then Browser-checked all 11 project-module routes on desktop and mobile. Lists/details/edit/create screens rendered without horizontal overflow or console errors; the follow-up adapter fix browser-verified app Project/Task create/update with `PROJ-0003` and `TASK-2026-00003`, while Timesheet still requires `time_logs`; see `QA-003` and `QA-039`.
- No-cookie route-protection pass originally found most non-document operational list/create pages render 200 without `pksp_session`; `QA-011` now redirects ERPNext-backed module routes and `/` to login while preserving fixture mode.
- Server-action auth pass found 23 non-document mutation action files without a session guard and 51 non-document Frappe adapters that could fall back to token auth when `pksp_session` was absent; `QA-011` now adds user-session-required Frappe clients for those non-document adapters.
- Auth/compatibility probes found project baseline-role blockers, formerly blocked HR Employee create paths now fixed in `QA-013`, formerly double-encoded HR create/update payloads now fixed in `QA-012`, formerly broken CRM Lead notes now fixed in `QA-015`, formerly broken CRM activity reloads now fixed in `QA-016`, formerly dead CRM edit links now fixed in `QA-017`, formerly missing customer-linked contact display now fixed in `QA-018`, and formerly broken Contact email/phone child-table persistence now fixed in `QA-019`.
- Full Chromium E2E: initial run exposed fixture/live server collision; `QA-007` now isolates fixture-mode server env and skips fixture-only specs when live ERPNext env is intentionally present.

## Core

- [x] `/` - Work desk / operational overview
- [x] `/login` - ERPNext login
- [x] `/design-system` - Design system preview

## Correspondence

- [x] `/correspondence` - Correspondence list
- [x] `/correspondence/new` - Create correspondence
- [x] `/correspondence/[name]` - Correspondence detail
- [x] `/correspondence/[name]/edit` - Edit correspondence

## Documents

- [x] `/documents` - Documents list / library
- [x] `/documents/new` - Create document
- [x] `/documents/[name]` - Document detail

## CRM

- [x] `/crm` - CRM module landing
- [x] `/crm/pipeline` - Sales pipeline
- [x] `/crm/leads` - Leads list
- [x] `/crm/leads/new` - Create lead
- [x] `/crm/leads/[name]` - Lead detail
- [x] `/crm/leads/[name]/edit` - Edit lead
- [x] `/crm/opportunities` - Opportunities list
- [x] `/crm/opportunities/new` - Create opportunity
- [x] `/crm/opportunities/[name]` - Opportunity detail
- [x] `/crm/customers` - Customers list
- [x] `/crm/customers/new` - Create customer
- [x] `/crm/customers/[name]` - Customer detail
- [x] `/crm/contacts` - Contacts list
- [x] `/crm/contacts/new` - Create contact
- [x] `/crm/contacts/[name]` - Contact detail

## Tasks

- [x] `/tasks` - Tasks list
- [x] `/tasks/new` - Create task
- [x] `/tasks/[name]` - Task detail
- [x] `/tasks/[name]/edit` - Edit task

## Meetings

- [x] `/meetings` - Meetings list
- [x] `/meetings/new` - Create meeting
- [x] `/meetings/[name]` - Meeting detail
- [x] `/meetings/[name]/edit` - Edit meeting

## HR

- [x] `/hr` - HR module landing
- [x] `/hr/leave` - Leave requests list
- [x] `/hr/leave/new` - Create leave request
- [x] `/hr/leave/[name]` - Leave request detail
- [x] `/hr/leave/[name]/edit` - Edit leave request
- [x] `/hr/attendance` - Attendance list
- [x] `/hr/attendance/new` - Create attendance
- [x] `/hr/attendance/[name]` - Attendance detail
- [x] `/hr/attendance/[name]/edit` - Edit attendance
- [x] `/hr/expense` - Expense claims list
- [x] `/hr/expense/new` - Create expense claim
- [x] `/hr/expense/[name]` - Expense claim detail
- [x] `/hr/expense/[name]/edit` - Edit expense claim

## Projects

- [x] `/projects` - Projects list
- [x] `/projects/new` - Create project
- [x] `/projects/[name]` - Project detail
- [x] `/projects/[name]/edit` - Edit project
- [x] `/projects/tasks` - Project tasks list
- [x] `/projects/tasks/new` - Create project task
- [x] `/projects/tasks/[name]` - Project task detail
- [x] `/projects/tasks/[name]/edit` - Edit project task
- [x] `/projects/timesheets` - Timesheets list
- [x] `/projects/timesheets/new` - Create timesheet
- [x] `/projects/timesheets/[name]` - Timesheet detail

## Reports

- [x] `/reports` - Reports module landing
