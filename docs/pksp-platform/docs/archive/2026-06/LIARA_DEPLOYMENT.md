# Liara Deployment Guide

This document is the practical runbook for deploying `Opsflow` to Liara.

## What You Already Have

You said you already purchased:

- a Liara PaaS app using Django runtime
- a PostgreSQL database product
- a file storage product

That is enough to deploy this MVP.

## Important Storage Clarification

Liara documentation distinguishes between two different storage patterns:

1. attached disk storage mounted into the app filesystem
2. S3-compatible object storage

This repository supports both patterns:

- `USE_S3=False`: use Django local file storage at `media/`
- `USE_S3=True`: use S3-compatible object storage via `django-storages`

Because the app currently stores files under `MEDIA_ROOT = BASE_DIR / "media"`, attached Liara disk storage works if you mount the disk to the relative path `media/`.

Important: the SSD capacity shown in a PaaS plan is not, by itself, a guarantee that application uploads are persisted safely. Liara PaaS filesystems are read-only by default, and writable filesystem changes outside a configured disk are temporary. For durable uploads with `USE_S3=False`, create a Liara PaaS disk and mount it to `media/`.

## Recommended First Deployment Shape

For the first deployment, use PostgreSQL and keep storage simple:

1. Configure the Django app with PostgreSQL
2. Deploy the repository
3. Run migrations
4. Create a superuser
5. Verify the app over HTTPS
6. Keep `USE_S3=False` initially
7. Mount the Liara PaaS disk named `media` to `media/`
8. Optionally switch to object storage later if that product is S3-compatible

Reason: database and app deployment are required immediately; storage complexity can be introduced after the base flow is working.

## Required App Configuration

Set these environment variables in Liara:

```env
SECRET_KEY=replace-with-a-long-random-secret
DEBUG=False
ALLOWED_HOSTS=your-app.liara.run,your-custom-domain.com
CSRF_TRUSTED_ORIGINS=https://your-app.liara.run,https://your-custom-domain.com
SECURE_SSL_REDIRECT=True
LOG_LEVEL=INFO
HEALTH_CHECK_MEDIA_STORAGE=True
ATTACHMENT_MAX_FILE_SIZE_MB=10
ATTACHMENT_MAX_FILES_PER_UPLOAD=5
ATTACHMENT_ALLOWED_EXTENSIONS=.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png

POSTGRESQL_DB_NAME=...
POSTGRESQL_DB_USER=...
POSTGRESQL_DB_PASS=...
POSTGRESQL_DB_HOST=...
POSTGRESQL_DB_PORT=5432

USE_S3=False
```

If you later confirm your Liara storage product is S3-compatible object storage, use:

```env
USE_S3=True
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_STORAGE_BUCKET_NAME=...
AWS_S3_ENDPOINT_URL=...
AWS_S3_REGION_NAME=...
AWS_S3_CUSTOM_DOMAIN=
```

## Start Command

Use:

```bash
gunicorn opsflow.wsgi
```

Liara’s Django docs also mention that Gunicorn workers can be tuned with the `GUNICORN_WORKERS` environment variable. Default is `3`. For the first deployment, keep the default unless your plan is very small and memory-constrained.

## Build / Release Commands

If Liara lets you set build or release commands, use:

```bash
python manage.py collectstatic --noinput
python manage.py migrate
```

If it only allows one runtime command, keep runtime as:

```bash
gunicorn opsflow.wsgi
```

and run `migrate` manually from the Liara console after deploy.

## Upload And Attachment Policy

Liara’s Django docs state Nginx defaults to a `1MB` upload limit. This project allows attachments up to `10MB` per file by default in Django validation.

To align the platform with the app, the repository now includes:

- `liara_nginx.conf` at the application repository root

It sets:

- `client_max_body_size 20M;`
- direct `/media` access is denied

That is sufficient for the current app-level file validation.

Default attachment rules:

- maximum file size: `ATTACHMENT_MAX_FILE_SIZE_MB=10`
- maximum files per form submit: `ATTACHMENT_MAX_FILES_PER_UPLOAD=5`
- allowed extensions: `ATTACHMENT_ALLOWED_EXTENSIONS=.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png`
- blocked executable-style MIME types are rejected even if a filename is misleading
- original filenames are normalized before being stored in `Attachment.original_name`

Attachments must be downloaded through Django's authenticated `/attachments/<id>/download/` route, not through direct media URLs.

## Logging

Set `LOG_LEVEL=INFO` for pilot use. Logs are emitted to stdout/stderr in this parseable format:

```text
ts=... level=... logger=... message=...
```

Liara captures these logs through the app logs UI/CLI. Use `WARNING` if logs become too noisy, and `DEBUG` only during short troubleshooting windows.

## Monitoring

Use [MONITORING.md](MONITORING.md) for the pilot monitoring setup.

For the current mounted-disk deployment, set:

```env
HEALTH_CHECK_MEDIA_STORAGE=True
```

With that enabled, `/healthz/` checks both PostgreSQL and the writable media mount. A missing or unwritable media disk returns HTTP `503`.

