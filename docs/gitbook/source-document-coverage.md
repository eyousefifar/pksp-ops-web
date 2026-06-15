# Source Document Coverage

Last updated: 2026-06-06

## Coverage Statement

I inspected the current worktree and treated it as the source of truth. The active authored platform and website docs sit outside the mirrored third-party framework references, plus root GitBook hub pages and one default scaffold README under `pksp-website/website-source`. The website reference area also contains large third-party mirrors: **418 Next.js Markdown files** and **150 Payload CMS Markdown files**. Those mirrors are retained as technical reference material; the business-facing GitBook should summarize decisions from them rather than copy them into manager-facing pages.

This page records what each authored document contributes and what still needs completion. The exhaustive file-by-file appendix is [Complete Markdown Document Inventory](document-inventory.md). The mirrored framework files are summarized separately in [Framework Reference Coverage](reference-document-coverage.md).

## Root GitBook

| Document | Contribution | Status |
|----------|--------------|--------|
| `README.md` | Root GitBook homepage for both platforms. | Expanded for non-technical navigation. |
| `SUMMARY.md` | Root GitBook sidebar. | Updated with master plan and coverage pages. |
| `GITBOOK_SETUP.md` | GitBook sync and protection instructions. | Corrected root sync description. |
| `implementation-plan.md` | Business-facing two-platform scope, review model, and timeline. | Added. |
| `implementation-standards.md` | Business-facing backend/frontend standards for custom architecture and code review. | Added. |
| `source-document-coverage.md` | Coverage and no-loss summary of the source docs. | Added. |
| `document-inventory.md` | Exhaustive list of every Markdown file in the current worktree. | Added. |
| `reference-document-coverage.md` | Per-file coverage rows for the Next.js and Payload mirrored reference docs. | Added. |
| `completion-audit.md` | Requirement-by-requirement audit of what the GitBook now proves and what still needs source data. | Added. |

## Internal ERP Active Docs

| Document | No-loss summary |
|----------|-----------------|
| `docs/../pksp-platform/docs/README.md` | Platform book entry point. Explains the ERPNext/Frappe + Next.js direction and the active MVP planning pack. |
| `docs/../pksp-platform/docs/SUMMARY.md` | Platform-only GitBook sidebar. Lists active ERPNext MVP docs and archive references. |
| `01-architecture/erpnext-nextjs-mattermost-target-architecture.md` | Target architecture: ERPNext/Frappe backend, Next.js Persian RTL frontend, Mattermost collaboration layer. |
| `01-architecture/erpnext-nextjs-system-design-base.md` | Shared system design base: invariants, service boundaries, domain slices, API patterns, Persian UI baseline, measurement system, and operational baseline. |
| `04-code-standards/frappe-erpnext-backend-standards.md` | Frappe custom app structure, DocType standards, workflow strategy, permission layers, API standards, audit, notifications, fixtures, and reporting. |
| `04-code-standards/nextjs-persian-frontend-architecture.md` | Next.js App Router structure, domain folder contract, Frappe client pattern, Persian UI rules, component layers, and page patterns. |
| `04-code-standards/tdd-and-browser-e2e.md` | Test pyramid, TDD rules, backend/frontend/browser test conventions, and coverage expectations for the ERP MVP. |
| `06-operations/README.md` | Local setup, development checks, production health check, environment map, and storage notes for the ERPNext/Next.js stack. |
| `06-operations/policies/MEDIA_RETENTION.md` | Pilot rule: do not auto-delete attachments; monitor disk; formal retention later; use approved cleanup with backup and audit. |
| `06-operations/runbooks/LOCAL_ERPNEXT_DEV.md` | Local ERPNext Docker sandbox startup, app installation, seeding, connectivity checks, and safe stop/restart. |
| `07-pilot-and-roadmap/status.md` | Current ERPNext MVP status: Document Control is the first deployable vertical slice; secondary modules and production hardening remain incomplete. |
| `07-pilot-and-roadmap/document-control-mvp-scope.md` | Frozen scope for the first deployable MVP: maps every DOC requirement to acceptance-blocking, already-supported/partial, or post-MVP/deferred. |
| `07-pilot-and-roadmap/erpnext-mvp-phased-plan.md` | 13-phase MVP plan from POC through production rollout: infrastructure, core config, UI foundation, BFF, work desk, documents, correspondence, tasks, meetings, search, hardening, and rollout. |
| `08-prd/PRD-2026-001-pksp-full-platform.md` | Main internal platform PRD: target ERP modules, non-functional rules, success metrics, open questions, and rollout. |
| `08-prd/process.md` | PRD lifecycle from idea to research, draft, review, approval, implementation, QA, and delivery. |
| `08-prd/template.md` | Standard PRD template for future features. |
| `09-reference/erpnext-frappe/README.md` | Saved ERPNext/Frappe reference snapshots for implementers. |
| `09-reference/ui-design/erp-frontend-ui-reference.md` | UI design reference for the ERP frontend. |

