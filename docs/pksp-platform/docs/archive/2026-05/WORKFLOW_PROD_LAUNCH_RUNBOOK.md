# Workflow Production Launch Runbook

Last updated: 2026-05-05

This runbook is the execution checklist for creating `workflow-prod` on Liara and binding it to `ops.pkspco.com`.

## Decision

Proceed with this phase only:

```text
Create workflow-prod on Liara and connect ops.pkspco.com to it.
```

Do not do these in this phase:

- do not migrate `pkspco.com`
- do not migrate `www.pkspco.com`
- do not change NetAfraz nameservers
- do not transfer the domain
- do not touch email, MX, SPF, DKIM, POP, SMTP, or mail records
- do not run demo seed data in production

## Storage Choice

Use Liara mounted disk for `workflow-prod` first.

Reasons:

- this app has already been tested with mounted disk storage
- `MEDIA_ROOT=/usr/src/app/media` works with the current code
- `/healthz/` can verify the mounted disk with `HEALTH_CHECK_MEDIA_STORAGE=True`
- it is simpler and lower-risk for the first small internal production launch

Do not start production on Object Storage until we run a separate Object Storage smoke test.

Move to Object Storage later if:

- production documents become high-value records from day one
- the app needs multiple runtime instances
- file volume grows beyond a practical mounted disk plan
- management wants storage lifecycle policies or easier object-level operations

## Resource Names

Use:

```text
Liara app: workflow-prod
Platform: Django
Location: Iran
App plan: standard-base-g2
Database: workflow-prod-db
Database plan: medium-g2
Storage disk: media
Storage disk size: 5 GB
Disk mount path: media
Custom domain: ops.pkspco.com
```

Current status as of 2026-05-06:

- `company-workflow-prod-net` has been created in Liara.
- `workflow-prod` has been created as a separate Django app in Liara.
- `workflow-prod-db` has been created as a separate PostgreSQL database in Liara.
- `media` disk has been created for `workflow-prod`.
- Non-database production environment variables have been set on `workflow-prod`.
- The production `SECRET_KEY` has been generated and set on `workflow-prod`.
- Production database environment variables have been set on `workflow-prod`.
- `workflow-prod` has been deployed with the `media` disk mounted.
- Production migrations have been applied.
- `python manage.py check` and `python manage.py check --deploy` pass on `workflow-prod`.
- The mounted `media` disk and `/healthz/` endpoint have been verified.
- Production superuser account `mmiladmm` has been created and password setup is complete.
- Default-domain browser smoke test passed for login, admin, and `/healthz/`.
- DNS mapping is still pending.
- No NetAfraz nameservers, DNS records, website hosting records, or email records have been changed.

Keep:

```text
workflow-dev
```

as staging/dev.

## Network

Use one private network for `workflow-prod` and `workflow-prod-db`.

Acceptable options:

- create a clearly named production network such as `company-workflow-prod-net`
- use the same existing workflow private network only if Liara product constraints or simplicity make that preferable

Preferred:

```text
company-workflow-prod-net
```

Reason:

- clearer separation between production and staging
- easier to reason about later

## Production Environment Variables

Minimum app environment:

```env
DEBUG=False
ALLOWED_HOSTS=workflow-prod.liara.run,ops.pkspco.com
CSRF_TRUSTED_ORIGINS=https://workflow-prod.liara.run,https://ops.pkspco.com
SECURE_SSL_REDIRECT=True
HEALTH_CHECK_MEDIA_STORAGE=True
USE_S3=False
LOG_LEVEL=INFO
ATTACHMENT_MAX_FILE_SIZE_MB=10
ATTACHMENT_MAX_FILES_PER_UPLOAD=5
ATTACHMENT_ALLOWED_EXTENSIONS=.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png
```

Add a production-only secret:

```env
SECRET_KEY=generate-a-new-long-random-production-secret
```

Add production database variables from `workflow-prod-db`:

```env
POSTGRESQL_DB_NAME=postgres
POSTGRESQL_DB_USER=...
POSTGRESQL_DB_PASS=...
POSTGRESQL_DB_HOST=workflow-prod-db
POSTGRESQL_DB_PORT=5432
```

