# Future Website And Domain Strategy

This document preserves the planning conversation for after the current workflow platform roadmap is stable enough for pilot use.

## Context

PKSP currently has a public company website hosted outside Liara. The current provider is not ideal, and deployment is awkward because the website is built from a Next.js app and then exported statically for a WordPress-oriented hosting environment.

Management direction for the public website:

- present PKSP as a serious renewable energy and decarbonization company
- communicate who PKSP is, what it does, why it is different, and how its projects contribute to sustainable development in Iran
- take broad visual/product inspiration from `acciona-energia.com`
- focus on renewable energy financing, solar power plants, flare gas recovery, energy efficiency, carbon reduction, and self-consumption solutions
- key message: `Building sustainable energy infrastructure for the future.`

## Strategic Recommendation

Keep the public website and the internal workflow platform separate.

They have different audiences, security requirements, deployment risks, and data models:

- public website: marketing, brand, projects, sustainability content, lead/contact surface
- workflow platform: authenticated internal operations, approvals, attachments, audit history, database-backed business records

Do not merge them into one codebase or one runtime.

## Recommended Domain Map

Use subdomains to keep boundaries clear:

- `pkspco.com`: canonical public website
- `www.pkspco.com`: public website alias
- `ops.pkspco.com` or `workflow.pkspco.com`: internal workflow platform
- `staging.pkspco.com`: public website staging
- `ops-staging.pkspco.com`: workflow staging, if needed later

Avoid serving the internal workflow app under a path like `pkspco.com/workflow`. A subdomain is cleaner for security, cookies, CSRF configuration, routing, future scaling, and operational separation.

## Website Migration Plan

Do not combine hosting migration, redesign, and stack refactor into one large risky step.

Recommended sequence:

1. Finish the critical workflow platform roadmap items first.
2. Add a production subdomain for the workflow platform, likely `ops.pkspco.com`.
3. Migrate the existing public website hosting away from the current provider with minimal code/design change.
4. Audit the current website codebase, content structure, deployment process, SEO baseline, and assets.
5. Decide whether to keep/refactor Next.js or rebuild with a static-first stack.
6. Redesign the public website around PKSP's energy/decarbonization positioning.

## Website Stack Direction

For the public website, prefer static-first unless there is a clear need for server-rendered dynamic behavior.

Good options:

- Astro: likely best fit for a corporate marketing/project/sustainability website.
- Next.js static export: acceptable if the existing codebase is clean enough and the site remains static.
- Next.js runtime on Liara: use only if SSR, API routes, middleware, redirects, or dynamic server features are required.

Avoid unnecessary CMS complexity at first. If non-technical staff need regular content editing, evaluate a CMS after the redesign requirements are clearer.

## Workflow Platform Direction

The current Django workflow platform should stay as a separate Liara app.

Future production naming should be cleaned up before broader real use:

- `workflow-dev`: development or staging
- `workflow-prod`: real internal production
- `workflow-prod-db`: production PostgreSQL database
- `workflow-prod-media`: production media disk or object storage

The current `workflow-dev` deployment is acceptable for pilot experimentation, but should not become the permanent production naming without an explicit decision.

## Current Migration Planning Status

This work has now moved from future discussion into active planning.

The active migration plan is now recorded in:

- [PKSP Website Migration Plan](../../../../pksp-website/docs/04-migration/WEBSITE_MIGRATION_FULL.md)

Keep this document as the strategic design note. Use the migration plan for execution.

## First Concrete Tasks

1. Decide final workflow subdomain: `ops.pkspco.com` vs `workflow.pkspco.com`.
2. Inventory DNS records currently used by `pkspco.com`.
3. Decide whether Liara will host both the public website and the workflow platform.
4. Migrate the current website as-is to a Liara static or Next.js app.
5. Add staging and production deployment paths for the website.
6. Audit the current website code and content.
7. Prepare a redesign brief based on PKSP positioning and Acciona-style inspiration.