## Internal ERP Archive

| Document | No-loss summary |
|----------|-----------------|
| `archive/README.md` | Archive entry point. Points to active ERPNext MVP planning pack. |
| `archive/2026-05/AUDIT_2026-05-02.md` | Historical audit: MVP deployed, checks, incidents, architecture, immediate actions, acceptance checklist, storage decision, permissions coverage, backup/restore drill. |
| `archive/2026-05/WORKFLOW_PROD_LAUNCH_RUNBOOK.md` | Historical production launch runbook for `workflow-prod`, `workflow-prod-db`, media disk, `ops.pkspco.com`, NetAfraz DNS, acceptance, and rollback. |
| `archive/2026-05/PRODUCTION_OPERATIONS_PLAN.md` | Historical production operations plan covering environment naming, storage decision gate, domain plan, monitoring, pilot feedback, and broader production criteria. |
| `archive/2026-05/HANDOVER_2026-05-11.md` | Historical handover with project summary, repository state, environments, DNS, completed work, unfinished work, checklist, deployment commands, and cautions. |
| `archive/2026-05/PILOT_CHECKLIST.md` | Earlier Django/Opsflow pilot checklist, retained for history. |
| `archive/2026-05/FUTURE_WEBSITE_STRATEGY.md` | Historical website/domain strategy, also mirrored in website archive. It confirms website and workflow app must stay separate. |
| `archive/2026-06/README.md` | Complete Opsflow Django baseline archive index: vision, principles, glossary, architecture, domain models, code standards, workflows, operations, and status. |
| `archive/2026-06/vision.md` | Opsflow purpose, users, goals, and non-goals (Django baseline). |
| `archive/2026-06/principles.md` | Design tenets: explicit workflows, modular monolith, Persian-first UI, stage-aware visibility, audit, group-based RBAC, server-rendered templates (Django baseline). |
| `archive/2026-06/glossary.md` | Organization, roles, workflow statuses, and technical terms (Django baseline). |
| `archive/2026-06/database-schema.md` | Django entity relationships and key tables. |
| `archive/2026-06/modular-monolith.md` | Django app boundaries and shared core. |
| `archive/2026-06/storage-and-attachments.md` | Django file storage, upload flow, and attachment security. |
| `archive/2026-06/system-map.md` | Django process architecture, module responsibilities, and request lifecycle. |
| `archive/2026-06/correspondence.md` | Letter data model and state machine (Django baseline). |
| `archive/2026-06/payment-claims.md` | Payment claim data model and amount flow (Django baseline). |
| `archive/2026-06/purchase-requests.md` | Purchase request data model, line items, and approval threshold (Django baseline). |
| `archive/2026-06/shared-entities.md` | Division, Department, CostCenter, UserProfile, DocumentSequence, AuditLogEntry, Attachment, Comment, PilotFeedback (Django baseline). |
| `archive/2026-06/department-division-hierarchy.md` | Org structure and division-manager assignment (Django baseline). |
| `archive/2026-06/role-catalog.md` | Django auth groups and role-to-stage mapping. |
| `archive/2026-06/stage-aware-visibility.md` | Object, query, and attachment visibility rules (Django baseline). |
| `archive/2026-06/django-conventions.md` | Django app structure, naming, models, views, and forms. |
| `archive/2026-06/services-layer.md` | Workflow state transition functions and validation (Django baseline). |
| `archive/2026-06/template-and-ui.md` | Persian RTL templates, partials, breadcrumbs, and status badges (Django baseline). |
| `archive/2026-06/testing.md` | 85-test baseline and coverage areas (Django baseline). |
| `archive/2026-06/url-and-routing.md` | URL patterns and action URLs (Django baseline). |
| `archive/2026-06/letter-lifecycle.md` | Letter end-to-end flow (Django baseline). |
| `archive/2026-06/payment-claim-flow.md` | Payment claim end-to-end flow (Django baseline). |
| `archive/2026-06/pr-approval-flow.md` | Purchase request approval end-to-end flow (Django baseline). |
| `archive/2026-06/production-checklist.md` | Pre-deploy, deploy, and post-deploy checks (Django baseline). |
| `archive/2026-06/BACKUP_RESTORE.md` | Database and media backup/restore (Django baseline). |
| `archive/2026-06/LIARA_DEPLOYMENT.md` | Liara PaaS Django deployment (Django baseline). |
| `archive/2026-06/MONITORING.md` | Health checks and monitoring (Django baseline). |
| `archive/2026-06/ROLLBACK.md` | Deployment rollback procedures (Django baseline). |
| `archive/2026-06/pilot-checklist.md` | Controlled pilot setup and exit criteria (Django baseline). |
| `archive/2026-06/roadmap.md` | Near-term priorities and hardening plans (Django baseline). |
| `archive/2026-06/status.md` | Last verified state as of 2026-05-17 (Django baseline). |

