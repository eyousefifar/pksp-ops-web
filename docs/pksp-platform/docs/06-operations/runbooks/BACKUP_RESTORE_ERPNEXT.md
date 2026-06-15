# Backup and Restore Runbook

- **Scope**: ERPNext database and file backups for PKSP's Document Control MVP
- **Date**: 2026-06-07
- **Status**: Local backup/restore rehearsal automation is implemented and verified; staging/production scheduled backups and external storage are still pending.

> **Source of truth**: ERPNext database + public/private files are the record of business data. Next.js has no business file storage of record.

## What to Back Up

| Component | Why | Location in Local Stack |
|-----------|-----|------------------------|
| MariaDB database | All DocTypes, users, permissions, workflow states | `db-data` Docker volume |
| Site files (public) | Uploaded document versions, attachments | `sites` volume → `sites/<site-name>/public/files/` |
| Site files (private) | Private attachments, exports | `sites` volume → `sites/<site-name>/private/files/` |
| Site config | `site_config.json`, encryption keys | `sites` volume → `sites/<site-name>/site_config.json` |

## Backup Cadence

| Environment | Frequency | Retention |
|-------------|-----------|-----------|
| Local dev | On demand only | Until `docker compose down -v` |
| Staging | Daily | 7 days |
| Production | Daily + before every deploy | 30 days minimum |

## Backup Methods

### Method 1: Frappe Bench Backup (Recommended)

Run from inside the backend container:

```bash
docker compose exec -T backend bench --site <site-name> backup --with-files
```

This produces:

- A SQL dump of the site database
- A tarball of public files
- A tarball of private files

Files are written to `sites/<site-name>/private/backups/` inside the container. Copy them to external storage:

```bash
# Example: copy to a local backup directory
docker compose cp backend:/home/frappe/frappe-bench/sites/<site-name>/private/backups/ ./backups/$(date +%Y%m%d-%H%M%S)/
```

### Method 2: Docker Volume Snapshots

> ⚠️ Snapshots must be taken while the database is quiesced or in a known-consistent state. Prefer Method 1 for routine backups.

```bash
# Stop the stack to ensure consistency
docker compose stop

# Backup volumes (example with tar)
docker run --rm -v pksp-erp_db-data:/source -v $(pwd)/backups:/target alpine tar czf /target/db-data-$(date +%Y%m%d).tar.gz -C /source .
docker run --rm -v pksp-erp_sites:/source -v $(pwd)/backups:/target alpine tar czf /target/sites-$(date +%Y%m%d).tar.gz -C /source .

# Start the stack again
docker compose start
```

### Method 3: Automated Scheduled Backup

In production, configure a scheduled job (cron, Kubernetes CronJob, or platform scheduler) to run:

```bash
docker compose exec -T backend bench --site <site-name> backup --with-files
```

Then sync the resulting backup files to encrypted, access-controlled external storage (S3-compatible, platform-native, or off-site).

## Backup Verification Checklist

- [x] Local backup files are created without errors by `erpnext-app/scripts/backup-restore-rehearsal.sh`.
- [x] Local SQL, public file, and private file archives are non-empty when generated.
- [ ] Backup files are copied to external storage successfully.
- [ ] Backup storage is encrypted at rest.
- [ ] Backup storage access is restricted (not public).
- [x] Local restore rehearsal passes against a disposable non-production site.
- [ ] Staging restore rehearsal passes against a disposable non-production environment.

## Local Restore Rehearsal

Run from `erpnext-app/` while the local Docker stack is running:

```bash
./scripts/backup-restore-rehearsal.sh
```

The script is source-site safe by default:

1. Uses `FRAPPE_SITE_NAME` or `frontend` as the source site.
2. Refuses to run if the restore site name equals the source site.
3. Verifies the source site lists `pksp_erp` and has at least one `PKSP Document`.
4. Runs `bench --site <source> backup --with-files`.
5. Confirms SQL, public files, and private files are present and non-empty when generated.
6. Creates a timestamped disposable site named `pksp-restore-<timestamp>`.
7. Restores the SQL and file archives into the disposable site.
8. Verifies `erpnext`, `pksp_erp`, restored `PKSP Document` count, and `frappe.ping`.
9. Drops only the disposable restore site.

Verified locally on 2026-06-07:

- Source site: `frontend`
- Source `PKSP Document` count: `166`
- Backup artifacts: SQL, public files tar, private files tar
- Restore target: disposable `pksp-restore-<timestamp>` site
- Result: rehearsal passed; no leftover `pksp-restore-*` site remained after cleanup.

## Restore Procedure

> ⚠️ Restores overwrite data. Perform on a non-production environment first.

### 1. Prepare the target environment

Ensure the target has:

- The same ERPNext and `pksp_erp` app versions as the backup source
- A running MariaDB and Redis stack
- Sufficient disk space

### 2. Restore database and files

```bash
# Copy backup files into the container
docker compose cp ./backups/<timestamp>/ backend:/home/frappe/frappe-bench/sites/<site-name>/private/backups/

# Restore
docker compose exec -T backend bench --site <site-name> restore \
  --db-root-username root \
  --db-root-password <db-root-password> \
  --with-public-files /home/frappe/frappe-bench/sites/<site-name>/private/backups/<public-files>.tar \
  --with-private-files /home/frappe/frappe-bench/sites/<site-name>/private/backups/<private-files>.tar \
  --force \
  /home/frappe/frappe-bench/sites/<site-name>/private/backups/<backup-file>.sql.gz
```

### 3. Verify the restore

1. ERPNext login page loads.
2. Administrator can log in.
3. `pksp_erp` app is listed in installed apps.
4. PKSP Document records are present and match expectations.
5. File attachments are downloadable.

## Restore Rehearsal

Before accepting a production environment as ready:

1. Perform a full backup of the production site.
2. Spin up a temporary restore environment (disposable VM or Docker stack).
3. Run the restore procedure above. For local proof, use `erpnext-app/scripts/backup-restore-rehearsal.sh`.
4. Run the [ERPNext health checks](ERPNEXT_PRODUCTION_DEPLOYMENT.md#health-checks).
5. Run the Next.js fixture smoke against the restored environment:

   ```bash
   # run from project root
   FRAPPE_BASE_URL= AUTH_SESSION_SECRET= bun run e2e -- tests/e2e/documents-fixture-smoke.spec.ts
   ```

6. Document any issues and fix them before the pilot.

## What Not to Delete

| Do Not Delete | Why |
|---------------|-----|
| `sites/<site-name>/site_config.json` | Contains encryption keys and site secrets |
| `sites/<site-name>/private/backups/` | Last-resort backup storage inside the container |
| Database volume while ERPNext is running | Causes data corruption |
| Redis `redis-queue-data` volume while jobs are in flight | May lose pending background jobs |

## References

- [Frappe Backup and Restore Reference](../../09-reference/erpnext-frappe/frappe-backup-restore.md)
- [ERPNext Production Deployment Runbook](ERPNEXT_PRODUCTION_DEPLOYMENT.md)
- [Local ERPNext Development Runbook](LOCAL_ERPNEXT_DEV.md)
