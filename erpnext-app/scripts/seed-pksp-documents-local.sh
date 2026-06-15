#!/usr/bin/env bash
set -euo pipefail

# PKSP Local Seed
# Scope: idempotently create e2e user and seed a PKSP Document in the local sandbox.
# Safe by default: does not delete or reset existing data.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${SCRIPT_DIR}/.."
COMPOSE_FILE="${PROJECT_DIR}/compose.local.yml"
SITE_NAME="${FRAPPE_SITE_NAME:-frontend}"

E2E_USER="${PKSP_E2E_USER:-pksp.e2e@example.com}"
E2E_PASSWORD="${PKSP_E2E_PASSWORD:-pksp-e2e-local-password}"
E2E_FIRST_NAME="${PKSP_E2E_FIRST_NAME:-PKSP}"
E2E_LAST_NAME="${PKSP_E2E_LAST_NAME:-E2E}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ok() { printf "${GREEN}[OK]${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}[WARN]${NC} %s\n" "$1"; }
fail() { printf "${RED}[FAIL]${NC} %s\n" "$1"; }

exit_code=0

# 1. Verify stack is running
printf "Checking Docker stack...\n"
if ! docker compose -f "${COMPOSE_FILE}" ps --format json 2>/dev/null | grep -q '"Service":"backend"'; then
  # Fallback for older docker compose
  if ! docker compose -f "${COMPOSE_FILE}" ps backend 2>/dev/null | grep -q 'Up'; then
    fail "Backend container is not running. Start the stack first."
    exit 1
  fi
fi
ok "Backend container is running"

# 2. Run seed via bench execute
printf "\nRunning seed on site %s...\n" "${SITE_NAME}"
kwargs=$(printf '{"user":"%s","password":"%s","first_name":"%s","last_name":"%s"}' \
  "${E2E_USER}" "${E2E_PASSWORD}" "${E2E_FIRST_NAME}" "${E2E_LAST_NAME}")

output=$(docker compose -f "${COMPOSE_FILE}" exec backend bash -c \
  "bench --site ${SITE_NAME} execute pksp_erp.setup.seed_local.seed --kwargs '${kwargs}'" 2>&1) || true

printf "%s\n" "${output}"

if echo "${output}" | grep -qi '"status": *"ok"'; then
  ok "Seed completed successfully"
else
  fail "Seed did not report success (see output above)."
  exit_code=1
fi

printf "\n${GREEN}[DONE]${NC} PKSP seed finished.\n"
exit ${exit_code}
