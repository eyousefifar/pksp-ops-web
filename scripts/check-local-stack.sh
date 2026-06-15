#!/usr/bin/env bash
set -euo pipefail

ERPNEXT_URL="${ERPNEXT_URL:-${FRAPPE_BASE_URL:-http://localhost:8080}}"
NEXTJS_URL="${NEXTJS_URL:-}"
REQUIRED_CONTAINERS="${REQUIRED_CONTAINERS:-erpnext-app-frontend-1 erpnext-app-backend-1 erpnext-app-db-1}"

fail() {
  printf 'FAIL: %s\n' "$*" >&2
  exit 1
}

pass() {
  printf 'OK: %s\n' "$*"
}

require_command() {
  command -v "$1" >/dev/null 2>&1 || fail "missing required command: $1"
}

assert_contains() {
  local haystack="$1"
  local needle="$2"
  local label="$3"

  [[ "$haystack" == *"$needle"* ]] || fail "$label returned unexpected response: $haystack"
}

require_command curl

if [[ "${SKIP_DOCKER:-0}" != "1" ]]; then
  require_command docker
  for container in $REQUIRED_CONTAINERS; do
    running="$(docker inspect -f '{{.State.Running}}' "$container" 2>/dev/null || true)"
    [[ "$running" == "true" ]] || fail "Docker container is not running: $container"
    pass "Docker container running: $container"
  done
fi

erpnext_ping="$(curl -fsS --max-time 10 "$ERPNEXT_URL/api/method/ping")"
assert_contains "$erpnext_ping" '"pong"' "ERPNext ping"
pass "ERPNext ping at $ERPNEXT_URL"

if [[ -n "$NEXTJS_URL" ]]; then
  next_health="$(curl -fsS --max-time 10 "$NEXTJS_URL/api/erpnext/health")"
  assert_contains "$next_health" '"status":"ok"' "Next.js ERPNext health"
  assert_contains "$next_health" '"pong"' "Next.js ERPNext health"
  pass "Next.js ERPNext health at $NEXTJS_URL"
else
  printf 'SKIP: NEXTJS_URL is not set; skipped Next.js BFF health check\n'
fi
