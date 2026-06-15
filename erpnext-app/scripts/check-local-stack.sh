#!/usr/bin/env bash
set -euo pipefail

# PKSP Local ERPNext Stack Connectivity Check
# Scope: validate Docker Compose, service health, and base API reachability.
# Safe by default: no destructive Docker commands.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="${SCRIPT_DIR}/../compose.local.yml"
ENV_FILE="${SCRIPT_DIR}/../.env.example"
ERPNEXT_URL="${ERPNEXT_URL:-http://localhost:8080}"
NEXTJS_URL="${NEXTJS_URL:-}"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ok() { printf "${GREEN}[OK]${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}[WARN]${NC} %s\n" "$1"; }
fail() { printf "${RED}[FAIL]${NC} %s\n" "$1"; }

exit_code=0

# 1. Docker Compose syntax
printf "Checking Docker Compose syntax...\n"
if docker compose --env-file "${ENV_FILE}" -f "${COMPOSE_FILE}" config --quiet; then
  ok "Docker Compose config is valid"
else
  fail "Docker Compose config validation failed"
  exit_code=1
fi

# 2. Required services running
printf "\nChecking required services...\n"
required_services=(backend frontend db redis-cache redis-queue queue-long queue-short scheduler websocket)
missing_services=()

for svc in "${required_services[@]}"; do
  status=$(docker compose -f "${COMPOSE_FILE}" ps --format json 2>/dev/null | grep -o '"Name":"'"${svc}"'"[^}]*"State":"\(running\|healthy\)"' || true)
  if [ -z "${status}" ]; then
    # Fallback for older docker compose ps output
    running=$(docker compose -f "${COMPOSE_FILE}" ps "${svc}" 2>/dev/null | grep -c 'running\|Up' || true)
    if [ "${running}" -eq 0 ]; then
      missing_services+=("${svc}")
    fi
  fi
done

if [ ${#missing_services[@]} -eq 0 ]; then
  ok "All required services are running"
else
  fail "Missing or not-running services: ${missing_services[*]}"
  exit_code=1
fi

# 3. ERPNext ping
printf "\nChecking ERPNext ping at %s...\n" "${ERPNEXT_URL}"
ping_response=$(curl -s --max-time 10 "${ERPNEXT_URL}/api/method/ping" 2>/dev/null || true)
if [ -n "${ping_response}" ] && echo "${ping_response}" | grep -q '"message":"pong"'; then
  ok "ERPNext /api/method/ping responded with pong"
else
  fail "ERPNext /api/method/ping did not respond with expected pong"
  if [ -n "${ping_response}" ]; then
    printf "  Response: %s\n" "${ping_response}"
  fi
  exit_code=1
fi

# 4. Optional Next.js BFF health
if [ -n "${NEXTJS_URL}" ]; then
  printf "\nChecking Next.js BFF health at %s...\n" "${NEXTJS_URL}"
  health_response=$(curl -s --max-time 10 "${NEXTJS_URL}/api/erpnext/health" 2>/dev/null || true)
  if [ -n "${health_response}" ] && echo "${health_response}" | grep -q '"status":"ok"' && echo "${health_response}" | grep -q '"message":"pong"'; then
    ok "Next.js /api/erpnext/health responded with ok+pong"
  else
    warn "Next.js /api/erpnext/health did not respond with expected ok+pong"
    if [ -n "${health_response}" ]; then
      printf "  Response: %s\n" "${health_response}"
    fi
    # Optional check does not fail the script
  fi
else
  printf "\nSkipping Next.js BFF health check (set NEXTJS_URL to enable).\n"
fi

printf "\n"
if [ ${exit_code} -eq 0 ]; then
  ok "Local stack connectivity check passed"
else
  fail "Local stack connectivity check failed"
fi

exit ${exit_code}
