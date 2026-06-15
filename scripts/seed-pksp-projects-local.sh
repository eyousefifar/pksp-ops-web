#!/usr/bin/env bash
set -euo pipefail

PKSP_ERP_REPO="${PKSP_ERP_REPO:-./erpnext-app}"
BACKEND_CONTAINER="${BACKEND_CONTAINER:-erpnext-app-backend-1}"
SITE_NAME="${SITE_NAME:-frontend}"
PKSP_E2E_USER="${PKSP_E2E_USER:-pksp.e2e@example.com}"
PROJECT_ROLE="${PROJECT_ROLE:-Projects User}"

fail() {
  printf 'FAIL: %s\n' "$*" >&2
  exit 1
}

if [[ -x "$PKSP_ERP_REPO/scripts/seed-pksp-projects-local.sh" ]]; then
  exec "$PKSP_ERP_REPO/scripts/seed-pksp-projects-local.sh" "$@"
fi

command -v docker >/dev/null 2>&1 || fail "missing required command: docker"

running="$(docker inspect -f '{{.State.Running}}' "$BACKEND_CONTAINER" 2>/dev/null || true)"
[[ "$running" == "true" ]] || fail "Docker container is not running: $BACKEND_CONTAINER"

role_args="[\"$PKSP_E2E_USER\", \"$PROJECT_ROLE\"]"

# QA-003: local live-smoke project routes need the ERPNext Projects User role.
docker exec "$BACKEND_CONTAINER" sh -lc "cd /home/frappe/frappe-bench && bench --site '$SITE_NAME' execute frappe.utils.user.add_role --args '$role_args'"
printf 'OK: ensured role %s for %s on site %s in %s\n' "$PROJECT_ROLE" "$PKSP_E2E_USER" "$SITE_NAME" "$BACKEND_CONTAINER"