## Rollback

Use [ROLLBACK.md](ROLLBACK.md) for rollback decisions and commands.

Short rule:

- app-only bugs usually roll back or roll forward through Git + `liara deploy`
- database restore is only for confirmed data corruption or unsafe migrations
- media rollback is separate because uploaded files live on the mounted disk

## First Deployment Procedure

1. Push the repo to the Git provider connected to Liara.
2. Open your Liara app panel.
3. Set all environment variables listed above.
4. Confirm the Liara PaaS disk named `media` is mounted to `media/`.
5. Trigger deploy.
6. After deployment, open a Liara shell or console and run:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py collectstatic --noinput
```

7. Visit your app URL.
8. Test:
   - `/login/`
   - `/admin/`
   - dashboard home
   - one record create flow
   - one attachment upload

## What To Verify Immediately

After first deploy:

1. Login works
2. Static CSS loads
3. Dashboard opens without `500`
4. Creating a purchase request works
5. Attachment upload works for a file larger than 1MB but smaller than 10MB
6. Admin loads
7. Database writes persist across app restarts
8. If using disk storage, uploaded files still exist after redeploy or restart
9. `/healthz/` returns HTTP `200` with `status: ok`

Latest documented staging smoke result:

- date: `2026-05-02`
- dashboard check: passed
- allowed PDF upload: passed
- blocked executable upload: passed
- reporting pages and CSV export buttons: passed
- printable record views: passed

Latest documented staging deployment note:

- `core.0002_pilotfeedback` migration applied on Liara
- `python manage.py check` passed inside the Liara app container
- `HEALTH_CHECK_MEDIA_STORAGE=True` is set on Liara
- `/healthz/` returned `database: ok` and `media_storage: ok`
- pending actions page deployed at `/reports/pending/`

## Current Disk Storage Setup

The Liara workflow deployments use PaaS disk storage:

- development/staging app: `workflow-dev`
- production app: `workflow-prod`
- disk name: `media`
- disk size: `5GB`
- mount path: `media`
- runtime mount verified as `/usr/src/app/media`
- attachment persistence verified by uploading a PDF to a test letter, redeploying, and confirming the file remained available
- Django setting: `USE_S3=False`

This works with the current code because `MEDIA_ROOT` resolves to `/usr/src/app/media` in Liara.

The disk was created with:

```bash
liara disk:create --app workflow-dev --name media --size 5
```

Important CLI note: Liara CLI `9.4.7` parses deploy disk mappings with a colon, not an equals sign. Use:

```bash
liara deploy --app workflow-dev --build-location iran --disks media:media
```

For production, use `--app workflow-prod` after confirming you are operating on the production app intentionally.

The repository now stores the equivalent `liara.json` configuration:

```json
{
  "disks": [
    {
      "name": "media",
      "mountTo": "media"
    }
  ]
}
```

Do not remove this from `liara.json` unless you intentionally want to detach the disk on the next deployment.

## Media Retention

Pilot policy is documented in [../policies/MEDIA_RETENTION.md](../policies/MEDIA_RETENTION.md).

Short rule:

- do not automatically delete production attachments during pilot
- monitor disk usage
- define formal business/legal retention before broad production rollout

## If Your Storage Product Is S3-Compatible Object Storage

When ready:

1. Obtain access key, secret, endpoint, region, bucket name, and optional custom domain
2. Set:

```env
USE_S3=True
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_STORAGE_BUCKET_NAME=...
AWS_S3_ENDPOINT_URL=...
AWS_S3_REGION_NAME=...
AWS_S3_CUSTOM_DOMAIN=
```

3. Redeploy
4. Upload a new attachment from the UI and confirm download works

For a later migration from PaaS disk to Object Storage, copy all files from the mounted `media/attachments/` directory to the bucket while preserving object keys. The database stores file paths, so preserving paths keeps existing attachment records usable.

## Known MVP Operational Gaps

This scaffold is deployable, but before broader production usage you should plan for:

- keep any exposed or temporary PostgreSQL passwords rotated before real use
- do not store important production attachments on unmounted app filesystem
- test the backup and restore procedure in [BACKUP_RESTORE.md](BACKUP_RESTORE.md)
- monitoring and alerting
- optional Persian date display improvements without changing stored dates

## Recommended Next Technical Pass Before Real Staff Use

1. Reactivate the needed Liara app and database for the work session
2. Browser smoke-check production through `https://ops.pkspco.com`
3. Re-evaluate Object Storage before broad production or multi-instance deployment
4. Review pilot feedback weekly and convert accepted items into roadmap tasks
5. Add the first external uptime check for `/healthz/` later using [MONITORING.md](MONITORING.md)

## Information That Would Help Refine This Further

If you send the Liara specs you bought, the most useful items are:

- app URL or domain
- how Liara exposes build/start commands for your plan
- exact PostgreSQL connection values or format
- whether your file storage product is an attached disk or S3-compatible object storage
- if it is a disk, what mount path Liara asks for
- if it is object storage, the exact S3-compatible values

With that, this can be turned into a provider-specific final deployment checklist.
