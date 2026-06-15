# ERPNext Production Deployment Runbook

- **Scope**: Staging and production deployment of the ERPNext / Frappe backend
- **Date**: 2026-06-06
- **Status**: Runbook exists; production environment is not yet provisioned

> **Important**: `erpnext-app/compose.local.yml` is explicitly **local-only and disposable**. Do not use it for staging or production. This runbook describes the production-ready paths.

## Supported Production Paths

The official Frappe Docker project offers three production-ready methods. PKSP can choose one based on infrastructure constraints:

| Method | Best For | Complexity | Custom App Support |
|--------|----------|------------|-------------------|
| `compose.yaml` + overrides | Self-managed servers, full control | Medium | ✅ Custom / layered build |
| Easy Install script | Guided server setup, minimal manual steps | Low | ✅ Custom / layered build |
| Custom / layered image | CI/CD pipelines, immutable deployments | Higher | ✅ Built-in at image build time |

See the saved reference docs for details:

- [Frappe Docker Choosing Deployment Method](../../09-reference/erpnext-frappe/frappe-docker-choosing-deployment-method.md)
- [Frappe Docker Setup Overview](../../09-reference/erpnext-frappe/frappe-docker-setup-overview.md)

## Pre-Deployment Checklist

- [ ] Target server meets ERPNext minimum requirements (4 GB RAM, 2 vCPU, 20 GB disk).
- [ ] MariaDB 10.6+ or managed database is provisioned.
- [ ] Redis 6.2+ or managed cache is provisioned.
- [ ] TLS certificate is available for the ERPNext domain.
- [ ] Reverse proxy (nginx, Envoy, or cloud load balancer) is configured.
- [ ] Backup storage (S3-compatible or platform-native) is provisioned.
- [ ] `pksp_erp` custom app is published as a standalone app source and built into the image or installable via bench.
- [ ] Staging env template reviewed (`deploy/staging/erpnext.env.example`) and secrets provisioned in the target secret manager.

## Path A: compose.yaml + Overrides

### 1. Clone the official Frappe Docker repo

```bash
git clone https://github.com/frappe/frappe_docker.git
cd frappe_docker
```

### 2. Build a custom image that includes `pksp_erp`

Start from the staging templates:

```bash
cp deploy/staging/erpnext-app-source.env.example /tmp/pksp-erpnext-app-source.env
# set PKSP_ERP_APP_GIT_URL to the standalone pksp_erp Git repository
```

The committed `deploy/staging/erpnext-apps.json.example` file is only a
non-secret shape example. Use the source handoff script below to generate the
build-ready `apps.resolved.json` after the standalone app source has a real Git
URL.

First produce the source handoff. The handoff validates the app, writes a clean
standalone source copy, and creates `apps.template.json`. After the standalone
source is published to Git, pass the real URL to generate `apps.resolved.json`:

```bash
./scripts/pksp-erpnext-app-git-source-rehearsal.sh
```

The rehearsal above creates a local bare Git repository under ignored evidence,
checks `git ls-remote`, and verifies that `apps.resolved.json` can be generated
with `PKSP_VALIDATE_REMOTE_APP_SOURCE=1`. It proves the source shape and ref
validation path only. The staging build still requires a real reachable
standalone Git URL.

```bash
PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
PKSP_ERP_APP_GIT_BRANCH=main \
PKSP_VALIDATE_REMOTE_APP_SOURCE=1 \
  ./scripts/pksp-erpnext-app-source-handoff.sh
```

Capture the app-source publish evidence with the real Git URL and optional
Frappe Docker checkout to chain into BuildKit preflight:

```bash
PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
PKSP_ERP_APP_GIT_BRANCH=main \
  ./scripts/pksp-erpnext-app-source-publish-evidence.sh
```

When the real URL validates, the evidence bundle includes
`operator-export.env` and `operator-next-commands.md`. Source the export file
from the repository root to reuse the generated `apps.resolved.json` path in the
BuildKit commands:

```bash
set -a
. .pksp-evidence/erpnext-app-source-publish/<timestamp>/operator-export.env
set +a
```

With Frappe Docker checkout for preflight:

```bash
PKSP_ERP_APP_GIT_URL=https://github.com/<org>/pksp_erp \
PKSP_ERP_APP_GIT_BRANCH=main \
PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
  ./scripts/pksp-erpnext-app-source-publish-evidence.sh
```

The resolved `apps.json` shape must be:

```json
[
  {
    "url": "https://github.com/frappe/erpnext",
    "branch": "version-16"
  },
  {
    "url": "https://github.com/<org>/pksp_erp",
    "branch": "main"
  }
]
```

Build the image with BuildKit secrets (requires Docker Engine v23+):

```bash
DOCKER_BUILDKIT=1 docker build \
  --build-arg=FRAPPE_PATH=https://github.com/frappe/frappe \
  --build-arg=FRAPPE_BRANCH=version-16 \
  --secret=id=apps_json,src=/path/to/apps.resolved.json \
  --tag=pksp/erpnext:<version> \
  --file=images/layered/Containerfile .
```

