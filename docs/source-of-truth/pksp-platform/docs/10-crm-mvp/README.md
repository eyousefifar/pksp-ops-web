# Persian CRM MVP — Master Plan

> **Status**: Approved implementation plan  
> **Date**: 2026-06-10  
> **Scope**: ERPNext CRM module (Lead, Opportunity, Customer, Contact, Communication) via Persian RTL Next.js frontend  
> **Backend**: ERPNext v16.21.1 (Docker, localhost:8080)  
> **Frontend**: Next.js 16 + React 19 + Tailwind v4 + TypeScript + Zod  

---

## Quick Links

| Document | Purpose |
|----------|---------|
| [01-architecture.md](01-architecture.md) | CRM domain architecture, service boundaries, data flow, folder contract |
| [02-erpnext-api-reference.md](02-erpnext-api-reference.md) | All Frappe REST API endpoints, auth patterns, CRM-specific calls, error shapes |
| [03-nextjs-implementation-guide.md](03-nextjs-implementation-guide.md) | Step-by-step code patterns: model, adapters, screens, usecases, components, routes |
| [04-dos-and-donts.md](04-dos-and-donts.md) | DO's and DON'Ts for CRM development |
| [05-phased-implementation.md](05-phased-implementation.md) | Phase-by-phase plan with goals, deliverables, acceptance criteria, tests |
| [06-data-model.md](06-data-model.md) | Zod schemas, status unions, field mappings, permission shapes |
| [07-test-strategy.md](07-test-strategy.md) | Unit, component, contract, and e2e test strategy |

## Offline ERPNext Docs

| Document | Source |
|----------|--------|
| [ERPNext Introduction](../../../../../../reference/erpnext-crm/01-erpnext-introduction.md) | docs.frappe.io/erpnext/introduction |
| [CRM Module Overview](../../../../../../reference/erpnext-crm/02-crm-module-overview.md) | docs.frappe.io/erpnext/user/manual/en/CRM |
| [Frappe REST API](../../../../../../reference/erpnext-crm/03-frappe-rest-api.md) | docs.frappe.io/framework/user/en/api/rest |
| [CRM DocType Fields](../../../../../../reference/erpnext-crm/04-erpnext-doctypes-crm.md) | ERPNext v16 schema + conventions |
| [Local Docker Setup](../../../../../../reference/erpnext-crm/05-local-docker-setup.md) | Existing runbook + live verification |

## Goal

Build a **fully working Persian CRM MVP** on top of the existing `pksp-ops-web` Next.js platform:

- **Lead Management**: Capture, track, qualify, and convert leads.
- **Opportunity Tracking**: Pipeline stages, expected revenue, probability, forecast close dates.
- **Customer Profiles**: Detailed profiles with contact history, linked to ERPNext Customer master.
- **Contact/Address Book**: People and locations linked to leads and customers.
- **Activity Timeline**: Calls, meetings, emails, notes — all in Persian RTL.
- **Sales Pipeline Dashboard**: Visual pipeline with stage counts and conversion metrics.

All screens are **Persian-first, RTL, Jalali dates**, built with the existing domain-first architecture.

## Core Invariant

> **Next.js displays and orchestrates. Frappe decides and records.**

- All business state lives in ERPNext.
- Next.js is a BFF and Persian work surface only.
- No workflow state is stored only in Next.js.
- All writes go through server-side Frappe API calls.

## Existing Foundation (Do Not Rebuild)

| Layer | Existing Asset | Location |
|-------|---------------|----------|
| Frappe Client | HTTP client with auth | `src/lib/frappe/client.ts` |
| Error Handling | Persian-safe error normalization | `src/lib/frappe/errors.ts` |
| Auth/Session | Sealed cookie session | `src/lib/auth/` |
| Jalali Dates | Display formatting, digit normalization | `src/lib/jalali/` |
| Persian Copy | Shared action/field labels | `src/i18n/fa.ts` |
| Design Tokens | Tailwind tokens, measurement system | `src/styles/`, `globals.css` |
| UI Primitives | Button, Input, Badge, Table, Select, etc. | `src/components/ui/` |
| App Shell | RTL sidebar, topbar, navigation | `src/components/app-shell/` |
| Domain Pattern | adapters → screens → usecases → components | `src/domains/documents/` (template) |
| Tests | Vitest + Playwright configured | `vitest.config.mts`, `playwright.config.ts` |

## Start Here

1. Read [01-architecture.md](01-architecture.md) for the domain layout.
2. Read [06-data-model.md](06-data-model.md) for the Zod schemas.
3. Follow [05-phased-implementation.md](05-phased-implementation.md) Phase 0 to scaffold.
4. Implement each phase, referencing [03-nextjs-implementation-guide.md](03-nextjs-implementation-guide.md) for code patterns.
5. Follow [04-dos-and-donts.md](04-dos-and-donts.md) at all times.
6. Write tests per [07-test-strategy.md](07-test-strategy.md) before marking done.
