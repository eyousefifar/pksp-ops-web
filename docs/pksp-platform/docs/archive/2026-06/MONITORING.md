# Monitoring Runbook

This runbook defines the minimum monitoring expected for the Liara staging and production environments.

## Health Endpoint

Use:

```text
https://workflow-dev.liara.run/healthz/
https://ops.pkspco.com/healthz/
```

Expected healthy response:

```json
{
  "status": "ok",
  "checks": {
    "database": "ok",
    "media_storage": "ok"
  }
}
```

In local development or S3 mode, `media_storage` may be `skipped`.

## What `/healthz/` Checks

The endpoint checks:

- PostgreSQL connectivity
- mounted media storage when `HEALTH_CHECK_MEDIA_STORAGE=True`

Default behavior:

- local development: media storage check is skipped by default
- production with `USE_S3=False`: media storage check is enabled by default
- production with `USE_S3=True`: media storage check is skipped because Django storage is S3-backed

If the database check or required media check fails, the endpoint returns HTTP `503`.

## Liara Environment Variable

For Liara apps using mounted media storage, set this explicitly:

```env
HEALTH_CHECK_MEDIA_STORAGE=True
```

This makes `/healthz/` fail if the `media` disk is not mounted or is not writable.

## External Uptime Check

For staging, create an external uptime check against:

```text
https://workflow-dev.liara.run/healthz/
```

For production, the primary check should target:

```text
https://ops.pkspco.com/healthz/
```

Minimum settings:

- method: `GET`
- expected HTTP status: `200`
- frequency: every 5 minutes during pilot
- alert recipient: the technical owner responsible for Liara operations
- alert after: 2 consecutive failures

Keep development and production checks separate so a paused cost-control environment does not look like a production outage.

## Manual Checks After Every Deploy

Run:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara shell --app workflow-dev --command "python manage.py check"
```

For production, replace `workflow-dev` with `workflow-prod`.

Then verify:

```bash
curl -fsS https://workflow-dev.liara.run/healthz/
```

For production, verify `https://ops.pkspco.com/healthz/`.

If local DNS or proxy issues block `curl`, open `/healthz/` in the browser.

## Operational Signals To Watch

Investigate immediately if any of these happen:

- `/healthz/` returns non-`200`
- repeated HTTP `500` in Liara logs
- PostgreSQL connection errors
- upload failures
- authenticated attachment downloads fail
- dashboard or report pages become consistently slow
- media disk usage exceeds 70%

## Weekly Pilot Review

Once per week:

1. Check Liara app metrics for CPU, memory, and restarts.
2. Check PostgreSQL storage and backup status.
3. Check media disk usage.
4. Review new pilot feedback in `/feedback/`.
5. Record any incidents and follow-up actions in the project notes or issue tracker.

## Incident Record Template

Use this structure for every meaningful incident:

```text
Date/time:
Detected by:
User impact:
Symptom:
Root cause:
Fix applied:
Data affected:
Follow-up:
Owner:
```
