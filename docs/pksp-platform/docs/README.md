# PKSP Internal ERP Platform

PKSP's internal ERP platform uses ERPNext/Frappe as the backend and system of record, with a custom Persian RTL Next.js frontend as the daily operational work surface.

## What This Book Covers

| Section | Purpose |
|---------|---------|
| PRD | The target product scope and rollout direction. |
| Architecture | ERPNext/Frappe backend, Next.js frontend, system design base, storage, and integration boundaries. |
| Operations | Local ERPNext development, deployment runbooks, secrets matrix, backup/restore, and CI smoke checks. |
| Roadmap | ERPNext MVP status, phased plan, and next priorities. |
| Code Standards | Frappe/ERPNext backend, Persian Next.js frontend, TDD, and browser e2e conventions. |
| Reference | Saved ERPNext/Frappe reference snapshots used by the ERPNext MVP plan. |

## Architecture Decision

- ERP domain: `https://ops.pkspco.com`
- ERP backend: ERPNext/Frappe
- Frontend: Next.js App Router, React, Tailwind, Persian RTL
- Custom ERP app: `pksp_erp`
- Collaboration: Mattermost notifications and commands only when approved
- Core rule: Next.js displays and orchestrates; Frappe decides and records.

[ERPNext, Next.js, And Mattermost Architecture](01-architecture/erpnext-nextjs-mattermost-target-architecture.md) documents the target system boundaries.

## ERPNext MVP Planning Pack

Use these docs together when implementing the ERPNext MVP:

1. [ERPNext And Next.js System Design Base](01-architecture/erpnext-nextjs-system-design-base.md)
2. [ERPNext MVP Status](07-pilot-and-roadmap/status.md)
3. [Document Control MVP Scope Freeze](07-pilot-and-roadmap/document-control-mvp-scope.md)
4. [Document Control MVP Packaging Boundary](07-pilot-and-roadmap/document-control-mvp-packaging-boundary.md)
5. [MVP Acceptance Checklist](07-pilot-and-roadmap/mvp-acceptance-checklist.md)
6. [Document Control Pilot Test Script](07-pilot-and-roadmap/document-control-pilot-test-script.md)
7. [ERPNext MVP Phased Plan](07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
8. [Frappe And ERPNext Backend Standards](04-code-standards/frappe-erpnext-backend-standards.md)
9. [Next.js Persian Frontend Architecture](04-code-standards/nextjs-persian-frontend-architecture.md)
10. [TDD And Browser E2E Strategy](04-code-standards/tdd-and-browser-e2e.md)
11. [ERPNext And Frappe Reference Snapshots](09-reference/erpnext-frappe/README.md)

## Read First

1. [Full PKSP Internal Platform PRD](08-prd/PRD-2026-001-pksp-full-platform.md)
2. [ERPNext And Next.js System Design Base](01-architecture/erpnext-nextjs-system-design-base.md)
3. [ERPNext MVP Status](07-pilot-and-roadmap/status.md)
4. [Document Control MVP Scope Freeze](07-pilot-and-roadmap/document-control-mvp-scope.md)
5. [Document Control MVP Packaging Boundary](07-pilot-and-roadmap/document-control-mvp-packaging-boundary.md)
6. [MVP Acceptance Checklist](07-pilot-and-roadmap/mvp-acceptance-checklist.md)
7. [Document Control Pilot Test Script](07-pilot-and-roadmap/document-control-pilot-test-script.md)
8. [ERPNext MVP Phased Plan](07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
9. [Frappe And ERPNext Backend Standards](04-code-standards/frappe-erpnext-backend-standards.md)
10. [Next.js Persian Frontend Architecture](04-code-standards/nextjs-persian-frontend-architecture.md)
11. [TDD And Browser E2E Strategy](04-code-standards/tdd-and-browser-e2e.md)

Use the ERPNext MVP phased plan as the active implementation sequence for the internal ERP.
