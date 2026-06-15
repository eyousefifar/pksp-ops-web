# Production Checklist

Run these checks before and after each production deployment.

## Pre-Deployment

- [ ] `python manage.py check` passes locally
- [ ] `python manage.py test` passes (85+ tests)
- [ ] Local `.env` uses SQLite (not pointed at production DB)
- [ ] Environment variables reviewed for changes
- [ ] Database backup taken (see `runbooks/BACKUP_RESTORE.md`)
- [ ] Media backup taken if schema/storage changes
- [ ] Liara `workflow-dev` smoke-tested with new commit first
- [ ] `liara_nginx.conf` has appropriate `client_max_body_size` (default 20M)
- [ ] Liara PaaS disk named `media` is mounted and writable
- [ ] `USE_S3=False` while using mounted disk
- [ ] Credentials reviewed for any that need rotation

## Deployment Steps

1. Push commit to `main` on GitHub
2. Deploy via Liara CLI: `liara deploy --app workflow-prod`
3. Run migrations: `liara app shell -- python manage.py migrate`
4. Run checks: `liara app shell -- python manage.py check`

## Post-Deployment Verification

- [ ] `/healthz/` returns HTTP 200 with `database:ok`
- [ ] `/login/` renders and accepts authentication
- [ ] Dashboard loads for an authenticated user
- [ ] Purchase request: create, submit, approve, reject, return
- [ ] Letter: create, submit, approve, send, archive, reject, return
- [ ] Payment claim: create, submit, technical approve, finance approve, mark paid
- [ ] Attachment upload and download
- [ ] CSV export on list views
- [ ] Print views render
- [ ] Pending actions shows correct items
- [ ] Pilot feedback submission works
- [ ] Logout/login flow works

## Security Checks

- [ ] Unauthenticated users are redirected to `/login/`
- [ ] Unauthorized access returns 403
- [ ] Non-existent records return 404
- [ ] `DEBUG=False` confirmed in Liara env
- [ ] `SECURE_SSL_REDIRECT=True` confirmed
- [ ] `SESSION_COOKIE_SECURE=True` (automatic when `DEBUG=False`)
