# PKSP Implementation Standards

Last updated: 2026-06-02

This page defines the review standard for both PKSP platforms.

## Scope

| Platform | Standard |
|----------|----------|
| Public website | Clean frontend architecture, reliable content model, safe forms, SEO, performance, accessibility, responsive design, and safe deployment. |
| Internal ERP Platform | ERPNext/Frappe backend authority, Persian Next.js frontend, workflow services, permissions, audit history, reporting, attachments, operations, and Persian RTL user experience. |

## Architecture Rules

| Rule | Meaning |
|------|---------|
| Keep platforms separate | Website and ERP do not share app runtime, database, deployment, or release cycle. |
| Keep decisions documented | Every major technical decision must point back to GitBook, a PRD, or an approved review note. |
| Prefer simple boundaries | Modules should be clear enough for one reviewer to understand ownership, data flow, and side effects. |
| Make data ownership explicit | Each record type needs an owner, visibility rule, edit rule, audit rule, and retention expectation. |
| Design for rollback | Migrations, deployments, DNS changes, storage changes, and config changes need a rollback path. |

## Backend Standards

| Area | Required standard |
|------|-------------------|
| Domain model | Names, statuses, relationships, and constraints match approved business language. |
| Services | Workflow transitions live in explicit service functions with validation, permission checks, and audit logging. |
| Permissions | List views, detail views, actions, reports, and attachments obey stage-aware visibility. |
| Data changes | Migrations are small, reversible where practical, and reviewed with sample data impact. |
| Attachments | Upload validation, authenticated downloads, storage health, and retention policy are handled. |
| Reporting | Every metric must drill back to source records, owner, status, delay reason, and next action where applicable. |
| Tests | Workflow, permission, service, report, attachment, and regression tests cover changed behavior. |

## Frontend Standards

| Area | Required standard |
|------|-------------------|
| Information design | Screens show the user what exists, what needs action, who owns it, and what happens next. |
| Forms | Required fields, validation errors, save/submit states, returned items, and permission-disabled states are visible. |
| Responsive layout | Pages work on realistic desktop, tablet, and mobile widths without overlapping text or controls. |
| Accessibility | Buttons, links, labels, focus states, keyboard use, contrast, and alt text are reviewed. |
| Persian/RTL | Internal ERP pages support Persian RTL layout, labels, numbers/dates, and readable status badges. |
| Website content | Website pages have approved copy, images, SEO title/description, canonical URL, and legal/privacy coverage before launch. |
| Empty and error states | Every queue, dashboard, report, and content list has useful empty, loading, and error states. |

## Code Review Checklist

Each ticket must be small enough for line-by-line review. The reviewer should check:

1. Business requirement is linked.
2. Data model and permissions are understandable.
3. Backend service logic is explicit and tested.
4. Frontend states are complete and responsive.
5. Security and privacy risks are handled.
6. Deployment, rollback, and operational notes are updated when needed.
7. GitBook explains any new behavior before the ticket is accepted.

## Definition Of Done

Code is not done when it is written. A change is done only when the business owner can understand it, the reviewer can verify it, tests pass, deployment risk is known, and GitBook reflects the delivered behavior.
