# Deployment Rollback Runbook

This runbook covers practical rollback for the current Liara deployment.

Current environments:

- development/staging app: `workflow-dev`
- production app: `workflow-prod`
- development/staging database: `workflow-dev-db`
- production database: `workflow-prod-db`
- media disk: `media`, mounted to `/usr/src/app/media`

Examples below use `workflow-dev`; replace app, database, and URLs deliberately before operating on production.

## Principles

1. Prefer rolling forward with a small fix when the database schema is safe.
2. Roll back application code only when the current release is broken and a known-good commit exists.
3. Do not roll back the database unless there is confirmed data corruption or a migration cannot be safely reversed.
4. Take a fresh database backup before any destructive restore.
5. Record the incident, commit used, commands run, and verification result.

## Fast App-Only Rollback

Use this when:

- the latest deploy has a UI/runtime bug
- migrations were not run, or migrations were backward-compatible
- database data is healthy
- media files are healthy

Steps:

1. Find a known-good commit:

```bash
git log --oneline --decorate -10
```

2. Create a rollback branch from that commit:

```bash
git switch -c rollback/workflow-dev YYYYGOODCOMMIT
```

3. Deploy that branch to Liara:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara deploy --app workflow-dev --build-location iran --no-app-logs
```

4. Verify:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
curl -I -L --max-time 20 https://workflow-dev.liara.run/healthz/
```

5. Browser-check login, dashboard, one workflow detail page, and one attachment download.

6. Return local working tree to `main`:

```bash
git switch main
```

7. Create a normal fix commit on `main` after the incident is understood.

## Roll Forward Fix

Use this when:

- the issue is understood
- the fix is small
- no data restore is needed

Steps:

1. Fix on `main`.
2. Run:

```bash
python3 manage.py check
python3 manage.py test
python3 -m compileall accounts auditlog core correspondence opsflow payment_claims procurement reporting
```

3. Commit and push.
4. Deploy to Liara.
5. Run browser acceptance checks from [../../archive/2026-05/AUDIT_2026-05-02.md](../../archive/2026-05/AUDIT_2026-05-02.md).

## Database Restore Rollback

Use only when:

- data is corrupted
- a bad migration damaged data
- application rollback alone is not enough

Do not do this during normal UI bugs.

Steps:

1. Put the app in a low-traffic/maintenance window if possible.
2. Create a fresh managed database backup before restore:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara db backup create --name workflow-dev-db
```

3. Identify the restore target backup from Liara.
4. Restore first into a temporary app/database when practical.
5. If production restore is approved, follow the restore steps in [BACKUP_RESTORE.md](BACKUP_RESTORE.md).
6. Run:

```bash
python manage.py migrate
python manage.py check
```

7. Browser-check all critical flows.

## Migration-Specific Guidance

Before deploying a change with migrations:

- read the migration file
- decide if it is backward-compatible
- take a manual DB backup if the migration changes existing data
- avoid irreversible data migrations until the pilot process is mature

If a bad migration has already run:

- do not assume `migrate app previous_migration` is safe
- inspect whether the migration deleted columns/tables/data
- prefer restoring a backup into a temporary database first

## Media Rollback

Media rollback is separate from app rollback.

Uploaded files live on the mounted Liara disk at `/usr/src/app/media`. App rollback does not revert uploaded files.

Only restore media from backup when:

- files were accidentally deleted
- files are corrupted
- the database was restored to a point where attachment rows expect older media paths

Restore media using the procedure in [BACKUP_RESTORE.md](BACKUP_RESTORE.md).

## Incident Record Template

Copy this into the relevant issue/chat/doc after a rollback:

```text
Date:
App:
Incident summary:
Bad commit/release:
Rollback commit/release:
Database changed? yes/no
Media changed? yes/no
Backup taken before action? yes/no
Commands run:
Verification result:
Follow-up fix:
```

## Current Known-Good Baseline

As of `2026-05-02`, the latest documented healthy baseline includes:

- Liara app deploy succeeds
- `/healthz/` works when DNS/network is healthy
- dashboard browser smoke passed
- PDF upload passed
- executable upload rejection passed
- restore drill completed and temporary resources cleaned up
