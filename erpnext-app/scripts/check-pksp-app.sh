#!/usr/bin/env bash
set -euo pipefail

# PKSP App Scaffold Check
# Scope: validate JSON syntax, compile Python, and run backend unit tests.
# Safe by default: no destructive Docker commands.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${SCRIPT_DIR}/../apps/pksp_erp"
MODULE_DIR="${APP_DIR}/pksp_erp"
MODULE_PACKAGE_DIR="${MODULE_DIR}/pksp_erp"

setup_colors() {
  if [ "${PKSP_NO_COLOR:-0}" = "1" ] || [ "${CI:-}" = "true" ] || [ "${GITHUB_ACTIONS:-}" = "true" ] || [ ! -t 1 ]; then
    RED=''; GREEN=''; YELLOW=''; NC=''
  else
    RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
  fi
}

setup_colors

ok() { printf "${GREEN}[OK]${NC} %s\n" "$1"; }
warn() { printf "${YELLOW}[WARN]${NC} %s\n" "$1"; }
fail() { printf "${RED}[FAIL]${NC} %s\n" "$1"; }

exit_code=0

# 1. DocType JSON validation
printf "Validating DocType JSON files...\n"
json_files=(
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document/pksp_document.json"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document_version/pksp_document_version.json"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document_share/pksp_document_share.json"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document_comment/pksp_document_comment.json"
)

for f in "${json_files[@]}"; do
  if [ -f "$f" ]; then
    if python3 -m json.tool "$f" >/dev/null 2>&1; then
      ok "Valid JSON: $(basename "$f")"
    else
      fail "Invalid JSON: $f"
      exit_code=1
    fi
  else
    fail "Missing JSON: $f"
    exit_code=1
  fi
done

# 2. Python syntax / compile check
printf "\nChecking Python compilation...\n"
if python3 -m compileall "${MODULE_DIR}" >/dev/null 2>&1; then
  ok "Python compilation successful"
else
  fail "Python compilation failed"
  exit_code=1
fi

# 3. Unit tests (mapping helpers — no Frappe bench required)
printf "\nRunning backend unit tests...\n"
# Run from the app root so imports resolve
cd "${APP_DIR}"
if python3 -m unittest discover -s pksp_erp/tests -p "test_*.py" -v 2>&1; then
  ok "Unit tests passed"
else
  fail "Unit tests failed"
  exit_code=1
fi

# 4. App structure sanity check
printf "\nChecking app structure...\n"
required_files=(
  "${APP_DIR}/pyproject.toml"
  "${MODULE_DIR}/__init__.py"
  "${MODULE_DIR}/hooks.py"
  "${MODULE_DIR}/modules.txt"
  "${MODULE_DIR}/api/__init__.py"
  "${MODULE_DIR}/api/auth.py"
  "${MODULE_DIR}/api/auth_mapping.py"
  "${MODULE_DIR}/api/documents.py"
  "${MODULE_DIR}/api/documents_mapping.py"
  "${MODULE_PACKAGE_DIR}/__init__.py"
  "${MODULE_PACKAGE_DIR}/doctype/__init__.py"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document/pksp_document.py"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document_version/pksp_document_version.py"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document_share/pksp_document_share.py"
  "${MODULE_PACKAGE_DIR}/doctype/pksp_document_comment/pksp_document_comment.py"
  "${MODULE_DIR}/permissions.py"
  "${MODULE_DIR}/setup/__init__.py"
  "${MODULE_DIR}/setup/install.py"
  "${MODULE_DIR}/setup/seed_local.py"
  "${MODULE_DIR}/setup/seed_permission_evidence.py"
)

for f in "${required_files[@]}"; do
  if [ -f "$f" ]; then
    ok "Found: $(basename "$f")"
  else
    fail "Missing: $f"
    exit_code=1
  fi
done

# 5. Permission hardening check
printf "\nChecking permission hardening...\n"
doc_json="${MODULE_PACKAGE_DIR}/doctype/pksp_document/pksp_document.json"
if python3 -c "
import json, sys
with open('$doc_json') as f:
    data = json.load(f)
perms = data.get('permissions', [])
for p in perms:
    if p.get('role') == 'All' and p.get('read'):
        print('FAIL: All role has Read permission on PKSP Document')
        sys.exit(1)
print('OK: No All-role Read permission on PKSP Document')
" 2>/dev/null; then
  ok "Permission hardening verified"
else
  fail "Permission hardening check failed"
  exit_code=1
fi

# 6. Permission hooks check
printf "\nChecking permission hooks...\n"
hooks_py="${MODULE_DIR}/hooks.py"
if grep -q 'permission_query_conditions' "$hooks_py" && grep -q 'has_permission' "$hooks_py" && grep -q 'PKSP Document' "$hooks_py"; then
  ok "Permission hooks configured in hooks.py"
else
  fail "Permission hooks not found in hooks.py"
  exit_code=1
fi

printf "\n"
if [ ${exit_code} -eq 0 ]; then
  ok "PKSP app scaffold check passed"
else
  fail "PKSP app scaffold check failed"
fi

exit ${exit_code}
