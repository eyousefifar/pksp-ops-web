# Backup And Restore Runbook

This runbook covers the Liara workflow deployments. Substitute the app and database names for the environment you are operating:

- development/staging app: `workflow-dev`
- production app: `workflow-prod`
- development/staging database: `workflow-dev-db`
- production database: `workflow-prod-db`
- media storage: Liara PaaS disk named `media`, mounted at `/usr/src/app/media`
- Django file mode: `USE_S3=False`

Examples below often use `workflow-dev`; use `workflow-prod` and `workflow-prod-db` only when intentionally operating on production.

## Principles

1. Treat PostgreSQL as the system of record for workflow data.
2. Treat the mounted `media` disk as the system of record for uploaded files.
3. Back up database and media close together in time so attachment rows and files stay consistent.
4. Never test restore for the first time on the live app.
5. Do not put database passwords directly into committed files.

## Create Backup Artifacts On Liara

Liara's Django runtime does not currently include `pg_dump`, so database backup should use Liara's managed database backup feature.

Create a managed database backup:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara db backup create --name workflow-dev-db
```

For production, use `--name workflow-prod-db`.

List available database backups:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara db backup list --name workflow-dev-db
```

Download the selected database backup after you identify its backup id/name from the list:

```bash
BACKUP_DIR="$(ls -td backups/manual-* | head -1)"

env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara db backup download --name workflow-dev-db --backup "BACKUP_ID_OR_NAME" --output "$BACKUP_DIR/opsflow-db.dump"
```

If the CLI prints a `download link:` instead of saving the file, copy the full signed URL into a quoted variable and download it with `curl`:

```bash
DB_BACKUP_URL='PASTE_FULL_DOWNLOAD_LINK_HERE'
curl -L "$DB_BACKUP_URL" -o "$BACKUP_DIR/opsflow-db.dump.tar.gz"
```

The quotes are required because signed URLs contain `&`, which the shell otherwise interprets as command separators.

Then create the media archive from the mounted app disk.

Liara CLI `shell --command` does not reliably preserve complex inline shell quoting. Use the repository management command with `--skip-db`:

```bash
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara shell --app workflow-dev --command "python manage.py create_backup_artifacts --skip-db"
```

Expected output includes:

```text
created /tmp/opsflow-media.tar.gz
```

Then download the media artifact by base64 streaming:

```bash
BACKUP_DIR="$(ls -td backups/manual-* | head -1)"

env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy \
liara shell --app workflow-dev --command "base64 -w0 /tmp/opsflow-media.tar.gz" \
> "$BACKUP_DIR/opsflow-media.tar.gz.b64"

base64 -d "$BACKUP_DIR/opsflow-media.tar.gz.b64" > "$BACKUP_DIR/opsflow-media.tar.gz"
```

Verify:

```bash
ls -lh "$BACKUP_DIR"
tar -tzf "$BACKUP_DIR/opsflow-media.tar.gz" | head
tar -tzf "$BACKUP_DIR/opsflow-db.dump.tar.gz" | head
```

The `backups/` directory is intentionally ignored by Git.

## Database Backup

From a trusted machine that can reach the database, use `pg_dump`.

If public database access is disabled and you are not using `create_backup_artifacts`, run the command from an interactive Liara shell:

```bash
pg_dump \
  --host="$POSTGRESQL_DB_HOST" \
  --port="$POSTGRESQL_DB_PORT" \
  --username="$POSTGRESQL_DB_USER" \
  --format=custom \
  --file="/tmp/opsflow-$(date +%Y%m%d-%H%M%S).dump" \
  "$POSTGRESQL_DB_NAME"
```

When prompted, enter the current PostgreSQL password.

Copy the dump out of the shell using the method Liara provides for console file transfer, or create a temporary secure download path only if you can protect and immediately remove it.

Recommended filename format:

```text
opsflow-db-YYYYMMDD-HHMMSS.dump
```

## Media Backup

If you are not using `create_backup_artifacts`, run this from an interactive Liara shell:

```bash
cd /usr/src/app
tar -czf "/tmp/opsflow-media-$(date +%Y%m%d-%H%M%S).tar.gz" media
```

Recommended filename format:

```text
opsflow-media-YYYYMMDD-HHMMSS.tar.gz
```

Store database and media backups together in a secure location.

## Restore Order

Restore to a non-production environment first.

1. Deploy the same Git commit as the backup source.
2. Configure environment variables.
3. Attach an empty media disk at `media/`.
4. Restore PostgreSQL.
5. Restore media files.
6. Run `python manage.py migrate`.
7. Run `python manage.py check`.
8. Verify `/healthz/`.
9. Log in and open records with attachments.

## Database Restore

For a custom-format dump:

```bash
pg_restore \
  --host="$POSTGRESQL_DB_HOST" \
  --port="$POSTGRESQL_DB_PORT" \
  --username="$POSTGRESQL_DB_USER" \
  --dbname="$POSTGRESQL_DB_NAME" \
  --clean \
  --if-exists \
  "/path/to/opsflow-db-YYYYMMDD-HHMMSS.dump"
```

Only use `--clean` on a database you intend to overwrite.

