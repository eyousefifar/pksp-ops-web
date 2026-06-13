# 01 — Persian CRM MVP Architecture

> **Status**: Implementation architecture  
> **Date**: 2026-06-10  
> **Scope**: CRM domain (Lead, Opportunity, Customer, Contact, Communication) within existing pksp-ops-web

---

## Service Boundaries

| Service | Owns | Must Not Own |
|---------|------|--------------|
| **ERPNext/Frappe** | Lead, Opportunity, Customer, Contact, Communication records; status transitions; permissions; audit (Version); file attachments; standard CRM reports. | Persian work-surface ergonomics, RTL layout, Jalali display. |
| **Next.js** | Persian app shell, CRM screens, forms, pipeline dashboard, BFF route handlers, client interactivity, browser e2e surface. | Final customer/lead state, opportunity stage authority, permission decisions. |

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     User Browser                             │
│  Persian RTL UI → Forms → Tables → Pipeline Dashboard        │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP (no Frappe credentials)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              Next.js App Router (BFF)                        │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐ │
│  │ page.tsx    │  │ server       │  │ route handlers/     │ │
│  │ (thin)      │──│ actions      │──│ api/crm/*           │ │
│  └─────────────┘  └──────────────┘  └─────────────────────┘ │
│         │                  │                    │            │
│         ▼                  ▼                    ▼            │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  domains/crm/                                           ││
│  │  adapters/frappe/  →  screens/  →  usecases/            ││
│  │  model.ts  copy.ts  components/                         ││
│  └─────────────────────────────────────────────────────────┘│
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP (server-side only)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│              ERPNext / Frappe (localhost:8080)              │
│  ┌─────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────┐ │
│  │ Lead    │  │ Opportunity │  │ Customer    │  │Contact │ │
│  │ DocType │  │ DocType     │  │ DocType     │  │DocType │ │
│  └─────────┘  └─────────────┘  └─────────────┘  └────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │ Communication│  │ Version     │  │ File / Attachment   │ │
│  │ DocType     │  │ (audit)     │  │                     │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Domain Folder Contract

The CRM domain follows the exact same shape as the existing `documents/` and `correspondence/` domains:

```text
src/domains/crm/
  adapters/
    frappe/
      fetch-lead.ts
      parse-lead.ts
      fetch-lead-list.ts
      parse-lead-list.ts
      create-lead.ts
      update-lead.ts
      convert-lead-to-opportunity.ts
      fetch-opportunity.ts
      parse-opportunity.ts
      fetch-opportunity-list.ts
      parse-opportunity-list.ts
      create-opportunity.ts
      update-opportunity.ts
      fetch-customer.ts
      parse-customer.ts
      fetch-customer-list.ts
      parse-customer-list.ts
      create-customer.ts
      update-customer.ts
      fetch-contact.ts
      parse-contact.ts
      fetch-contact-list.ts
      parse-contact-list.ts
      create-contact.ts
      update-contact.ts
      fetch-communication-list.ts
      parse-communication-list.ts
      create-communication.ts
      crm-errors.ts          # CRM-specific error normalization
  components/
    lead-list-item.tsx
    lead-detail-header.tsx
    lead-form.tsx
    lead-status-badge.tsx
    opportunity-card.tsx
    opportunity-pipeline-column.tsx
    opportunity-form.tsx
    customer-profile-card.tsx
    customer-form.tsx
    contact-list-item.tsx
    contact-form.tsx
    activity-timeline.tsx
    activity-timeline-item.tsx
    pipeline-dashboard.tsx
    pipeline-metric-card.tsx
    crm-empty-state.tsx
    crm-error-state.tsx
  screens/
    crm-list-screen.tsx           # Lead list (default CRM landing)
    lead-list-screen.tsx
    lead-detail-screen.tsx
    lead-create-screen.tsx
    opportunity-list-screen.tsx
    opportunity-detail-screen.tsx
    opportunity-create-screen.tsx
    customer-list-screen.tsx
    customer-detail-screen.tsx
    customer-create-screen.tsx
    contact-list-screen.tsx
    contact-detail-screen.tsx
    contact-create-screen.tsx
    pipeline-screen.tsx
  usecases/
    create-lead-action.ts
    update-lead-action.ts
    convert-lead-action.ts
    create-opportunity-action.ts
    update-opportunity-action.ts
    create-customer-action.ts
    update-customer-action.ts
    create-contact-action.ts
    update-contact-action.ts
    create-communication-action.ts
  model.ts                        # Zod schemas for all CRM entities
  copy.ts                         # Persian labels local to CRM
  index.ts                        # Public barrel
```

## Route Mapping

```text
src/app/
  crm/
    page.tsx                      → redirect to /crm/leads
    layout.tsx                    → CRM module layout (if needed)
  crm/leads/
    page.tsx                      → Lead list (force-dynamic)
  crm/leads/[name]/
    page.tsx                      → Lead detail
  crm/leads/new/
    page.tsx                      → Create lead
  crm/opportunities/
    page.tsx                      → Opportunity list
  crm/opportunities/[name]/
    page.tsx                      → Opportunity detail
  crm/opportunities/new/
    page.tsx                      → Create opportunity
  crm/customers/
    page.tsx                      → Customer list
  crm/customers/[name]/
    page.tsx                      → Customer detail
  crm/customers/new/
    page.tsx                      → Create customer
  crm/contacts/
    page.tsx                      → Contact list
  crm/contacts/[name]/
    page.tsx                      → Contact detail
  crm/contacts/new/
    page.tsx                      → Create contact
  crm/pipeline/
    page.tsx                      → Sales pipeline dashboard
  api/crm/
    (no new routes needed — use server actions and existing frappe client)
```

## DocType Mapping

| PKSP Concept | ERPNext DocType | Key Fields |
|--------------|-----------------|------------|
| Lead | `Lead` | `lead_name`, `company_name`, `email_id`, `phone`, `status`, `source`, `territory` |
| Opportunity | `Opportunity` | `party_name`, `opportunity_amount`, `sales_stage`, `probability`, `expected_closing`, `status` |
| Customer | `Customer` | `customer_name`, `customer_type`, `customer_group`, `territory`, `account_manager` |
| Contact Person | `Contact` | `first_name`, `last_name`, `email_id`, `phone`, `mobile_no`, `links` |
| Activity | `Communication` | `subject`, `communication_medium`, `content`, `reference_doctype`, `reference_name` |

## State Machine: Lead Lifecycle

```
┌─────────┐   contact    ┌──────────┐   convert   ┌─────────────┐
│  Open   │ ────────────→│ Replied  │ ──────────→ │ Opportunity │
└─────────┘              └──────────┘             └─────────────┘
     │                        │                         │
     │ interested             │ lost quotation          │ converted
     ▼                        ▼                         ▼
┌───────────┐          ┌──────────────┐          ┌──────────┐
│ Interested│          │Lost Quotation│          │ Customer │
└───────────┘          └──────────────┘          └──────────┘
     │
     │ do not contact
     ▼
┌──────────────┐
│Do Not Contact│
└──────────────┘
```

**Important**: Status transitions are driven by user actions in Next.js, but the final state is written by ERPNext. Next.js does not enforce state machine rules — it only shows/hides actions based on current state. ERPNext's DocType validation is the authority.

## State Machine: Opportunity Lifecycle

```
┌───────┐   quotation   ┌───────────┐   converted   ┌──────────┐
│ Open  │ ─────────────→│ Quotation │ ────────────→ │ Converted│
└───────┘               └───────────┘               └──────────┘
     │                        │
     │ lost                   │ closed
     ▼                        ▼
┌───────┐               ┌────────┐
│ Lost  │               │ Closed │
└───────┘               └────────┘
```

## Permission Model

Use ERPNext's standard role + DocType permissions. No custom permission layer needed for MVP.

| Role | Lead | Opportunity | Customer | Contact | Communication |
|------|------|-------------|----------|---------|---------------|
| Sales User | Read, Write, Create | Read, Write, Create | Read, Write, Create | Read, Write, Create | Read, Write, Create |
| Sales Manager | Read, Write, Create, Delete | Read, Write, Create, Delete | Read, Write, Create, Delete | Read, Write, Create, Delete | Read, Write, Create, Delete |
| Sales Partner | Read (own) | Read (own) | Read (own) | Read (own) | Read (own) |
| All Users | Read (own territory) | Read (own territory) | Read | Read | Read |

For the Next.js frontend:
- Lists are filtered by ERPNext permissions automatically (Frappe applies `has_permission` on list queries).
- Detail pages show forbidden actions as hidden or disabled.
- Create buttons are hidden if the user lacks create permission.

## Identity and Session

Reuse the existing session model:

1. User logs in via Next.js login screen → calls Frappe `/api/method/login` server-side.
2. Next.js stores sealed session cookie with Frappe `sid`.
3. All CRM API calls use `src/lib/frappe/client.ts` with session auth.
4. Browser never sees Frappe API keys or session IDs.

## Measurement System

Reuse existing tokens from `src/styles/tokens.css` and the measurement system:

| Token | Value | CRM Use |
|-------|-------|---------|
| Page max width | 1440 px | Dense CRM lists |
| Table row | 44 px compact, 52 px comfortable | Lead/opportunity queues |
| Card radius | 8 px max | Opportunity cards, metric cards |
| Status badge | 24 px height | Lead status, opportunity stage |
| Form control height | 40 px | All CRM forms |
| Section gap | 24 px | Between list and detail panels |
| Field gap | 12 px | Form field spacing |

## Responsive Breakpoints

| Width | Layout |
|-------|--------|
| >= 1280px | Full sidebar + 3-column pipeline dashboard |
| >= 1024px | Full sidebar + 2-column layout |
| >= 768px | Collapsible sidebar + single column |
| < 768px | Bottom nav or hamburger, single column, card-based lists |

## Notification Strategy (Post-MVP)

Later phases may add:

- Mattermost webhook when lead is assigned
- Mattermost webhook when opportunity stage changes to "Won"
- Daily digest of open leads/opportunities per owner

For MVP, notifications are limited to in-app activity timeline and work desk integration (if work desk is extended to include CRM items).
