#!/usr/bin/env bash
set -euo pipefail

# PKSP Document Control MVP - Live Smoke Test
# Scope: exercise the core Document Control whitelisted endpoints against
# the local ERPNext sandbox. Creates transient data and cleans up after.
# Safe by default: no destructive Docker commands.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${SCRIPT_DIR}/.."
COMPOSE_FILE="${PROJECT_DIR}/compose.local.yml"

ERPNEXT_URL="${ERPNEXT_URL:-http://localhost:8080}"
SITE_NAME="${FRAPPE_SITE_NAME:-frontend}"
E2E_USER="${PKSP_E2E_USER:-pksp.e2e@example.com}"
E2E_PASSWORD="${PKSP_E2E_PASSWORD:-pksp-e2e-local-password}"

COOKIE_JAR="$(mktemp /tmp/pksp_smoke_cookies.XXXXXX)"
trap 'rm -f "${COOKIE_JAR}"' EXIT

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ok()    { printf "${GREEN}[PASS]${NC} %s\n" "$1"; }
info()  { printf "${BLUE}[INFO]${NC} %s\n" "$1"; }
fail()  { printf "${RED}[FAIL]${NC} %s\n" "$1"; }

exit_code=0

curl_json() {
  local method="${1:-GET}"
  local url="$2"
  local data="${3:-}"
  shift 3 || true
  local extra_args=()
  if [ $# -gt 0 ]; then
    extra_args=("$@")
  fi
  if [ -n "${data}" ]; then
    if [ ${#extra_args[@]} -gt 0 ]; then
      curl -s --max-time 15 -b "${COOKIE_JAR}" -c "${COOKIE_JAR}" -X "${method}" \
        "${url}" -H "Content-Type: application/json" -d "${data}" \
        "${extra_args[@]}"
    else
      curl -s --max-time 15 -b "${COOKIE_JAR}" -c "${COOKIE_JAR}" -X "${method}" \
        "${url}" -H "Content-Type: application/json" -d "${data}"
    fi
  else
    if [ ${#extra_args[@]} -gt 0 ]; then
      curl -s --max-time 15 -b "${COOKIE_JAR}" -c "${COOKIE_JAR}" -X "${method}" \
        "${url}" "${extra_args[@]}"
    else
      curl -s --max-time 15 -b "${COOKIE_JAR}" -c "${COOKIE_JAR}" -X "${method}" \
        "${url}"
    fi
  fi
}

assert_contains() {
  local needle="$1"
  local haystack="$2"
  local label="$3"
  if echo "${haystack}" | grep -q "${needle}"; then
    ok "${label}"
  else
    fail "${label}"
    printf "  Expected: %s\n" "${needle}"
    printf "  Got: %s\n" "${haystack:0:400}"
    exit_code=1
  fi
}

# ------------------------------------------------------------------
# 0. Stack sanity
# ------------------------------------------------------------------
printf "\n=== 0. Stack Sanity ===\n"
if ! docker compose -f "${COMPOSE_FILE}" ps backend 2>/dev/null | grep -q 'Up'; then
  fail "Backend container is not running. Start the stack first."
  exit 1
fi
ok "Backend container is running"

# ------------------------------------------------------------------
# 1. Login
# ------------------------------------------------------------------
printf "\n=== 1. Auth Login ===\n"
login_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/login" \
  "{\"usr\":\"${E2E_USER}\",\"pwd\":\"${E2E_PASSWORD}\"}")
assert_contains '"message":"Logged In"' "${login_resp}" "E2E user login"

# ------------------------------------------------------------------
# 2. current_profile
# ------------------------------------------------------------------
printf "\n=== 2. Auth current_profile ===\n"
profile_resp=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.auth.current_profile")
assert_contains '"email":"pksp.e2e@example.com"' "${profile_resp}" "Profile returns correct email"
assert_contains '"PKSP Document User"' "${profile_resp}" "Profile includes PKSP Document User role"
assert_contains '"DOC"' "${profile_resp}" "Profile includes DOC module"

# ------------------------------------------------------------------
# 3. list_documents
# ------------------------------------------------------------------
printf "\n=== 3. Documents list_documents ===\n"
list_resp=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.list_documents")
assert_contains '"source":"erpnext"' "${list_resp}" "list_documents returns source=erpnext"
assert_contains '"documents":' "${list_resp}" "list_documents includes documents array"
assert_contains '"canBatchUpload":true' "${list_resp}" "list_documents reports canBatchUpload=true"

# ------------------------------------------------------------------
# 4. create_document
# ------------------------------------------------------------------
printf "\n=== 4. Documents create_document ===\n"
SMOKE_TS=$(date +%Y%m%d%H%M%S)
create_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.create_document" \
  "{\"metadata\":{\"title\":\"Smoke Test Document ${SMOKE_TS}\",\"category\":\"contract\",\"owner\":\"${E2E_USER}\",\"department\":\"IT\",\"folder\":\"/\",\"classification\":\"internal\",\"tags\":\"smoke,test\",\"description\":\"Created by live smoke test.\"}}")
assert_contains '"name":"DOC-' "${create_resp}" "create_document returns a DOC name"

# Extract the created document name
DOC_NAME=$(echo "${create_resp}" | python3 -c "import sys,json; print(json.load(sys.stdin)['message']['name'])" 2>/dev/null || echo "")
if [ -z "${DOC_NAME}" ]; then
  fail "Could not extract DOC_NAME from create_document response"
  exit 1
fi
info "Created document: ${DOC_NAME}"
ok "create_document succeeded"

# ------------------------------------------------------------------
# 5. get_document_detail
# ------------------------------------------------------------------
printf "\n=== 5. Documents get_document_detail ===\n"
detail_resp=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.get_document_detail?name=${DOC_NAME}")
assert_contains "\"name\":\"${DOC_NAME}\"" "${detail_resp}" "get_document_detail returns requested doc"
assert_contains '"canEditMetadata":true' "${detail_resp}" "get_document_detail reports canEditMetadata=true"
assert_contains '"canChangeArchiveState":true' "${detail_resp}" "get_document_detail reports canChangeArchiveState=true"

# ------------------------------------------------------------------
# 6. update_metadata
# ------------------------------------------------------------------
printf "\n=== 6. Documents update_metadata ===\n"
update_meta_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.update_metadata" \
  "{\"name\":\"${DOC_NAME}\",\"metadata\":{\"title\":\"Smoke Test Document ${SMOKE_TS} Updated\",\"category\":\"contract\",\"owner\":\"${E2E_USER}\",\"department\":\"HR\",\"folder\":\"/\",\"classification\":\"internal\",\"tags\":\"smoke,test,updated\"}}")
assert_contains '"status":"ok"' "${update_meta_resp}" "update_metadata returns status ok"

# Verify the update
detail_resp2=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.get_document_detail?name=${DOC_NAME}")
assert_contains '"department":"HR"' "${detail_resp2}" "Metadata update persisted (department=HR)"
assert_contains '"updated"' "${detail_resp2}" "Metadata update persisted (tags include updated)"

# ------------------------------------------------------------------
# 7. add_comment
# ------------------------------------------------------------------
printf "\n=== 7. Documents add_comment ===\n"
comment_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.add_comment" \
  "{\"name\":\"${DOC_NAME}\",\"body\":\"This is a smoke test comment.\"}")
assert_contains '"status":"ok"' "${comment_resp}" "add_comment returns status ok"

# Verify comment appears in detail
detail_resp3=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.get_document_detail?name=${DOC_NAME}")
assert_contains '"body":"This is a smoke test comment."' "${detail_resp3}" "Comment persisted in document detail"

# ------------------------------------------------------------------
# 8. share_document
# ------------------------------------------------------------------
printf "\n=== 8. Documents share_document ===\n"
share_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.share_document" \
  "{\"name\":\"${DOC_NAME}\",\"recipient\":\"Administrator\",\"expires_at\":\"2030-12-31\",\"message\":\"Smoke test share.\"}")
assert_contains '"status":"ok"' "${share_resp}" "share_document returns status ok"

# Verify share appears in detail
detail_resp4=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.get_document_detail?name=${DOC_NAME}")
assert_contains '"recipient":"Administrator"' "${detail_resp4}" "Share persisted in document detail"

# ------------------------------------------------------------------
# 9. update_archive_state
# ------------------------------------------------------------------
printf "\n=== 9. Documents update_archive_state ===\n"
archive_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.update_archive_state" \
  "{\"name\":\"${DOC_NAME}\",\"archive_state\":\"semi_active\",\"retention_at\":\"2031-06-01\",\"reason\":\"Smoke test archive state transition.\"}")
assert_contains '"status":"ok"' "${archive_resp}" "update_archive_state returns status ok"
assert_contains '"archive_state":"semi_active"' "${archive_resp}" "update_archive_state returns new archive_state"

# ------------------------------------------------------------------
# 10. update_final_status
# ------------------------------------------------------------------
printf "\n=== 10. Documents update_final_status ===\n"
status_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.update_final_status" \
  "{\"name\":\"${DOC_NAME}\",\"final_status\":\"in_review\",\"reason\":\"Smoke test status transition.\"}")
assert_contains '"status":"ok"' "${status_resp}" "update_final_status returns status ok"
assert_contains '"final_status":"in_review"' "${status_resp}" "update_final_status returns new final_status"

# ------------------------------------------------------------------
# 11. bulk_update_tags
# ------------------------------------------------------------------
printf "\n=== 11. Documents bulk_update_tags ===\n"
bulk_tags_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.bulk_update_tags" \
  "{\"names\":[\"${DOC_NAME}\"],\"mode\":\"add\",\"tags\":[\"bulk-smoke\"],\"reason\":\"Smoke test bulk tag update.\"}")
assert_contains '"status":"ok"' "${bulk_tags_resp}" "bulk_update_tags returns status ok"
assert_contains '"mode":"add"' "${bulk_tags_resp}" "bulk_update_tags returns correct mode"

# ------------------------------------------------------------------
# 12. bulk_update_archive_state
# ------------------------------------------------------------------
printf "\n=== 12. Documents bulk_update_archive_state ===\n"
bulk_archive_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.bulk_update_archive_state" \
  "{\"names\":[\"${DOC_NAME}\"],\"archive_state\":\"inactive\",\"retention_at\":\"2031-06-02\",\"reason\":\"Smoke test bulk archive update.\"}")
assert_contains '"status":"ok"' "${bulk_archive_resp}" "bulk_update_archive_state returns status ok"
assert_contains '"archive_state":"inactive"' "${bulk_archive_resp}" "bulk_update_archive_state returns new archive_state"

# ------------------------------------------------------------------
# 13. request_retention_disposal
# ------------------------------------------------------------------
printf "\n=== 13. Documents request_retention_disposal ===\n"
disposal_resp=$(curl_json POST "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.request_retention_disposal" \
  "{\"name\":\"${DOC_NAME}\",\"archive_state\":\"inactive\",\"reason\":\"Smoke test retention disposal request.\"}")
assert_contains '"status":"ok"' "${disposal_resp}" "request_retention_disposal returns status ok"

# ------------------------------------------------------------------
# 14. Filtered list_documents
# ------------------------------------------------------------------
printf "\n=== 14. Documents list_documents with filters ===\n"
filtered_resp=$(curl_json GET "${ERPNEXT_URL}/api/method/pksp_erp.api.documents.list_documents?archive_state=inactive&folder=/")
assert_contains '"source":"erpnext"' "${filtered_resp}" "Filtered list_documents returns source=erpnext"
assert_contains "\"name\":\"${DOC_NAME}\"" "${filtered_resp}" "Filtered list_documents includes smoke test doc"

# ------------------------------------------------------------------
# Cleanup: delete the smoke test document via bench (backend exec)
# ------------------------------------------------------------------
printf "\n=== Cleanup ===\n"
info "Removing smoke test document ${DOC_NAME}..."
docker compose -f "${COMPOSE_FILE}" exec backend bash -c \
  "bench --site ${SITE_NAME} execute frappe.client.delete --kwargs '{\"doctype\":\"PKSP Document\",\"name\":\"${DOC_NAME}\"}'" >/dev/null 2>&1 || true
ok "Cleanup attempted for ${DOC_NAME}"

# ------------------------------------------------------------------
# Summary
# ------------------------------------------------------------------
printf "\n========================================\n"
if [ ${exit_code} -eq 0 ]; then
  printf "${GREEN}Document Control MVP smoke test PASSED${NC}\n"
else
  printf "${RED}Document Control MVP smoke test FAILED${NC}\n"
fi
printf "========================================\n"

exit ${exit_code}
