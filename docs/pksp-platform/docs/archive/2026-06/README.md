# Opsflow Django Baseline Archive

- **Date**: 2026-06-06
- **Status**: Archived
- **Reason**: PKSP has moved the internal ERP direction to ERPNext/Frappe backend with a Next.js Persian RTL frontend. The original Opsflow Django modular-monolith baseline and its docs are preserved here for reference.

## What Was Archived

These documents describe the original Opsflow Django MVP (2026-05) that handled purchase requests, correspondence, and payment claims:

| Document | What it covered |
|----------|-----------------|
| `vision.md` | Opsflow purpose, users, goals, and non-goals. |
| `principles.md` | Design tenets: explicit workflows, modular monolith, Persian-first UI, stage-aware visibility, audit, group-based RBAC, server-rendered templates. |
| `glossary.md` | Organization, roles, workflow statuses, and technical terms. |
| `database-schema.md` | Django entity relationships and key tables. |
| `modular-monolith.md` | Django app boundaries and shared core. |
| `storage-and-attachments.md` | Django file storage, upload flow, and attachment security. |
| `system-map.md` | Django process architecture, module responsibilities, and request lifecycle. |
| `correspondence.md` | Letter data model and state machine. |
| `payment-claims.md` | Payment claim data model and amount flow. |
| `purchase-requests.md` | Purchase request data model, line items, and approval threshold. |
| `shared-entities.md` | Division, Department, CostCenter, UserProfile, DocumentSequence, AuditLogEntry, Attachment, Comment, PilotFeedback. |
| `department-division-hierarchy.md` | Org structure and division-manager assignment. |
| `role-catalog.md` | Django auth groups and role-to-stage mapping. |
| `stage-aware-visibility.md` | Object, query, and attachment visibility rules. |
| `django-conventions.md` | Django app structure, naming, models, views, and forms. |
| `services-layer.md` | Workflow state transition functions and validation. |
| `template-and-ui.md` | Persian RTL templates, partials, breadcrumbs, and status badges. |
| `testing.md` | 85-test baseline and coverage areas. |
| `url-and-routing.md` | URL patterns and action URLs. |
| `letter-lifecycle.md` | Letter end-to-end flow. |
| `payment-claim-flow.md` | Payment claim end-to-end flow. |
| `pr-approval-flow.md` | Purchase request approval end-to-end flow. |
| `production-checklist.md` | Pre-deploy, deploy, and post-deploy checks. |
| `runbooks/BACKUP_RESTORE.md` | Database and media backup/restore. |
| `runbooks/LIARA_DEPLOYMENT.md` | Liara PaaS Django deployment. |
| `runbooks/MONITORING.md` | Health checks and monitoring. |
| `runbooks/ROLLBACK.md` | Deployment rollback procedures. |
| `pilot-checklist.md` | Controlled pilot setup and exit criteria. |
| `roadmap.md` | Near-term priorities and hardening plans. |
| `status.md` | Last verified state as of 2026-05-17. |

## Current Direction

The active ERP implementation follows the ERPNext MVP planning pack:

1. [ERPNext And Next.js System Design Base](../../01-architecture/erpnext-nextjs-system-design-base.md)
2. [ERPNext MVP Phased Plan](../../07-pilot-and-roadmap/erpnext-mvp-phased-plan.md)
3. [Frappe And ERPNext Backend Standards](../../04-code-standards/frappe-erpnext-backend-standards.md)
4. [Next.js Persian Frontend Architecture](../../04-code-standards/nextjs-persian-frontend-architecture.md)
5. [TDD And Browser E2E Strategy](../../04-code-standards/tdd-and-browser-e2e.md)

## Business Knowledge Retained

These archived docs still contain valid PKSP business concepts (roles, org structure, approval thresholds, workflow stages, visibility rules) that should be mapped into the ERPNext/Frappe custom app (`pksp_erp`) and the Next.js frontend during implementation. When translating to the new stack, use these as source material, not as the current specification.
