# Secrets and Environment Matrix

- **Scope**: All environments (local development, staging, production)
- **Date**: 2026-06-06

This matrix lists every secret and environment variable used by the PKSP internal ERP platform. Use it as a checklist when provisioning a new environment or rotating credentials.

## Legend

| Symbol | Meaning |
|--------|---------|
| 🔒 | Secret — must be stored in a secret manager, never committed |
| 🌐 | Can be checked into source control (non-sensitive) |
| ✅ | Required |
| ⚪ | Optional |

---

## ERPNext / Frappe (Backend)

| Variable | Type | Local | Staging | Production | Source | Notes |
|----------|------|-------|---------|------------|--------|-------|
| `FRAPPE_SITE_NAME` | 🌐 | ✅ | ✅ | ✅ | `compose.yaml` / platform env | Site name inside the bench, e.g. `frontend` |
| `FRAPPE_ADMIN_PASSWORD` | 🔒 | ✅ | ✅ | ✅ | Secret manager / `.env` | Administrator login password |
| `MARIADB_ROOT_PASSWORD` | 🔒 | ✅ | ✅ | ✅ | Secret manager / `.env` | MariaDB root password |
| `DB_HOST` | 🌐 | ✅ | ✅ | ✅ | Compose / platform env | Usually `db` in Docker, or a managed DB hostname |
| `DB_PORT` | 🌐 | ✅ | ✅ | ✅ | Compose / platform env | Usually `3306` |
| `REDIS_CACHE` | 🌐 | ✅ | ✅ | ✅ | Compose / platform env | e.g. `redis-cache:6379` |
| `REDIS_QUEUE` | 🌐 | ✅ | ✅ | ✅ | Compose / platform env | e.g. `redis-queue:6379` |
| `SOCKETIO_PORT` | 🌐 | ✅ | ✅ | ✅ | Compose / platform env | Usually `9000` |

### Frappe Token Auth (for Next.js BFF)

| Variable | Type | Local | Staging | Production | Source | Notes |
|----------|------|-------|---------|------------|--------|-------|
| `FRAPPE_API_KEY` | 🔒 | ⚪ | ✅ | ✅ | Secret manager | Token auth key for server-to-server calls |
| `FRAPPE_API_SECRET` | 🔒 | ⚪ | ✅ | ✅ | Secret manager | Token auth secret |

> Token auth is optional for local sandbox development. It is **required** for staging and production so the Next.js BFF can call ERPNext whitelisted methods securely.

---

## MariaDB / Redis / Storage

| Variable | Type | Local | Staging | Production | Source | Notes |
|----------|------|-------|---------|------------|--------|-------|
| `MYSQL_ROOT_PASSWORD` | 🔒 | ✅ | ✅ | ✅ | Secret manager | Same value as `MARIADB_ROOT_PASSWORD`; Frappe images expect both |
| MariaDB connection string | 🔒 | N/A | ✅ | ✅ | Secret manager | If using managed DB (e.g. Liara, AWS RDS) |
| Redis connection string | 🔒 | N/A | ✅ | ✅ | Secret manager | If using managed Redis |
| Object storage credentials | 🔒 | N/A | ⚪ | ✅ | Secret manager | S3-compatible or platform-native file storage |

> In local development, MariaDB and Redis run inside Docker Compose with named volumes. In production, use managed services or the official Frappe Docker `compose.mariadb.yaml` + `compose.redis.yaml` overrides.

---

## Next.js BFF (Frontend)

| Variable | Type | Local | Staging | Production | Source | Notes |
|----------|------|-------|---------|------------|--------|-------|
| `FRAPPE_BASE_URL` | 🌐 | ✅ | ✅ | ✅ | Platform env | ERPNext backend URL, e.g. `http://localhost:8080` or `https://erp.example.com` |
| `FRAPPE_API_VERSION` | 🌐 | ✅ | ✅ | ✅ | Platform env | Usually `v1` |
| `FRAPPE_API_KEY` | 🔒 | ⚪ | ✅ | ✅ | Secret manager | Same as Frappe token auth above |
| `FRAPPE_API_SECRET` | 🔒 | ⚪ | ✅ | ✅ | Secret manager | Same as Frappe token auth above |
| `AUTH_SESSION_SECRET` | 🔒 | ✅ | ✅ | ✅ | Secret manager | Min 32 characters; seals the Next.js auth cookie |
| `AUTH_SESSION_COOKIE_NAME` | 🌐 | ✅ | ✅ | ✅ | Platform env | e.g. `pksp_session` |

### Next.js Build / Runtime

| Variable | Type | Local | Staging | Production | Source | Notes |
|----------|------|-------|---------|------------|--------|-------|
| `NODE_ENV` | 🌐 | `development` | `production` | `production` | Platform env | Set by the deployment platform or start command |
| `PORT` | 🌐 | ⚪ | ⚪ | ⚪ | Platform env | Next.js default is `3000`; override if the platform requires it |