## Public Website Docs

| Document | No-loss summary |
|----------|-----------------|
| `pksp-website/docs/README.md` | Website book entry point for architecture, content, deployment, migration, and references. |
| `pksp-website/docs/SUMMARY.md` | Website-only GitBook sidebar. |
| `00-overview/vision.md` | Website purpose: communicate PKSP renewable energy mission, credibility, lead generation, recruitment, and separation from the internal ERP platform. |
| `00-overview/current-state.md` | NetAfraz hosting/DNS/email baseline and known gaps; now clarified that local source is only a scaffold, not verified production source. |
| `01-architecture/stack.md` | Current and target stack decision: migrate as-is first, use Liara Static if truly static, NextJS if runtime is needed, Astro optional for later redesign. |
| `02-website-content/structure.md` | Website page inventory, content model, asset inventory, and priority actions; now completed as a working target content map. |
| `03-deployment/liara-deployment.md` | Liara deployment choices for Static or NextJS, staging/production app names, and deployment steps. |
| `04-migration/website-migration.md` | Concise website migration plan: inventory, staging, production, rollback, DNS records to preserve, open questions. |
| `04-migration/WEBSITE_MIGRATION_FULL.md` | Full domain/website/workflow migration plan with historical DNS, workflow DNS, architecture, DNS authority recommendation, website strategy, workflow production, cutover, rollback, open questions, and next tasks. |
| `05-reference/README.md` | Reference index for Next.js, Payload CMS, ACCIONA design study, and screenshots. |
| `05-reference/acciona-reference/README.md` | ACCIONA clone/design study overview and file index. |
| `05-reference/acciona-reference/01-site-structure.md` | ACCIONA URL hierarchy and page templates. |
| `05-reference/acciona-reference/02-design-system.md` | ACCIONA colors, typography, spacing, breakpoints, borders, and tokens. |
| `05-reference/acciona-reference/03-navigation.md` | ACCIONA header, top bar, mega menu, search, language switcher, and mobile menu behavior. |
| `05-reference/acciona-reference/04-homepage.md` | ACCIONA homepage sections and component structure. |
| `05-reference/acciona-reference/05-subpages.md` | ACCIONA interior page templates and content patterns. |
| `05-reference/acciona-reference/06-components.md` | ACCIONA reusable components: sliders, stat cards, cards, buttons, tabs, tables, video, search, language, cookie banner. |
| `05-reference/acciona-reference/07-footer.md` | ACCIONA footer structure, link groups, social links, and experience slider. |
| `05-reference/acciona-reference/08-responsive-behavior.md` | ACCIONA breakpoints and layout behavior across mobile, tablet, desktop, and large desktop. |
| `archive/FUTURE_WEBSITE_STRATEGY.md` | Historical website strategy: separate website and Opsflow, migrate before redesign, static-first stack, optional CMS later. |