Do not reuse `workflow-dev` database credentials.

Before setting database env vars, collect the private connection values from the Liara `workflow-prod-db` panel. Expected values are usually:

```text
POSTGRESQL_DB_NAME=postgres
POSTGRESQL_DB_USER=root
POSTGRESQL_DB_HOST=workflow-prod-db
POSTGRESQL_DB_PORT=5432
```

The database password must come from the Liara production database panel. Do not write it into this repository.

## Liara CLI Commands

Use these after creating the app/database/disk in Liara, replacing the database credentials with production values.

Clear proxy variables first when Liara CLI hangs:

```bash
unset HTTP_PROXY HTTPS_PROXY http_proxy https_proxy ALL_PROXY all_proxy
```

Set non-database env vars:

```bash
liara env:set --force --app workflow-prod \
  DEBUG=False \
  USE_S3=False \
  ALLOWED_HOSTS=workflow-prod.liara.run,ops.pkspco.com \
  CSRF_TRUSTED_ORIGINS=https://workflow-prod.liara.run,https://ops.pkspco.com \
  SECURE_SSL_REDIRECT=True \
  HEALTH_CHECK_MEDIA_STORAGE=True \
  LOG_LEVEL=INFO \
  ATTACHMENT_MAX_FILE_SIZE_MB=10 \
  ATTACHMENT_MAX_FILES_PER_UPLOAD=5 \
  ATTACHMENT_ALLOWED_EXTENSIONS=.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png
```

Set `SECRET_KEY` separately:

```bash
liara env:set --force --app workflow-prod SECRET_KEY='PASTE_NEW_PRODUCTION_SECRET'
```

Set database env vars separately:

```bash
liara env:set --force --app workflow-prod \
  POSTGRESQL_DB_NAME=postgres \
  POSTGRESQL_DB_USER='PROD_DB_USER' \
  POSTGRESQL_DB_PASS='...' \
  POSTGRESQL_DB_HOST=workflow-prod-db \
  POSTGRESQL_DB_PORT=5432
```

Deploy:

```bash
liara deploy --app workflow-prod --build-location iran --disks media:media
```

Run migrations/check:

```bash
liara shell --app workflow-prod --command "python manage.py migrate"
liara shell --app workflow-prod --command "python manage.py check"
```

Create the first production superuser:

```bash
liara shell --app workflow-prod
python manage.py createsuperuser
```

If the superuser account already exists with no usable password, set its password interactively instead:

```bash
liara shell --app workflow-prod
python manage.py changepassword mmiladmm
```

Do not run:

```bash
python manage.py seed_demo_data --reset
```

## Default Domain Smoke Test

Before touching NetAfraz DNS, test:

```text
https://workflow-prod.liara.run/login/
https://workflow-prod.liara.run/admin/
https://workflow-prod.liara.run/healthz/
```

Browser checklist:

- login works
- logout works
- admin works
- dashboard works
- `/healthz/` returns `database=ok` and `media_storage=ok`
- create a real or disposable production test letter
- upload a PDF
- download the PDF
- delete or clearly label test records if needed

## Add `ops.pkspco.com`

Only after the default Liara URL works:

Liara CLI `9.4.7` does not expose an app custom-domain command. Use the Liara dashboard for this step.

1. Open Liara app `workflow-prod`.
2. Add custom domain:

```text
ops.pkspco.com
```

3. Liara will show required DNS records.
4. Stop and record/screenshot those exact records.
5. Do not edit NetAfraz DNS until the records are mapped.

Liara's domain docs indicate the required records can include:

- a routing record such as `ALIAS` or `CNAME`
- a `TXT` ownership verification record
- a `CNAME` DNS-01 challenge record for SSL issuance/renewal

References:

- https://docs.liara.ir/paas/domains/add-domain/
- https://docs.liara.ir/paas/domains/add-subdomains/
- https://docs.liara.ir/paas/domains/enable-ssl/

Liara records shown for `ops.pkspco.com` on 2026-05-06:

