# Frappe Backup And Restore Notes

- **Source**: <https://docs.frappe.io/framework/user/en/bench/guides/backup-and-restore>
- **Snapshot date**: 2026-06-06

## PKSP-Relevant Points

- Frappe sites need both database backups and file backups. Document Control is file-heavy, so a DB-only backup is not enough.
- Backup/restore operations should run against a named site from a controlled maintenance shell or job runner.
- Restores must be rehearsed against a non-production environment before production rollout.
- Backup artifacts are sensitive because they may include business documents, metadata, users, sessions, and comments.

## PKSP Deployment Interpretation

- The MVP runbook must define daily database and file backups for the ERPNext site.
- Restore rehearsal is an acceptance gate before pilot use.
- Backup storage must be encrypted, access-controlled, and separate from the running application host.
- The Next.js app has no business file storage of record; ERPNext site files and database are the restore authority.
