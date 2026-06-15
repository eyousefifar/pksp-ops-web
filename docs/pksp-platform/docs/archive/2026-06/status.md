# Status

Last verified: 2026-05-17.

## Current Summary

Opsflow is a Django modular-monolith MVP for PKSP internal operations. Local development is ready on this laptop. Liara production resources are currently on for workflow verification and deploy work; development resources should still be started only when needed.

## Repository

- Branch: `main`, synced with `origin/main`.
- Remote: `https://github.com/mmiladmmohammadi/pksp-tool.git`.
- Local Python env: `.venv/`.
- Local env file: `.env`, copied from `.env.example`, suitable for SQLite-based development.
- Local-only contributor notes: `AGENTS.md`, ignored through `.git/info/exclude`.
- Local-only source data: `private-data/`, ignored through `.gitignore`.

## Verified Locally

```bash
source .venv/bin/activate
python manage.py check
python manage.py test
```

Results:

- `manage.py check`: passed.
- Test suite: 85 tests passed.
- Known local warning: `staticfiles/` does not exist until `collectstatic`; this is not blocking development.

## Latest Product Changes

**2026-05-16**: User-facing timestamps switched from Gregorian to Jalali/Persian rendering through a shared `persian_datetime` template filter.

**2026-05-16**: Pending-actions reporting hardened — section totals reflect real counts instead of preview limits; pending-approval queries require actionable workflow statuses.

**2026-05-16**: Workflow list-page smoke coverage expanded for all three modules. Tests now cover authenticated list-page filtering and CSV exports.

**2026-05-17**: Create/edit forms hardened with auto-department for non-admin users. Cost centers constrained to same department.

**2026-05-17**: Purchase request approval flow redesigned — PRs go from requester to division manager to finance (with optional management approval above 400M IRR threshold).

**2026-05-17**: Production org bootstrap via `sync_org_from_excel` — 17 departments, 25 personnel accounts, Division model, division-manager assignment.

**2026-05-17**: Purchase request visibility tightened — drafts private to requester, division managers only see at division_review, dashboard scoped to visible records.

## Liara State

| Resource | Status |
|----------|--------|
| `workflow-prod` | ACTIVE, scale 1 |
| `workflow-dev` | ACTIVE, scale 0 |
| `workflow-prod-db` | ON |
| `workflow-dev-db` | OFF |

### Live Production Checks

- `https://ops.pkspco.com/healthz/`: HTTP 200, `database:ok, media_storage:ok`
- `https://ops.pkspco.com/login/`: HTTP 200
- `https://ops.pkspco.com/admin/`: HTTP 200 (after login)

## Latest Deployment

- Date: 2026-05-17.
- Commit: `72ec69d`.
- Liara release: `v10`.
- Pre-deploy: 85 tests passed.
- Post-deploy: `/healthz/` healthy, `manage.py check` passed, all five divisions have active division-manager coverage.

## Known Gaps

- Production backup not verified after shutdown/startup cycle.
- External uptime monitoring not confirmed active.
- Browser smoke tests are manual (no Playwright/Selenium).
- Cost centers need real source data.
- Password reset policy needed before broad rollout.
- No notification system — users rely on dashboard and pending-actions pages.

## Immediate Next Actions

1. Run authenticated production smoke checks.
2. Confirm backup status.
3. Verify uptime monitoring.
4. Decide cost-center model.
5. Use [pilot-checklist.md](pilot-checklist.md) before controlled staff use.
