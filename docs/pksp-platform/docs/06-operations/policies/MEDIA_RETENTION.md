# Media Retention And Cleanup Policy

This policy covers uploaded ERPNext files and document versions during controlled pilot and early production use.

Current storage mode:

- local development uses the ERPNext/Frappe Docker stack in `erpnext-app/`
- files are stored through Frappe/ERPNext file handling and Docker volumes locally
- production storage is not finalized; use the approved Frappe/ERPNext deployment runbook before pilot data is stored

## Policy For Pilot Stage

During the pilot, do not automatically delete uploaded business attachments.

Reason:

- uploaded files and document versions are part of the audit trail for Document Control and later workflow modules
- retention requirements are not yet confirmed by management, finance, legal, or compliance
- accidental deletion is higher risk than short-term storage growth during the pilot

## Default Retention Rules

Until a formal company policy exists:

- keep attachments for active records indefinitely
- keep attachments for approved/rejected/paid/archived records indefinitely during pilot
- keep ERPNext `File` records and physical/object storage consistent
- keep manual backup artifacts outside Git
- do not use ad-hoc shell cleanup commands on `/usr/src/app/media`

## What Can Be Removed Manually

Safe cleanup candidates:

- temporary local backup folders under ignored `backups/` after they are no longer needed locally
- temporary restore payload folders under ignored `restore_payload/`
- temporary restore apps/databases/disks created only for drills, after verification

Do not remove:

- files referenced by ERPNext/Frappe `File` records unless there is a documented business reason
- document versions or final/archive records needed for audit
- production storage volumes or buckets

## Disk Monitoring

During pilot, check the approved production storage target periodically. For local Docker development, inspect the ERPNext stack volumes from `erpnext-app/`.

```bash
docker compose --env-file .env.example -f compose.local.yml ps
docker system df
```

Suggested pilot threshold:

- below `60%`: normal
- `60%` to `80%`: review attachment growth and user behavior
- above `80%`: expand the disk or migrate to Object Storage before adding more users

## Future Cleanup Workflow

When the company defines retention rules, implement cleanup as a deliberate admin operation, not as a silent background deletion.

Recommended future approach:

1. Add a report listing old files by module, status, department, uploader, size, and age.
2. Add an admin-only export for candidate files.
3. Require approval before deletion.
4. Soft-delete or archive metadata before physical deletion.
5. Run a backup before physical deletion.
6. Log every deletion through ERPNext/Frappe audit history or a source-controlled `pksp_erp` audit record.

## Object Storage Migration Impact

If moving to object storage later:

- preserve Frappe file references and object keys
- copy files before switching production storage
- verify existing ERPNext `File` records resolve after migration
- keep the previous storage target unchanged until migration verification and backup are complete

The ERPNext production backup/restore runbook is still required before broad pilot rollout.

## Practical Decision

For now:

- no automatic attachment deletion
- monitor disk usage
- finish and test the ERPNext backup/restore procedure before storing important pilot documents
- revisit formal retention before broad production rollout
