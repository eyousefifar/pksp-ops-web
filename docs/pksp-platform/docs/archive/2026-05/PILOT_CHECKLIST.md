# Pilot Checklist

Use this checklist before giving the system to a small internal pilot group.

## Scope

Pilot target:

- 3 to 8 internal users
- one requester from each active department
- one manager/reviewer for each workflow path
- only non-critical or duplicate business documents until backup procedure is verified

## Pre-Pilot Setup

1. Confirm Liara deployment is healthy at `/healthz/`.
2. Confirm PostgreSQL password has been rotated after setup.
3. Confirm `DEBUG=False` on Liara.
4. Confirm `USE_S3=False` and Liara disk `media` is mounted to `media/`.
5. Confirm a test attachment survives redeploy.
6. Create real departments and cost centers.
7. Create named users instead of shared accounts.
8. Assign each user to the minimum required Django group.
9. Disable or remove demo users if they are not needed.
10. Export a fresh database backup before starting the pilot.

## Functional Acceptance

Each workflow should be tested by a real business user:

1. Purchase request: create draft, add items, submit, approve through all stages, reject with reason, return with reason.
2. Correspondence: create letter, submit, approve, send, archive, reject with reason, return with reason.
3. Payment claim: create claim, submit, technical review, finance review, approve, mark paid, reject with reason, return with reason.
4. Attachment: upload and download a PDF under 10MB.
5. Audit: confirm timeline shows actor, timestamp, status transition, and rejection/return reason.
6. Reports: open dashboard, aging report, and CSV exports.
7. Print views: open and print/preview one record from each workflow module.
8. Feedback: submit one pilot feedback item and confirm staff can see it.
9. Admin: find records by number, title, requester, contractor, department, and status.

## Security Acceptance

Verify these cases with separate test users:

1. Unauthenticated users are redirected to login.
2. A requester cannot open another requester's private draft.
3. A department manager cannot see another department's records unless their role allows it.
4. Finance reviewers cannot open purchase requests before finance review.
5. Procurement reviewers cannot open purchase requests before procurement review.
6. Technical reviewers cannot open payment claims before technical review.
7. Reviewers cannot approve the wrong workflow stage.
8. Rejection and return without a reason fails.

## Operational Acceptance

1. Liara deploy works from the current GitHub `main` branch.
2. `python manage.py migrate` can be run safely after deploy.
3. `/healthz/` returns HTTP `200` with database and media storage checks healthy.
4. PostgreSQL backup command is documented and tested.
5. Media disk backup procedure is documented and tested.
6. Restore procedure is tested on a non-production environment before real production use.
7. A responsible owner is assigned for user/group administration.
8. A responsible owner is assigned for weekly pilot feedback triage.

## Pilot Exit Criteria

The pilot can move toward broader production use when:

1. No permission leaks are found in normal use.
2. Users can complete all three workflows without developer assistance.
3. Backup and restore procedure has been tested.
4. Management confirms dashboard/reporting fields are sufficient for weekly operations.
5. Known operational gaps are either fixed or explicitly accepted.
6. Pilot feedback has been reviewed and converted into accepted roadmap tasks or explicit deferrals.
