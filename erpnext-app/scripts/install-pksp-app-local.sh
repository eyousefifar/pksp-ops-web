#!/usr/bin/env bash
set -euo pipefail

# PKSP Local App Install
# Scope: copy pksp_erp into the running backend container and install it idempotently.
# Safe by default: no destructive Docker commands, does not delete data.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${SCRIPT_DIR}/.."
COMPOSE_FILE="${PROJECT_DIR}/compose.local.yml"
ENV_FILE="${PROJECT_DIR}/.env.example"
APP_NAME="pksp_erp"
SITE_NAME="${FRAPPE_SITE_NAME:-frontend}"
PYTHON_SERVICES=(backend queue-long queue-short scheduler)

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

# 2. Stop Python services before copying. If a service is crash-looping because
# sites/apps.txt already references pksp_erp, docker exec is unavailable until
# the source exists inside that container.
printf "\nStopping Python Frappe services for app copy...\n"
docker compose -f "${COMPOSE_FILE}" stop "${PYTHON_SERVICES[@]}"
ok "Python services stopped"

# 3. Copy the app into every Python service.
# sites/apps.txt is shared, so each Python process that boots Frappe must be
# able to import pksp_erp after installation.
for service in "${PYTHON_SERVICES[@]}"; do
  printf "\nPreparing app in %s container...\n" "${service}"
  docker compose -f "${COMPOSE_FILE}" cp "${PROJECT_DIR}/apps/${APP_NAME}" "${service}:/home/frappe/frappe-bench/apps/"
  ok "App copied into ${service}"
done

printf "\nStarting Python Frappe services...\n"
docker compose -f "${COMPOSE_FILE}" start "${PYTHON_SERVICES[@]}"
sleep 5
ok "Python services started"

# 4. Install app as editable package in every Python service without deps.
for service in "${PYTHON_SERVICES[@]}"; do
  printf "\nEditable-installing app in %s container...\n" "${service}"
  docker compose -f "${COMPOSE_FILE}" exec "${service}" bash -c "
    cd /home/frappe/frappe-bench/apps/${APP_NAME}
    /home/frappe/frappe-bench/env/bin/pip install --no-deps -e . >/dev/null 2>&1
    echo 'Editable install done'
  "
  ok "Editable install completed in ${service}"
done

# 5. Register app in apps.txt so bench can discover it
printf "\nRegistering app in apps.txt...\n"
docker compose -f "${COMPOSE_FILE}" exec backend bash -c "
  APP_NAME=${APP_NAME}
  APPS_TXT=/home/frappe/frappe-bench/sites/apps.txt
  if ! grep -qx \"\${APP_NAME}\" \"\${APPS_TXT}\"; then
    echo \"\${APP_NAME}\" >> \"\${APPS_TXT}\"
    echo 'Added to apps.txt'
  else
    echo 'Already in apps.txt'
  fi
"
ok "App registered"

# 6. Install app idempotently
printf "\nInstalling app on site %s...\n" "${SITE_NAME}"
installed=$(docker compose -f "${COMPOSE_FILE}" exec backend bash -c "bench --site ${SITE_NAME} list-apps 2>/dev/null | grep '^${APP_NAME}' || true")
if [ -n "${installed}" ]; then
  warn "App ${APP_NAME} is already installed on ${SITE_NAME}. Running migrate instead."
  docker compose -f "${COMPOSE_FILE}" exec backend bash -c "bench --site ${SITE_NAME} migrate"
else
  docker compose -f "${COMPOSE_FILE}" exec backend bash -c "bench --site ${SITE_NAME} install-app ${APP_NAME}"
  ok "App installed on ${SITE_NAME}"
fi

# Ensure all DocTypes and schema are up to date after install/migrate.
docker compose -f "${COMPOSE_FILE}" exec backend bash -c "bench --site ${SITE_NAME} migrate"
ok "Migrated ${SITE_NAME}"

# 7. Clear cache
printf "\nClearing cache...\n"
docker compose -f "${COMPOSE_FILE}" exec backend bash -c "bench --site ${SITE_NAME} clear-cache"
ok "Cache cleared"

# 8. Normalize apps.txt to installed apps. A stale app entry in this shared
# file makes every Frappe process import that app on boot, even if it is not
# installed on the site.
printf "\nNormalizing sites/apps.txt...\n"
docker compose -f "${COMPOSE_FILE}" exec backend bash -c "
  bench --site ${SITE_NAME} list-apps | awk '{print \$1}' > /tmp/pksp-installed-apps.txt
  cp /tmp/pksp-installed-apps.txt /home/frappe/frappe-bench/sites/apps.txt
  cat /home/frappe/frappe-bench/sites/apps.txt
"
ok "sites/apps.txt normalized"

# 9. Restart Python services and nginx frontend so every process sees the
# freshly copied editable app. This preserves volumes and data.
printf "\nRestarting Frappe services...\n"
docker compose -f "${COMPOSE_FILE}" restart backend queue-long queue-short scheduler frontend
ok "Frappe services restarted"

printf "\nWaiting for ERPNext ping...\n"
for _ in {1..30}; do
  ping_response=$(curl -s --max-time 5 "http://localhost:${ERPNEXT_PUBLISHED_PORT:-8080}/api/method/ping" 2>/dev/null || true)
  if echo "${ping_response}" | grep -q '"message":"pong"'; then
    ok "ERPNext ping responded with pong"
    break
  fi
  sleep 2
done

printf "\n${GREEN}[DONE]${NC} PKSP app install finished.\n"
exit ${exit_code}