> **Security note:** Never pass `apps.json` via `--build-arg`. Build arguments are visible in `docker image history`. Use `--secret=id=apps_json,src=...` so private repository tokens and the apps manifest are not stored in image layer metadata.

> For PKSP, the custom app source lives in the monorepo at `erpnext-app/apps/pksp_erp/`, but Frappe Docker should receive a standalone app Git source where `pyproject.toml` is at repository root. Use `scripts/pksp-erpnext-app-source-handoff.sh` to create that handoff.

Validate the backend package before sealing the staging artifact:

```bash
PKSP_ERPNEXT_VALIDATE_APP=1 ./scripts/pksp-erpnext-backend-staging-check.sh
```

Optionally prove the real Frappe Docker image build when a Frappe Docker checkout and filled `apps.json` are available:

```bash
PKSP_BUILD_ERPNEXT_IMAGE=1 \
PKSP_FRAPPE_DOCKER_DIR=/path/to/frappe_docker \
PKSP_ERPNEXT_APPS_JSON=/path/to/apps.resolved.json \
PKSP_ERPNEXT_IMAGE_TAG=pksp/erpnext:staging \
  ./scripts/pksp-erpnext-backend-staging-check.sh
```

### 3. Start with production overrides

```bash
docker compose -f compose.yaml \
  -f overrides/compose.mariadb.yaml \
  -f overrides/compose.redis.yaml \
  -f overrides/compose.https.yaml \
  up -d
```

### 4. Create the site

```bash
docker compose exec backend bench new-site <site-name> \
  --mariadb-user-host-login-scope='%' \
  --admin-password=<admin-password> \
  --db-root-username=root \
  --db-root-password=<db-root-password> \
  --install-app erpnext \
  --install-app pksp_erp \
  --set-default
```

### 5. Verify

```bash
curl -s https://<erpnext-host>/api/method/ping
```

Expected: `{"message":"pong"}`

## Path B: Easy Install Script

```bash
wget https://raw.githubusercontent.com/frappe/bench/develop/easy-install.py
python3 easy-install.py --prod --email <admin-email> --sitename <site-name>
```

After installation, install the `pksp_erp` app:

```bash
docker compose exec backend bench install-app pksp_erp
```

## Path C: Custom / Layered Image (Recommended for CI/CD)

Use the `layered` Containerfile for faster builds when base images are already on Docker Hub:

```bash
DOCKER_BUILDKIT=1 docker build \
  --build-arg=FRAPPE_PATH=https://github.com/frappe/frappe \
  --build-arg=FRAPPE_BRANCH=version-16 \
  --secret=id=apps_json,src=apps.json \
  --tag=pksp/erpnext:prod-$(git rev-parse --short HEAD) \
  --file=images/layered/Containerfile .
```

Push to your registry and deploy with `compose.yaml` + overrides.

## Reverse Proxy / TLS Expectations

- Terminate TLS at the reverse proxy or ingress.
- Forward `X-Forwarded-For`, `X-Forwarded-Proto`, and `Host` headers.
- Route traffic to the ERPNext `frontend` service (nginx) on port `8080`.
- Do not expose the `backend` (port `8000`) or `websocket` (port `9000`) directly to the internet.

Example nginx upstream:

```nginx
server {
  listen 443 ssl http2;
  server_name <erpnext-host>;

  location / {
    proxy_pass http://erpnext-frontend:8080;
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
| `GET /api/method/ping` | Liveness | `{"message":"pong"}` |
| `GET /api/method/frappe.auth.get_logged_user` | Auth boundary | 200 with user or 401 |
| `GET /api/method/pksp_erp.api.documents.list_documents` | App readiness | Valid JSON with `source: "erpnext"` |

## Post-Deployment Verification

1. ERPNext login page loads at `https://<erpnext-host>/login`.
2. Administrator can log in.
3. `pksp_erp` app appears in **About > Installed Applications**.
4. PKSP Document DocType is accessible from the desk.
5. Backup job is scheduled and runs successfully.

## Rollback

> ⚠️ Destructive if data has changed since the last backup.

1. Stop the current containers: `docker compose down`
2. Restore the last known-good database and file backup (see [Backup/Restore Runbook](BACKUP_RESTORE_ERPNEXT.md)).
3. Start the previous image tag: `docker compose up -d`
4. Verify with health checks.

## References

- [Staging Bring-Up Runbook](STAGING_BRING_UP.md)
- [Frappe Docker Getting Started](../../09-reference/erpnext-frappe/frappe-docker-getting-started.md)
- [Frappe Docker Build Setup](../../09-reference/erpnext-frappe/frappe-docker-build-setup.md)
- [Backup/Restore Runbook](BACKUP_RESTORE_ERPNEXT.md)
- [Local ERPNext Development Runbook](LOCAL_ERPNEXT_DEV.md)
- [Secrets Matrix](../secrets-matrix.md)
- [Staging Package Scaffold](../../../../deploy/staging/README.md)