```text
Record: ALIAS / ANAME / CNAME
Name: ops
Value: el-capitan.liara.cloud

Record: TXT
Name: liara-challenge.ops
Value: bc4befa7-5035-44be-92a4-6f8ce3f22376

Record: CNAME
Name: _acme-challenge.ops
Value: ops-pkspco-com._acme-challenge.liara.cloud
```

## NetAfraz DNS Rules

Use:

```text
DirectAdmin -> DNS Management
```

Only add records required by Liara for `ops.pkspco.com`.

Do not delete or modify:

```text
pkspco.com. A 89.42.44.77
www A 89.42.44.77
mail A 89.42.44.77
pop A 89.42.44.77
smtp A 89.42.44.77
ftp A 89.42.44.77
MX 10 mail.pkspco.com.
SPF TXT
x._domainkey TXT
NS irns1.netafraz.com.
NS irns2.netafraz.com.
```

Observed from screenshots:

- NetAfraz DirectAdmin has DNS Management available.
- The zone includes `ftp`, `mail`, `pkspco.com.`, `pop`, `smtp`, `www`.
- MX points to `10 mail.pkspco.com.`
- SPF exists at root.
- DKIM exists as `x._domainkey`.
- Existing TTL values are `3600`.

For a subdomain record, DirectAdmin will usually use:

```text
ops
```

as the name, not `ops.pkspco.com`, unless the specific field expects a full domain. Confirm against Liara's exact requested records before editing.

NetAfraz DirectAdmin mapping for the Liara records:

```text
Type: CNAME
Name: ops
Value: el-capitan.liara.cloud.
TTL: 3600

Type: TXT
Name: liara-challenge.ops
Value: bc4befa7-5035-44be-92a4-6f8ce3f22376
TTL: 3600

Type: CNAME
Name: _acme-challenge.ops
Value: ops-pkspco-com._acme-challenge.liara.cloud.
TTL: 3600
```

Use `CNAME` for the first record if DirectAdmin does not support `ALIAS` or `ANAME`. This is acceptable because `ops.pkspco.com` is a subdomain.

Status after NetAfraz DNS entry on 2026-05-06:

```bash
dig +short ops.pkspco.com CNAME
# el-capitan.liara.cloud.

dig +short _acme-challenge.ops.pkspco.com CNAME
# ops-pkspco-com._acme-challenge.liara.cloud.

dig +short liara-challenge.ops.pkspco.com TXT
# "bc4befa7-5035-44be-92a4-6f8ce3f22376"
```

HTTP reaches Liara and redirects to HTTPS. HTTPS initially returned an SNI/certificate-not-ready error while Liara SSL issuance/attachment was still pending:

```text
curl: (35) OpenSSL ... tlsv1 unrecognized name
```

Status on 2026-05-09:

```bash
curl -I -L https://ops.pkspco.com/healthz/
# HTTP/2 200
```

This means DNS, Liara routing, SSL/SNI, and the production health endpoint are now active for `ops.pkspco.com`.

Browser status on 2026-05-09:

- `https://ops.pkspco.com/login/` works.
- `https://ops.pkspco.com/admin/` works.
- `https://ops.pkspco.com/healthz/` works.
- The production database is intentionally separate from `workflow-dev`; test users and records from `workflow-dev` were not migrated.
- Authenticated users who open `/login/` redirect to the dashboard after deployment `f5b6cf7`.

## Acceptance Criteria

This phase is complete when:

- `workflow-prod` exists as a separate Liara app
- `workflow-prod-db` exists and is used by the app
- production media disk is mounted to `media`
- production env vars are set
- latest verified Git commit is deployed
- migrations are applied
- production superuser exists
- default Liara URL works
- `ops.pkspco.com` resolves and has SSL
- `/healthz/` on `ops.pkspco.com` returns healthy checks
- login/admin/dashboard/upload/download/logout work on `ops.pkspco.com`
- no NetAfraz website or mail records were changed

## Rollback

If `workflow-prod` default URL fails before DNS:

- keep using `workflow-dev`
- fix `workflow-prod` without touching DNS

If `ops.pkspco.com` DNS fails:

- remove only the new `ops` records added for Liara
- leave root website/mail records untouched

If production data exists:

- back up `workflow-prod-db`
- back up production media
- do not delete production resources until backups are verified