> **Never** prefix ERPNext credentials or auth secrets with `NEXT_PUBLIC_`. They must remain server-only.

---

## Auth / Session

| Variable | Type | Local | Staging | Production | Source | Notes |
|----------|------|-------|---------|------------|--------|-------|
| `AUTH_SESSION_SECRET` | 🔒 | ✅ | ✅ | ✅ | Secret manager | Unique per environment; rotate on security events |
| `AUTH_SESSION_COOKIE_NAME` | 🌐 | ✅ | ✅ | ✅ | Platform env | Same name across environments is acceptable |
| `FRAPPE_ADMIN_PASSWORD` | 🔒 | ✅ | ✅ | ✅ | Secret manager | ERPNext Administrator password; used for initial setup and emergencies |

### Session Security Checklist

- [ ] `AUTH_SESSION_SECRET` is >= 32 characters and random.
- [ ] `AUTH_SESSION_SECRET` is different in every environment.
- [ ] Session cookie is `HttpOnly` and `Secure` in production.
- [ ] Session cookie uses `SameSite=Lax` or `Strict`.
- [ ] ERPNext `Administrator` password is not reused across environments.

---

## E2E / Smoke Test Credentials

| Variable | Type | CI (fixture) | CI (live) | Local | Source | Notes |
|----------|------|--------------|-----------|-------|--------|-------|
| `PKSP_E2E_USER` | 🔒 | N/A | ✅ | ✅ | Secret manager / CI secrets | ERPNext username for live smoke tests |
| `PKSP_E2E_PASSWORD` | 🔒 | N/A | ✅ | ✅ | Secret manager / CI secrets | ERPNext password for live smoke tests |
| `PKSP_E2E_DOCUMENT_NAME` | 🌐 | N/A | ✅ | ✅ | CI env / local `.env` | Existing document name for mutation tests |
| `PKSP_E2E_UPLOAD_FILE_NAME` | 🌐 | N/A | ✅ | ✅ | CI env / local `.env` | File path for upload smoke tests |
| `PKSP_E2E_UPLOAD_COMMENT` | 🌐 | N/A | ✅ | ✅ | CI env / local `.env` | Comment text for upload tests |
| `PKSP_E2E_UPLOAD_REFRESH_TIMEOUT_MS` | 🌐 | N/A | ✅ | ✅ | CI env / local `.env` | Upload polling timeout |
| `PKSP_RUN_LIVE_SMOKE` | 🌐 | `0` | `1` | `0`/`1` | CI secret / variable / local `.env` | **Explicit opt-in** for live ERPNext smoke tests. Must be `1` for any live smoke to run. |
| `PKSP_E2E_ERPNEXT_*` | 🌐 | `0` | `1` | `0`/`1` | Workflow env / local `.env` | Per-spec live smoke flags. The release gate sets the non-upload matrix to `1` automatically when `PKSP_RUN_LIVE_SMOKE=1`. |
| `PKSP_LIVE_DOCUMENTS_UPLOAD` | 🌐 | `0` | `1` | `0`/`1` | CI env / local `.env` | Additional gate for live document upload tests. Requires `PKSP_RUN_LIVE_SMOKE=1`. |

> Live ERPNext E2E tests are **gated** in CI. They run only when `PKSP_RUN_LIVE_SMOKE=1` **and** all required live secrets are present. Fixture-mode smoke tests run on every PR without live ERPNext. The prepared-document upload smoke also requires `PKSP_LIVE_DOCUMENTS_UPLOAD=1` and `PKSP_E2E_DOCUMENT_NAME`.

---

## Secret Rotation Guide

1. **Generate new values** in your secret manager.
2. **Update the running service** (restart containers or redeploy).
3. **Verify** with health checks (`/api/method/ping`, `/api/erpnext/health`).
4. **Revoke old values** after confirming the new ones work.
5. **Document the rotation** in environment change logs.

## Staging Environment Templates

Non-secret placeholder templates for staging are maintained in the staging package scaffold:

- `deploy/staging/erpnext.env.example` — ERPNext / Frappe staging variables
- `deploy/staging/nextjs.env.example` — Next.js / BFF staging variables
- `deploy/staging/live-smoke.env.example` — Live smoke opt-in and E2E configuration

Use these as checklists when provisioning a new staging environment. Replace every `__SET_IN_SECRET_MANAGER__` placeholder with real values in the secret manager; never commit real credentials.

## References

- [Next.js Environment Variables Reference](../../09-reference/nextjs/environment-variables.md)
- [Frappe Docker Setup Overview](../../09-reference/erpnext-frappe/frappe-docker-setup-overview.md)
- [Local ERPNext Development Runbook](runbooks/LOCAL_ERPNEXT_DEV.md)
- [CI Smoke Checks Runbook](runbooks/CI_SMOKE_CHECKS.md)
- [Pre-Staging Release Gate Runbook](runbooks/PRE_STAGING_RELEASE_GATE.md)