## Website Source Scaffold

| File | Finding |
|------|---------|
| `pksp-website/website-source/README.md` | Default create-next-app instructions. It does not describe PKSP deployment, content, or production migration. |
| `pksp-website/website-source/package.json` | Next.js `16.2.6`, React `19.2.4`, Tailwind 4, TypeScript, scripts for `dev`, `build`, `start`, and `lint`. |
| `pksp-website/website-source/src/app/page.tsx` | Still default create-next-app starter content. It is not a PKSP website implementation. |
| `pksp-website/website-source/src/app/layout.tsx` | Metadata still references ACCIONA Energia. Needs PKSP metadata before use. |
| `pksp-website/website-source/src/data/site.ts` | Contains ACCIONA reference data, not PKSP production content. |
| `pksp-website/website-source/src/styles/tokens.css` | ACCIONA-inspired design tokens are present for future adaptation. |
| `pksp-website/website-source/src/components/ui/Icon.tsx` | Custom icon component scaffold exists. |
| `pksp-website/website-source/next.config.ts` | No static export or production-specific config yet. |

## Reference Mirrors

| Reference Set | Count | How It Should Be Used |
|---------------|-------|-----------------------|
| Next.js docs | 418 Markdown files | Use for implementation decisions around App Router, static export, deployment, production checks, metadata, images, forms, and routing. See [Framework Reference Coverage](reference-document-coverage.md). |
| Payload CMS docs | 150 Markdown files | Use only if PKSP later approves CMS-backed content editing, forms, SEO tools, uploads, or admin workflows. See [Framework Reference Coverage](reference-document-coverage.md). |
| ACCIONA reference | 9 authored Markdown files plus assets | Use as design inspiration, not as copy or a direct brand clone. |

## Completion Gaps Found

| Gap | Impact | Where addressed |
|-----|--------|-----------------|
| Platform sub-book homepage/sidebar were placeholders. | Separate GitBook space for platform was unclear. | Fixed in `docs/../pksp-platform/docs/README.md` and `docs/../pksp-platform/docs/SUMMARY.md`. |
| Website content structure was incomplete. | Non-technical readers could not see target pages or content requirements. | Completed in `pksp-website/docs/02-website-content/structure.md`. |
| Timeline existed only as broad rollout phases. | It did not account for custom architecture and line-by-line code review. | Added in `implementation-plan.md`. |
| Backend/frontend code review expectations were spread across detailed docs. | Non-technical reviewers needed one shared standards page for both platforms. | Added in `implementation-standards.md`. |
| Every document was not visible in one audit appendix. | The instruction to account for each single document needed stronger evidence. | Added in `document-inventory.md`. |
| Vendor mirrors were counted but not summarized per file. | Implementers needed concise per-file reference coverage without flooding business pages. | Added in `reference-document-coverage.md`. |
| Website source in repo is not production-ready. | It cannot be treated as the current live site source. | Called out in current state, stack, and source coverage. |
| Current website production source, forms, SEO, analytics, redirects, assets, and hidden DNS records remain unknown. | Website migration dates depend on receiving this data. | Listed as Phase 0/1 data requirements. |
| ERP authority matrix, cost centers, DCC policy, finance reports, HR/QHSE priority, and external data policy remain open. | ERP feature routing and reporting cannot be finalized without them. | Listed in the master implementation plan and PRD open questions. |
