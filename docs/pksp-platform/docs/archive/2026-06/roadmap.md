# Roadmap

See [status.md](status.md) for current environment health. This file tracks what to build next.

## Near Term

1. Reactivate only the needed Liara resources for the work session and verify `/healthz/`.
2. Complete a production browser smoke test: login, admin, purchase request, letter, payment claim, upload/download, logout/login.
3. Confirm production backup and restore process before real business data entry.
4. Create or confirm real departments, cost centers, groups, and non-admin users.
5. Add external uptime monitoring for the production health endpoint.
6. Record each operational change in [status.md](status.md) immediately after verification.

## Pilot Entry

Use [pilot-checklist.md](pilot-checklist.md) before giving the system to staff. Start with 3-8 internal users, named accounts only, minimum required Django groups, and non-critical or duplicate business documents until backup and restore are verified after startup.

## Product Hardening

- Refine role permissions from real pilot feedback.
- Improve reporting based on management needs.
- Add notification strategy only when pending-action pages are not enough.
- Keep workflow logic explicit in app services; avoid introducing a generic BPM engine prematurely.

## Technical Hardening

- Add browser-level smoke tests for core workflows.
- Revisit attachment validation if uploads become sensitive or externally supplied at scale.
- Re-evaluate Liara Object Storage before broad production use, multi-instance deployment, or higher document volume.
- Add documented restore drills after schema-changing releases.

## Website And Domain

- Keep the public website and internal workflow platform separate.
- Do not migrate `pkspco.com` or `www.pkspco.com` until the current website source, build process, DNS records, mail records, and staging deployment are verified.
- See `../04-migration/website-migration.md` in the pksp-website project.
