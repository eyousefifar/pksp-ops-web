# PKSP Documentation Hub

This GitBook is the working handbook for two separate PKSP platforms:

1. **Public Website** - the public `pkspco.com` company website for brand, services, projects, leads, careers, and sustainability content.
2. **Internal ERP Platform** - the private `ops.pkspco.com` operating platform for requests, approvals, correspondence, payment claims, reporting, project control, and ERP modules.

The most important rule is separation: the website and the internal ERP must not share one app, one database, one runtime, or one deployment lifecycle.

## Current Active Direction

The immediate implementation focus is the **ERPNext/Frappe + Next.js Persian RTL MVP** for the internal ERP platform. All active planning, architecture, code standards, and roadmap docs now reflect this direction. The original Opsflow Django baseline docs have been moved to the platform archive for reference.

Use the ERPNext MVP planning pack as the active implementation sequence:

1. [ERPNext And Next.js System Design Base](docs/../pksp-platform/docs/01-architecture/erpnext-nextjs-system-design-base.md)
2. [ERPNext MVP Status](docs/../pksp-platform/docs/07-pilot-and-roadmap/status.md)
3. [Document Control MVP Scope Freeze](docs/../pksp-platform/docs/07-pilot-and-roadmap/document-control-mvp-scope.md)
4. [ERPNext MVP Phased Plan](docs/../pksp-platform/docs/07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
5. [Frappe And ERPNext Backend Standards](docs/../pksp-platform/docs/04-code-standards/frappe-erpnext-backend-standards.md)
6. [Next.js Persian Frontend Architecture](docs/../pksp-platform/docs/04-code-standards/nextjs-persian-frontend-architecture.md)
7. [TDD And Browser E2E Strategy](docs/../pksp-platform/docs/04-code-standards/tdd-and-browser-e2e.md)

## Start Here

| Page | Use it for |
|------|------------|
| [Master Implementation Plan](implementation-plan.md) | Non-technical overview, scope, phases, dates, and review assumptions for both platforms. |
| [Implementation Standards](implementation-standards.md) | Backend/frontend code review standards for the custom implementation. |
| [Source Document Coverage](source-document-coverage.md) | What documents were read, what each one contributes, and which gaps remain. |
| [Complete Document Inventory](document-inventory.md) | Exhaustive appendix listing every Markdown document in the current worktree. |
| [Framework Reference Coverage](reference-document-coverage.md) | Per-file coverage for the mirrored Next.js and Payload reference documents. |
| [Documentation Completion Audit](completion-audit.md) | Requirement-by-requirement evidence for what is covered and what still needs PKSP source data. |
| [Internal ERP Platform Docs](docs/../pksp-platform/docs/README.md) | ERPNext backend, Persian Next.js frontend, requirements, workflows, operations, and code standards. |
| [Public Website Docs](pksp-website/docs/README.md) | Website migration, content, stack, deployment, and design references. |
| [Architecture Knowledge Base](../architecture/README.md) | Canonical backend, mobile, AI-agent, documentation, standards, ADR, and skill guidance. |
| [GitBook Setup](GITBOOK_SETUP.md) | How to connect this repository to GitBook and keep edits protected. |

## Current Decision

| Topic | Decision |
|-------|----------|
| Website domain | `https://pkspco.com` and `https://www.pkspco.com` |
| ERP domain | `https://ops.pkspco.com` |
| Website hosting direction | Move from NetAfraz to a separate Liara website app after staging passes. |
| ERP backend direction | ERPNext/Frappe is the backend and system of record. |
| ERP frontend direction | Persian RTL Next.js frontend at `ops.pkspco.com`. |
| DNS safety | Keep NetAfraz nameservers for the first migration phase; preserve mail records. |
| Implementation style | Fully custom architecture, explicit code standards, small reviewable releases, and documentation updates with each phase. |

## Editing Rules

- Keep this repository as the source of truth.
- Use GitBook for readable browsing and simple editing.
- Protect `main` and require review before publishing important changes.
- Keep platform docs and website docs separate in content, even though both are visible in this root GitBook space.
- Put active planning pages above archive/reference pages in the sidebar.

## Current Production Links

- Internal platform: `https://ops.pkspco.com`
- Public website: `https://pkspco.com`
