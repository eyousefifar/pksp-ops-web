# Pilot Acceptance Checklist

Use this checklist before giving Opsflow to a small internal pilot group.

## Scope

- Start with 3-8 internal users.
- Include at least one requester from each active department and one reviewer for each workflow path.
- Use named accounts only; do not use shared accounts.
- Use non-critical or duplicate business documents until backup and restore are verified after startup.

## Setup

- [ ] Confirm the needed Liara app and database are running.
- [ ] Confirm `/healthz/` returns HTTP 200 with database and media checks healthy.
- [ ] Confirm `DEBUG=False`, `SECURE_SSL_REDIRECT=True`, and production `ALLOWED_HOSTS` / `CSRF_TRUSTED_ORIGINS`.
- [ ] Confirm `USE_S3=False` and the Liara `media` disk is mounted and writable.
- [ ] Create or confirm real departments, cost centers, users, and Django groups.
- [ ] Assign each user the minimum required group.
- [ ] Disable demo users if they are not explicitly needed.
- [ ] Take a fresh database and media backup before pilot data entry.

## Functional Checks

Each workflow should be exercised by a real business user:

- [ ] Purchase request: draft, items, submit, approvals, reject with reason, return with reason.
- [ ] Correspondence: draft, submit, approve, send, archive, reject with reason, return with reason.
- [ ] Payment claim: draft, submit, technical review, finance review, approve, mark paid, reject with reason, return with reason.
- [ ] Attachments: upload and download an allowed PDF under 10 MB.
- [ ] Audit: confirm timeline actor, timestamp, status transition, and reason metadata.
- [ ] Reports: open dashboard, pending actions, aging report, CSV exports, and print views.
- [ ] Feedback: submit one item and confirm staff/admin triage access.

## Security Checks

Verify with separate test users:

- [ ] Unauthenticated users are redirected to login.
- [ ] Requesters cannot open another user's private draft.
- [ ] Department managers cannot see another department's records unless the role allows it.
- [ ] Reviewers cannot open records before their workflow stage.
- [ ] Reviewers cannot approve the wrong workflow stage.
- [ ] Rejecting or returning without a reason fails.

## Exit Criteria

Move beyond controlled pilot only when:

- [ ] Users complete all three workflows without developer assistance.
- [ ] No permission leaks are found.
- [ ] Backup/restore has been tested.
- [ ] Reports are accepted for weekly operations.
- [ ] Feedback has been triaged into fixes, roadmap items, or explicit deferrals.
