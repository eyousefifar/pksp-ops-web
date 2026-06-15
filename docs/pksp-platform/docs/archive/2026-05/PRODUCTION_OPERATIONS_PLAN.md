# Production Operations Plan

This document turns the remaining roadmap items into concrete operating decisions before broader staff rollout.

## Current Recommendation

Keep `workflow-dev` as the pilot environment. Create a separate production app only when pilot feedback is stable enough to avoid frequent destructive data changes.

Recommended environments:

- `workflow-dev`: pilot, testing, internal validation
- `workflow-prod`: future production

Recommended domain:

- pilot: `workflow-dev.liara.run`
- production: `ops.pkspco.com`

Website and domain migration planning is recorded in:

- [PKSP Website Migration Plan](../../../../pksp-website/docs/04-migration/WEBSITE_MIGRATION_FULL.md)

Workflow production execution is recorded in:

- [WORKFLOW_PROD_LAUNCH_RUNBOOK.md](WORKFLOW_PROD_LAUNCH_RUNBOOK.md)

Do not run the public company website and this internal workflow app in the same Django project, database, or runtime.

## Storage Decision Gate

Current pilot storage remains acceptable:

- `USE_S3=False`
- Liara PaaS disk `media`
- mounted at `/usr/src/app/media`
- attachments backed up through the media backup runbook

Move to Liara Object Storage before broader production if any of these become true:

- more than one app instance is needed
- file volume grows beyond the practical mounted disk plan
- the company wants storage lifecycle policies, separate storage access management, or easier bulk file operations
- attachments become business-critical records with formal retention requirements

Migration principle:

- preserve object keys under `attachments/...`
- keep database attachment paths unchanged
- copy files from the mounted disk to the bucket before switching `USE_S3=True`
- verify old and new attachments through Django authenticated download views

## Domain And Naming Plan

Before production:

1. Choose the canonical internal subdomain.
2. Configure DNS at the domain provider.
3. Add the custom domain in Liara.
4. Set `ALLOWED_HOSTS` to include both Liara and custom domains during cutover.
5. Set `CSRF_TRUSTED_ORIGINS` for every HTTPS origin users will open.
6. Keep `SECURE_SSL_REDIRECT=True`.
7. Smoke-test login, logout, attachment download, CSV export, and print pages on the custom domain.

Recommended production values:

```env
ALLOWED_HOSTS=workflow-prod.liara.run,ops.pkspco.com
CSRF_TRUSTED_ORIGINS=https://workflow-prod.liara.run,https://ops.pkspco.com
SECURE_SSL_REDIRECT=True
DEBUG=False
```

## Monitoring Expectations

Minimum pilot monitoring:

- check `/healthz/` after every deploy
- review Liara app logs after deploy and after reported incidents
- watch database storage and CPU/RAM in Liara
- monitor mounted media disk usage weekly
- create a manual backup before every migration that changes data shape

Signals that need action:

- repeated HTTP `500`
- `/healthz/` failing
- slow dashboard/report pages after record count grows
- upload failures or missing attachment files
- PostgreSQL connection errors
- media disk usage above 70%

Production monitoring should add:

- external uptime check for `/healthz/`
- alert route to the responsible technical owner
- monthly restore drill or at least quarterly restore drill
- documented incident log with date, symptom, cause, fix, and follow-up

## Pilot Feedback Workflow

The app includes an authenticated feedback form at:

```text
/feedback/
```

Rules:

- all logged-in users can submit feedback
- normal users see only their own feedback
- staff users see all feedback
- admins triage status, severity, and internal notes in Django admin

Weekly pilot review:

1. Export or review new feedback items.
2. Classify each item as bug, UX issue, workflow gap, report gap, or future enhancement.
3. Convert urgent bugs into immediate fixes.
4. Convert accepted workflow/reporting gaps into roadmap tasks.
5. Mark rejected or deferred requests explicitly so expectations stay clear.

## Broader Production Entry Criteria

Move beyond controlled pilot only when:

- all pilot users can complete their workflows without developer assistance
- no known permission leak remains
- backup and restore have been tested after the latest schema changes
- file storage strategy is explicitly accepted for the expected scale
- production domain and SSL are configured
- monitoring ownership is assigned
- feedback backlog has been reviewed and prioritized
