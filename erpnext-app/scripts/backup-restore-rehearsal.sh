#!/usr/bin/env bash
set -euo pipefail

# PKSP Local ERPNext Backup Restore Rehearsal
# Scope: create a full local site backup (database + files) and prove it is
# restorable by restoring to a temporary rehearsal site, then dropping that site.
# Safe: the original source site is never restored over, dropped, or volume-reset.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${SCRIPT_DIR}/.."
COMPOSE_FILE="${PROJECT_DIR}/compose.local.yml"
SOURCE_SITE="${FRAPPE_SITE_NAME:-frontend}"
ADMIN_PASSWORD="${FRAPPE_ADMIN_PASSWORD:-admin}"
DB_ROOT_USERNAME="${MARIADB_ROOT_USERNAME:-root}"
DB_ROOT_PASSWORD="${MARIADB_ROOT_PASSWORD:-admin}"
TIMESTAMP=$(date +%Y%m%d%H%M%S)
REHEARSAL_SITE="${RESTORE_REHEARSAL_SITE:-pksp-restore-${TIMESTAMP}}"
BACKUP_DIR="sites/${SOURCE_SITE}/private/backups"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

ok() { printf "${GREEN}[OK]${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}[WARN]${NC} %s\n" "$1"; }
fail() { printf "${RED}[FAIL]${NC} %s\n" "$1"; }

cleanup_done=false

compose_exec() {
  docker compose -f "${COMPOSE_FILE}" exec -T backend "$@"
}

container_sh() {
  compose_exec bash -lc "$1"
}

valid_site_name() {
  [[ "$1" =~ ^[A-Za-z0-9._-]+$ ]]
}

file_size_in_container() {
  local path="$1"
  container_sh "stat -c%s $(printf '%q' "${path}") 2>/dev/null || echo 0" | tr -d '\r' | tail -n1
}

get_pksp_document_count() {
  local site="$1"
  compose_exec bench --site "${site}" execute frappe.db.count --args '["PKSP Document"]' 2>/dev/null \
    | tr -d '\r' \
    | awk '/^[0-9]+$/ { value=$1 } END { print value + 0 }'
}

ensure_pksp_document_exists() {
  local count
  count="$(get_pksp_document_count "${SOURCE_SITE}")"

  if [ "${count}" -gt 0 ]; then
    ok "Source site has ${count} PKSP Document records"
    return
  fi

  warn "Source site has no PKSP Document records; running local seed before backup"
  compose_exec bench --site "${SOURCE_SITE}" execute pksp_erp.setup.seed_local.seed

  count="$(get_pksp_document_count "${SOURCE_SITE}")"
  if [ "${count}" -lt 1 ]; then
    fail "Could not create or find a PKSP Document record on ${SOURCE_SITE}"
    exit 1
  fi

  ok "Source site has ${count} PKSP Document records after seed"
}

cleanup() {
  if [ "${cleanup_done}" = true ]; then
    return
  fi
  printf "\nCleaning up rehearsal site %s...\n" "${REHEARSAL_SITE}"
  compose_exec bench drop-site "${REHEARSAL_SITE}" \
    --db-root-username "${DB_ROOT_USERNAME}" \
    --db-root-password "${DB_ROOT_PASSWORD}" \
    --force \
    --no-backup >/dev/null 2>&1 || true
  cleanup_done=true
}

trap cleanup EXIT

# 1. Verify stack is running
printf "Checking Docker stack...\n"
if ! valid_site_name "${SOURCE_SITE}"; then
  fail "FRAPPE_SITE_NAME contains unsupported characters: ${SOURCE_SITE}"
  exit 1
fi

if ! valid_site_name "${REHEARSAL_SITE}"; then
  fail "RESTORE_REHEARSAL_SITE contains unsupported characters: ${REHEARSAL_SITE}"
  exit 1
fi

if [ "${REHEARSAL_SITE}" = "${SOURCE_SITE}" ]; then
  fail "Rehearsal site must not equal source site (${SOURCE_SITE})"
  exit 1
fi

if ! docker compose -f "${COMPOSE_FILE}" ps --format json 2>/dev/null | grep -q '"Service":"backend"'; then
  if ! docker compose -f "${COMPOSE_FILE}" ps backend 2>/dev/null | grep -q 'Up'; then
    fail "Backend container is not running. Start the stack first."
    exit 1
  fi
fi
ok "Backend container is running"

# 2. Verify source data before backup
printf "\nChecking source site %s...\n" "${SOURCE_SITE}"
source_apps="$(compose_exec bench --site "${SOURCE_SITE}" list-apps 2>/dev/null | tr -d '\r')"
if ! echo "${source_apps}" | grep -q '^pksp_erp[[:space:]]'; then
  fail "Source site does not list pksp_erp"
  exit 1
fi
ok "Source site lists pksp_erp"

ensure_pksp_document_exists
source_document_count="$(get_pksp_document_count "${SOURCE_SITE}")"

# 3. Create backup
printf "\nCreating backup for site %s (with files)...\n" "${SOURCE_SITE}"
compose_exec bench --site "${SOURCE_SITE}" backup --with-files
ok "Backup command completed"

