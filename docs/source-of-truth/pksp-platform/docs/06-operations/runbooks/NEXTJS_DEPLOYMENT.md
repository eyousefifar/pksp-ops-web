# Next.js Deployment Runbook

- **Scope**: Staging and production deployment of the PKSP Persian RTL Next.js frontend
- **Date**: 2026-06-06
- **Status**: Runbook exists; production environment is not yet provisioned

## Overview

The PKSP Next.js app (`pksp-ops-web`) is a server-rendered Persian RTL web application that acts as:

- A **white-labeled operational shell** for PKSP users
- A **BFF (Backend-for-Frontend)** that proxies authenticated requests to ERPNext
- A **session bridge** that keeps Frappe credentials server-side only

## Prerequisites

- Node.js 20+ or Bun 1.1+
- The ERPNext backend is reachable from the Next.js server
- A reverse proxy or ingress handles TLS termination
- Environment variables are provisioned (see [Secrets Matrix](../secrets-matrix.md))
- Staging env template reviewed (`deploy/staging/nextjs.env.example`) and secrets provisioned in the target secret manager

## Install / Build / Start

### 1. Install dependencies

```bash
cd pksp-ops-web
bun install --frozen-lockfile
```

> Use `--frozen-lockfile` in CI and production to prevent accidental dependency drift.

### 2. Build the production bundle

```bash
bun run build
```

This produces:

- `.next/static/` — compiled static assets
- `.next/server/` — server-side bundles
- `.next/trace` — build metadata

### 3. Start the production server

```bash
bun run start
```

By default, Next.js listens on port `3000`. Override with the `PORT` environment variable if your platform requires it.

### Container Image Path

`pksp-ops-web/Dockerfile` builds the frontend as a multi-stage image. It uses Bun for dependency install/build and Node.js 20 Alpine for the final Next.js standalone runtime.

```bash
# Static packaging checks only
./scripts/pksp-nextjs-container-check.sh

# Build the image
PKSP_BUILD_NEXTJS_IMAGE=1 ./scripts/pksp-nextjs-container-check.sh

# Build and smoke /login locally
PKSP_BUILD_NEXTJS_IMAGE=1 PKSP_RUN_NEXTJS_CONTAINER_SMOKE=1 ./scripts/pksp-nextjs-container-check.sh
```

Use `deploy/staging/compose.nextjs.yml` only for local staging validation. It expects an uncommitted `deploy/staging/nextjs.env` copied from `deploy/staging/nextjs.env.example` and populated from the target secret manager.

### Image Publish Evidence

Registry publish is intentionally separate from the local build check. The
publish evidence script is safe by default: it validates the package contract,
captures local image metadata when available, and prints sanitized tag/push
commands without pushing.

```bash
# Dry-run publish readiness evidence
./scripts/pksp-nextjs-image-publish-evidence.sh

# Capture registry target readiness without pushing
PKSP_NEXTJS_IMAGE_TAG=pksp-ops-web:staging-check \
PKSP_NEXTJS_REGISTRY_IMAGE=registry.example.com/pksp/pksp-ops-web:staging \
  ./scripts/pksp-nextjs-image-publish-evidence.sh

# Push only after docker login is configured externally
PKSP_PUSH_NEXTJS_IMAGE=1 \
PKSP_NEXTJS_IMAGE_TAG=pksp-ops-web:staging-check \
PKSP_NEXTJS_REGISTRY_IMAGE=registry.example.com/pksp/pksp-ops-web:staging \
  ./scripts/pksp-nextjs-image-publish-evidence.sh
```

The pushed-image evidence must include the registry tag, digest from
`summary.json` or `output/docker-push.log`, and the deployment log that proves
the staging host pulled the same tag/digest.

## Server-Only Environment Variables

The following variables must be provided to the Node.js process at runtime. They are **never** bundled for the browser.

| Variable | Purpose |
|----------|---------|
| `FRAPPE_BASE_URL` | ERPNext backend base URL |
| `FRAPPE_API_VERSION` | Frappe REST API version |
| `FRAPPE_API_KEY` | Token auth key (server-to-server) |
| `FRAPPE_API_SECRET` | Token auth secret (server-to-server) |
| `AUTH_SESSION_SECRET` | Session cookie signing secret (>= 32 chars) |
| `AUTH_SESSION_COOKIE_NAME` | Session cookie name |

> **Do not** prefix these with `NEXT_PUBLIC_`. See [Next.js Environment Variables Reference](../../09-reference/nextjs/environment-variables.md).

## Reverse Proxy / TLS Expectations

- Terminate TLS at the reverse proxy or ingress.
- Forward the original `Host`, `X-Forwarded-Proto`, and `X-Forwarded-For` headers.
- Route all browser traffic to the Next.js app.
- Do not expose the ERPNext backend directly to browsers.

Example nginx upstream:

```nginx
server {
  listen 443 ssl http2;
  server_name <nextjs-host>;

  location / {
    proxy_pass http://pksp-ops-web:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

## Health Checks

| Endpoint | Purpose | Expected |
|----------|---------|----------|
| `GET /api/erpnext/health` | Next.js → ERPNext connectivity | `{"status":"ok","message":"pong"}` |
| `GET /login` | Auth boundary loads | 200, Persian RTL login form |

## Persian RTL / Browser Smoke Expectations

After deployment, verify:

1. The root layout renders with `<html dir="rtl" lang="fa">`.
2. Vazirmatn font loads without 404s.
3. No horizontal overflow on desktop (`1280px`) or mobile (`390px`).
4. No console errors on initial load of `/documents`.
5. Deferred MVP panels (OCR, digital stamp, co-editing, folder management, etc.) are absent unless ERPNext exposes live capabilities.

Run the fixture smoke test locally against the deployed build:

```bash
# Point Playwright at the deployed URL
BASE_URL=https://<nextjs-host> npx playwright test tests/e2e/documents-fixture-smoke.spec.ts
```

## Environment Map

| Environment | URL | ERPNext Backend |
|-------------|-----|-----------------|
| Local dev | `http://localhost:3000` | `http://localhost:8080` (local Docker sandbox) |
| Staging | `https://ops-staging.pkspco.com` | `https://erp-staging.pkspco.com` |
| Production | `https://ops.pkspco.com` | `https://erp.pkspco.com` |

## Rollback

1. Stop the current Next.js process or container.
2. Start the previous known-good build or image tag.
3. Verify health checks.
4. Next.js has no persistent business data; the ERPNext backend remains the source of truth.

## References

- [Staging Bring-Up Runbook](STAGING_BRING_UP.md)
- [Next.js Self-Hosting Reference](../../09-reference/nextjs/self-hosting.md)
- [Next.js Environment Variables Reference](../../09-reference/nextjs/environment-variables.md)
- [ERPNext Production Deployment Runbook](ERPNEXT_PRODUCTION_DEPLOYMENT.md)
- [Secrets Matrix](../secrets-matrix.md)
- [Staging Package Scaffold](../../../../deploy/staging/README.md)
