#!/usr/bin/env bash
set -euo pipefail

PKSP_ERP_REPO="${PKSP_ERP_REPO:-./erpnext-app}"
BACKEND_CONTAINER="${BACKEND_CONTAINER:-erpnext-app-backend-1}"
SITE_NAME="${SITE_NAME:-frontend}"

fail() {
  printf 'FAIL: %s\n' "$*" >&2
  exit 1
}

if [[ -x "$PKSP_ERP_REPO/scripts/install-pksp-app-local.sh" ]]; then
  exec "$PKSP_ERP_REPO/scripts/install-pksp-app-local.sh" "$@"
fi

command -v docker >/dev/null 2>&1 || fail "missing required command: docker"

running="$(docker inspect -f '{{.State.Running}}' "$BACKEND_CONTAINER" 2>/dev/null || true)"
[[ "$running" == "true" ]] || fail "Docker container is not running: $BACKEND_CONTAINER"

apps="$(docker exec "$BACKEND_CONTAINER" sh -lc "cd /home/frappe/frappe-bench && bench --site '$SITE_NAME' list-apps")"
if printf '%s\n' "$apps" | grep -q '^pksp_erp[[:space:]]'; then
  printf 'OK: pksp_erp is already installed on site %s in %s\n' "$SITE_NAME" "$BACKEND_CONTAINER"
  exit 0
fi

fail "pksp_erp is not installed and no backend helper was found. Set PKSP_ERP_REPO to an erpnext-app checkout that contains scripts/install-pksp-app-local.sh."