# 4. Locate backup files
printf "\nLocating latest backup files...\n"
backup_dir_quoted="$(printf '%q' "${BACKUP_DIR}")"
sql_file="$(container_sh "ls -1t ${backup_dir_quoted}/*.sql.gz 2>/dev/null | head -n1" | tr -d '\r')"

if [ -z "${sql_file}" ]; then
  fail "Could not find a .sql.gz backup file in ${BACKUP_DIR}"
  exit 1
fi
ok "SQL backup: ${sql_file}"

sql_size="$(file_size_in_container "${sql_file}")"
if [ "${sql_size:-0}" -lt 1024 ]; then
  fail "SQL backup is suspiciously small (${sql_size} bytes)"
  exit 1
fi
ok "SQL backup size: ${sql_size} bytes"

sql_base="$(basename "${sql_file}")"
prefix="${sql_base%_database.sql.gz}"
if [ "${prefix}" = "${sql_base}" ]; then
  prefix="${sql_base%-database.sql.gz}"
fi
if [ "${prefix}" = "${sql_base}" ]; then
  fail "Could not derive backup file prefix from ${sql_base}"
  exit 1
fi

prefix_quoted="$(printf '%q' "${prefix}")"
public_files="$(container_sh "ls -1t ${backup_dir_quoted}/${prefix_quoted}*files.tar* 2>/dev/null | grep -v -- '-private-files\\.tar' | head -n1" | tr -d '\r')"
private_files="$(container_sh "ls -1t ${backup_dir_quoted}/${prefix_quoted}*private*files.tar* 2>/dev/null | head -n1" | tr -d '\r')"

if [ -n "${public_files}" ]; then
  public_size="$(file_size_in_container "${public_files}")"
  if [ "${public_size:-0}" -lt 1 ]; then
    fail "Public files backup is empty (${public_files})"
    exit 1
  fi
  ok "Public files backup: ${public_files}"
else
  warn "No public files backup found"
fi

if [ -n "${private_files}" ]; then
  private_size="$(file_size_in_container "${private_files}")"
  if [ "${private_size:-0}" -lt 1 ]; then
    fail "Private files backup is empty (${private_files})"
    exit 1
  fi
  ok "Private files backup: ${private_files}"
else
  warn "No private files backup found"
fi

# 5. Create rehearsal site
printf "\nCreating rehearsal site %s...\n" "${REHEARSAL_SITE}"
compose_exec bench new-site "${REHEARSAL_SITE}" \
  --mariadb-user-host-login-scope=% \
  --admin-password "${ADMIN_PASSWORD}" \
  --db-root-username "${DB_ROOT_USERNAME}" \
  --db-root-password "${DB_ROOT_PASSWORD}"
ok "Rehearsal site created"

# 6. Restore backup to rehearsal site
printf "\nRestoring backup to rehearsal site %s...\n" "${REHEARSAL_SITE}"
restore_args=(
  --site "${REHEARSAL_SITE}"
  restore
  --db-root-username "${DB_ROOT_USERNAME}"
  --db-root-password "${DB_ROOT_PASSWORD}"
  --admin-password "${ADMIN_PASSWORD}"
  --force
)
if [ -n "${public_files}" ]; then
  restore_args+=(--with-public-files "${public_files}")
fi
if [ -n "${private_files}" ]; then
  restore_args+=(--with-private-files "${private_files}")
fi
restore_args+=("${sql_file}")

compose_exec bench "${restore_args[@]}"
ok "Restore completed on rehearsal site"

# 7. Verify restored site
printf "\nVerifying restored site...\n"
apps="$(compose_exec bench --site "${REHEARSAL_SITE}" list-apps 2>/dev/null | tr -d '\r')"

if echo "${apps}" | grep -q 'erpnext'; then
  ok "Restored site lists erpnext app"
else
  fail "Restored site does not list erpnext app"
  exit 1
fi

if echo "${apps}" | grep -q '^pksp_erp[[:space:]]'; then
  ok "Restored site lists pksp_erp app"
else
  fail "Restored site does not list pksp_erp app"
  exit 1
fi

restored_document_count="$(get_pksp_document_count "${REHEARSAL_SITE}")"
if [ "${restored_document_count}" -eq "${source_document_count}" ] && [ "${restored_document_count}" -gt 0 ]; then
  ok "Restored PKSP Document count matches source (${restored_document_count})"
else
  fail "Restored PKSP Document count mismatch: source=${source_document_count}, restored=${restored_document_count}"
  exit 1
fi

ping_result="$(compose_exec bench --site "${REHEARSAL_SITE}" execute frappe.ping 2>/dev/null | tr -d '\r' || true)"

if echo "${ping_result}" | grep -q 'pong'; then
  ok "Restored site ping returned pong"
else
  warn "Could not verify ping on restored site (non-fatal)"
fi

# 8. Explicit cleanup before successful exit (trap also handles it)
cleanup

printf "\n${GREEN}[DONE]${NC} Backup restore rehearsal passed.\n"
