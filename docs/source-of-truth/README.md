# PKSP ERP MVP Source Of Truth

This folder contains copied implementation references from:

`/Users/erfanyousefifar/Codes/pksp`

They are local copies so this standalone Next.js app can be implemented cleanly even when the original PKSP planning repository is not open.

## Active Direction

- ERPNext/Frappe is the backend and system of record.
- Next.js is the white-labeled Persian RTL frontend and BFF layer.
- Document Control is the first MVP vertical slice.
- Archived Django/Opsflow docs are intentionally excluded and must not guide new implementation.

## Included Reference Areas

- System architecture and design base.
- Persian Next.js frontend architecture.
- Frappe/ERPNext backend standards.
- TDD and browser E2E guidance.
- Staging, deployment, CI smoke, secrets, and backup/restore runbooks.
- Document Control MVP scope, pilot script, acceptance checklist, and current status.
- Selected ERPNext/Frappe, Next.js, and ERP dashboard UI references.

## Maintenance Rule

Treat these files as copied references. Do not edit them casually inside the frontend app; update the source docs in `/Users/erfanyousefifar/Codes/pksp` first, then intentionally sync this folder.