## Media Restore

From Liara shell:

```bash
cd /usr/src/app
tar -xzf "/path/to/opsflow-media-YYYYMMDD-HHMMSS.tar.gz"
```

The archive must restore files under `media/` and preserve paths such as:

```text
media/attachments/...
```

## Backup Frequency

Pilot recommendation:

- database: daily before business hours, plus manual backup before each major deploy
- media disk: daily, close to the database backup time
- retention: at least 7 daily backups during pilot

Before broader production use, align this with Liara DB backup features and company retention policy.

## Media Retention

Uploaded attachments are business records and should not be automatically deleted during the pilot.

Current policy:

- keep production attachments indefinitely during pilot
- monitor the `media` disk
- do not delete files from `/usr/src/app/media/attachments/` unless a documented business decision exists
- see [../policies/MEDIA_RETENTION.md](../policies/MEDIA_RETENTION.md)

## Restore Drill

Run a restore drill before uploading important production documents:

1. Take database and media backups.
2. Restore them to a separate test Liara app/database.
3. Confirm login works.
4. Confirm sample workflow records open.
5. Confirm uploaded PDFs download correctly.
6. Record the restore duration and any manual steps.

## Restore Drill Results

Latest local restore drill:

- date: `2026-04-29`
- database artifact: `backups/manual-20260428-171341/opsflow-db.dump.tar.gz`
- media artifact: `backups/manual-20260428-171341/opsflow-media.tar.gz`
- restore database: local PostgreSQL database `opsflow_restore_test`
- restore user: local PostgreSQL role `opsflow_restore_user`
- restored database counts: `10` users, `2` letters, `1` attachment
- restored media file verified: `/tmp/opsflow-restore-media/media/attachments/correspondence/2026/04/100007098806.pdf`
- Django check against restored PostgreSQL database: passed
- ORM attachment path verification: passed

Commands used for local restore:

```bash
RESTORE_DB_PASS='choose-a-local-restore-password'

sudo -u postgres psql -c "DO \$\$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'opsflow_restore_user') THEN CREATE ROLE opsflow_restore_user LOGIN PASSWORD '${RESTORE_DB_PASS}'; END IF; END \$\$;"
sudo -u postgres dropdb --if-exists opsflow_restore_test
sudo -u postgres createdb -O opsflow_restore_user opsflow_restore_test

PGPASSWORD="$RESTORE_DB_PASS" pg_restore \
  --host=127.0.0.1 \
  --port=5432 \
  --username=opsflow_restore_user \
  --dbname=opsflow_restore_test \
  --clean \
  --if-exists \
  --no-owner \
  --no-privileges \
  /tmp/opsflow-restore-drill/postgres.dump

rm -rf /tmp/opsflow-restore-media
mkdir -p /tmp/opsflow-restore-media
tar -xzf backups/manual-20260428-171341/opsflow-media.tar.gz -C /tmp/opsflow-restore-media
```

Latest Liara restore drill:

- date: `2026-04-29`
- restore app: `workflow-restore-test`
- restore database: `workflow-restore-db`
- restore media disk: Liara PaaS disk named `media`, mounted at `/usr/src/app/media`
- source database artifact: `/tmp/opsflow-restore-drill/postgres.dump`
- source media artifact: `backups/manual-20260428-171341/opsflow-media.tar.gz`
- PostgreSQL restore to temporary Liara database: passed
- restore app configured to use private DB host `workflow-restore-db:5432`: passed
- media archive extracted into restore app mounted disk: passed
- restored media file verified in restore app shell: `media/attachments/correspondence/2026/04/100007098806.pdf`
- Django check in restore app shell: passed
- external `/healthz/` verification: passed with HTTP `200`
- external direct `/media/...pdf` verification: passed with HTTP `404`
- browser login and restored record verification: passed
- authenticated attachment download verification: passed
- cleanup: temporary restore app `workflow-restore-test` deleted
- cleanup: temporary restore database `workflow-restore-db` deleted
- post-cleanup Liara app list at the time showed the staging app `workflow-dev`
- post-cleanup Liara database list at the time showed the staging database `workflow-dev-db`

That cleanup note is historical; `workflow-prod` and `workflow-prod-db` were created later and must not be deleted as part of restore-drill cleanup.

Temporary restore payload handling:

- copy media backup into `restore_payload/` only long enough to deploy it into the temporary restore app image
- extract it into the mounted `media/` disk from Liara shell
- remove `restore_payload/` locally and redeploy the restore app without the backup archive
- never commit `restore_payload/`

Cleanup note:

- deleting `workflow-restore-test` removed the temporary restore app environment from Liara
- deleting `workflow-restore-db` removed the temporary restored PostgreSQL database
- if future drills create a separate named disk outside app deletion behavior, remove it from Liara console after app deletion

## Later Object Storage Migration

If moving from PaaS disk to S3-compatible Object Storage:

1. Enable `USE_S3=True` only after bucket credentials are ready.
2. Copy every file under `media/attachments/` to the bucket while preserving the `attachments/...` key path.
3. Verify existing attachment database paths still resolve.
4. Keep the PaaS disk backup until the migration is verified.
