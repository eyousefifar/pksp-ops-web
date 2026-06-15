# Document Control Pilot Test Script

- **Last updated**: 2026-06-06
- **Scope**: First deployable MVP — Document Control vertical slice
- **Backend**: ERPNext / Frappe
- **Frontend**: Persian RTL Next.js
- **Status**: Script ready; pilot starts only after MVP acceptance checklist is fully passed

## How to Use This Script

1. Complete the [MVP Acceptance Checklist](mvp-acceptance-checklist.md) before pilot day.
2. Assign one pilot conductor who owns the script, observes users, and collects evidence.
3. Run scenarios with real business users on named accounts; do not use shared accounts.
4. Record evidence for every step: screenshot, screen recording, HAR file, or timestamped note.
5. Log defects immediately using the triage rules in this script.
6. End each session with a sign-off from the user and the pilot conductor.

---

## 1. Pilot Roles and Personas

| Role | Persona | System Permission | What They Validate |
|------|---------|-------------------|-------------------|
| Pilot Conductor | QA / project lead | Admin observer account | Runs the script, collects evidence, files defects, coordinates sessions |
| Secretariat User | Document controller | Create, edit, share, archive, bulk actions, metadata management | End-to-end document lifecycle, bulk operations, archival |
| Department User | Engineer or project manager | Create, edit, upload versions, comment, share within department | Daily document work, version control, collaboration |
| Viewer User | Site staff or guest reviewer | View, download, comment (on shared items) | Read-only access, shared link behavior, download |
| Admin User | IT / ERP admin | System Manager role in ERPNext | User/role setup, permission boundaries, audit visibility |

> **Rule**: Every pilot participant uses a named individual account. Shared accounts invalidate permission tests.

---

## 2. Pre-Test Data Setup

Run these steps before the first pilot session.

| # | Setup Task | Verification | Owner | Done |
|---|-----------|------------|-------|------|
| 2.1 | Create 4 named ERPNext users matching the personas above. | Users can log in via `/login`. | Admin | ☐ |
| 2.2 | Assign correct roles/permissions per persona. | Review Role Permission Manager in ERPNext desk. | Admin | ☐ |
| 2.3 | Create or confirm at least 2 document folders/categories for testing. | Visible in document list filters. | Admin | ☐ |
| 2.4 | Seed 5–10 sample documents with mixed metadata (Persian titles, English file names, tags, different owners). | Documents appear in list for the owning user. | Admin | ☐ |
| 2.5 | Prepare a set of test files: PDF under 5 MB, PDF over 10 MB (rejection test), `.exe` or `.zip` (rejection test), image file for preview test. | Files are available on the test machine. | Conductor | ☐ |
| 2.6 | Confirm staging ERPNext and Next.js are running and reachable. | Health endpoints return 200; login page loads. | Conductor | ☐ |
| 2.7 | Take a fresh backup before pilot data entry. | `bench --site <site> backup --with-files` succeeds. | Admin | ☐ |
| 2.8 | Brief all participants on the pilot purpose, duration (60–90 minutes), and defect-reporting channel. | Signed or emailed acknowledgment. | Conductor | ☐ |

---

## 3. Step-by-Step User Scenarios

### Scenario A: Login and App Shell (All Users)

**Goal**: Verify authentication, session handling, and Persian RTL shell.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| A.1 | Open `https://<ops-host>/login` in a clean browser profile. | Login page loads; no console errors. | Screenshot |
| A.2 | Enter valid credentials for a Department User and submit. | Redirected to `/documents`; app shell renders in Persian RTL. | Screenshot |
| A.3 | Confirm the work desk / navigation shows the document module and the user name is correct. | Navigation visible; user name matches login. | Screenshot |
| A.4 | Refresh the page while authenticated. | Session persists; user remains logged in. | Screen recording or timestamped note |
| A.5 | Click logout. | Redirected to login; session cookie is cleared. | Screenshot + devtools application tab |
| A.6 | Attempt to visit `/documents` while logged out. | Redirected to login page. | Screenshot |

### Scenario B: Document Create and Metadata (Department User)

**Goal**: Verify document creation, required metadata, and Persian RTL form behavior.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| B.1 | From `/documents`, click the create button (e.g., "سند جدید" or equivalent). | Create form opens; fields are RTL-aligned. | Screenshot |
| B.2 | Leave required fields empty and submit. | Validation errors appear in Persian next to required fields; no network 500. | Screenshot + console |
| B.3 | Fill in a Persian title, select document type, choose a folder, add tags, and submit. | Document is created; redirect to detail page; success toast/notification appears. | Screenshot |
| B.4 | Verify the detail page shows correct metadata: title, type, folder, tags, owner, created date (Jalali). | All metadata matches input. | Screenshot |
| B.5 | Edit the document metadata (change title, add a tag). | Changes save; version history records an edit event with author and timestamp. | Screenshot + version history |

### Scenario C: Upload, Preview, and Download (Department User)

**Goal**: Verify file handling, preview, and download for allowed formats.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| C.1 | On the document detail page, upload a PDF under 5 MB. | Upload succeeds; preview renders or download link is active. | Screenshot |
| C.2 | Upload a second version of the same file with a comment. | New version appears in version history; previous version remains accessible. | Screenshot |
| C.3 | Preview the latest version (if preview is supported for the file type). | Preview renders without errors. | Screenshot |
| C.4 | Download the latest version. | File downloads; checksum matches uploaded file. | Downloaded file + checksum |
| C.5 | Download the previous version from version history. | Previous version downloads correctly. | Screenshot + file |
| C.6 | Attempt to upload a `.exe` file. | Rejected with a clear error message; file is not stored. | Screenshot |
| C.7 | Attempt to upload a file over the size limit. | Rejected with a clear error message. | Screenshot |

### Scenario D: Version Restore (Department User)

**Goal**: Verify version history integrity and restore behavior.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| D.1 | Open a document with at least 2 versions. | Version history list is visible with author, date, and comment for each. | Screenshot |
| D.2 | Select an older version and restore it. | Restore succeeds; a new version is created (not an in-place overwrite); the restored content is now current. | Screenshot + version list after restore |
| D.3 | Download the current version after restore. | File content matches the restored version. | Checksum comparison |

### Scenario E: Share and Revoke (Secretariat User)

**Goal**: Verify internal sharing, access records, and revocation.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| E.1 | Open a document owned by the Secretariat User. | Detail page loads. | Screenshot |
| E.2 | Share the document with a Viewer User (view permission). | Share succeeds; Viewer User can now see the document in their list or via direct link. | Screenshot + Viewer User list |
| E.3 | As Viewer User, open the shared document. | Document detail loads; download works; edit/upload buttons are hidden. | Screenshot |
| E.4 | As Secretariat User, revoke the share. | Revoke succeeds. | Screenshot |
| E.5 | As Viewer User, refresh the document page. | Access denied or document no longer visible. | Screenshot |
| E.6 | As Viewer User, attempt to download the document using the old direct URL (if cached). | 403 or redirect to login/access denied. | Screenshot + network panel |

### Scenario F: Comments and Resolve (Department User + Viewer User)

**Goal**: Verify commenting, resolution state, and permissioned visibility.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| F.1 | As Department User, add a comment to a document. | Comment appears with correct author, timestamp (Jalali), and text. | Screenshot |
| F.2 | As Viewer User (with access), view the same document. | Comment is visible. | Screenshot |
| F.3 | As Department User, mark the comment as resolved. | Comment shows resolved state; resolved comments may be collapsed or visually distinct. | Screenshot |
| F.4 | As Viewer User, confirm the resolved state is visible. | Resolved state is visible; Viewer cannot unresolve if not permitted. | Screenshot |

### Scenario G: Archive and Bulk Archive (Secretariat User)

**Goal**: Verify archive state transitions and bulk operations.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| G.1 | Archive a single document from its detail page. | Status changes to archived; document remains visible in list when archive filter is active. | Screenshot |
| G.2 | Unarchive the same document. | Status returns to active. | Screenshot |
| G.3 | From the document list, select 2–3 documents using checkboxes. | Bulk action bar appears. | Screenshot |
| G.4 | Apply bulk archive. | Selected documents change status to archived; unauthorized documents in the selection are skipped or rejected. | Screenshot + list after action |
| G.5 | Apply bulk unarchive to the same selection. | Selected documents return to active status. | Screenshot |

### Scenario H: Bulk Tags (Secretariat User)

**Goal**: Verify bulk tag assignment and removal.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| H.1 | From the document list, select 2–3 documents. | Bulk action bar appears. | Screenshot |
| H.2 | Apply a tag to the selection. | Tag appears on all selected documents. | Screenshot + detail page verification |
| H.3 | Remove the same tag via bulk action. | Tag is removed from all selected documents. | Screenshot |

### Scenario I: Export (Secretariat User or Department User)

**Goal**: Verify metadata list export and file package export.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| I.1 | From the document list, apply a filter (e.g., by document type or tag). | Filtered list renders. | Screenshot |
| I.2 | Click export metadata (CSV/Excel). | File downloads; contents match filtered list. | Downloaded file + row count comparison |
| I.3 | Click export file package (if supported). | Archive downloads; contains files for the filtered selection. | Downloaded archive + contents list |

### Scenario J: Retention and Final Status (Secretariat User)

**Goal**: Verify retention date, final status, and disposal request flows where already supported.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| J.1 | Open a document and set a retention date (Jalali date picker). | Date saves correctly; displayed in metadata. | Screenshot |
| J.2 | Set a final status (e.g., finalized, legal hold). | Status saves and is visible. | Screenshot |
| J.3 | If disposal request is supported, initiate a disposal request. | Request is recorded; workflow state updates. | Screenshot |

### Scenario K: Permission Boundaries (Admin User Observing)

**Goal**: Verify that users cannot escalate privileges or access unauthorized records.

| Step | Action | Expected Result | Evidence |
|------|--------|-----------------|----------|
| K.1 | As Department User, attempt to open a document owned by another user that has not been shared. | 403 or "not found" page; no metadata leaks. | Screenshot + network panel |
| K.2 | As Viewer User, attempt to edit metadata on a shared view-only document. | Edit controls hidden; API returns 403 if forced. | Screenshot + API response |
| K.3 | As Department User, attempt to bulk-archive a document they do not own and that is not shared with them. | Unauthorized item is skipped or action fails for that item. | Screenshot + API response |
| K.4 | Review ERPNext audit log / version history for all pilot actions. | Every create, edit, share, revoke, archive, and restore has an actor and timestamp. | Screenshot or exported audit log |

---

## 4. Expected Results Summary

| Scenario | Must Pass Steps | Evidence Type |
|----------|----------------|---------------|
| A: Login and App Shell | A.1–A.6 | Screenshots + console |
| B: Create and Metadata | B.1–B.5 | Screenshots + version history |
| C: Upload/Preview/Download | C.1–C.7 | Screenshots + file checksums |
| D: Version Restore | D.1–D.3 | Screenshots + checksums |
| E: Share and Revoke | E.1–E.6 | Screenshots + network panel |
| F: Comments and Resolve | F.1–F.4 | Screenshots |
| G: Archive and Bulk Archive | G.1–G.5 | Screenshots + list states |
| H: Bulk Tags | H.1–H.3 | Screenshots + detail pages |
| I: Export | I.1–I.3 | Screenshots + downloaded files |
| J: Retention/Final Status | J.1–J.3 | Screenshots |
| K: Permission Boundaries | K.1–K.4 | Screenshots + API responses + audit log |

---

## 5. Pass / Fail Evidence to Collect

For every pilot session, collect the following:

| Evidence Item | Format | Where Stored |
|---------------|--------|--------------|
| Pre-session environment screenshot | PNG | Pilot folder `/pilot/<date>/env/` |
| Step-by-step screenshots | PNG | Pilot folder `/pilot/<date>/screenshots/` |
| Screen recordings for complex flows (share/revoke, bulk ops) | MP4 / WebM | Pilot folder `/pilot/<date>/recordings/` |
| Browser HAR files for permission boundary tests | HAR | Pilot folder `/pilot/<date>/network/` |
| Downloaded export files and checksums | CSV/ZIP + SHA256 | Pilot folder `/pilot/<date>/downloads/` |
| Defect log (see section 6) | Markdown / issue tracker | Pilot folder or GitHub Issues |
| Post-session user sign-off | Email or signed form | Pilot folder `/pilot/<date>/signoffs/` |
| ERPNext audit log export | CSV/JSON | Pilot folder `/pilot/<date>/audit/` |

---

## 6. Defect Triage Rules

When a step fails, log it immediately using this format:

```markdown
### DEF-<NNN>: <Short title>

- **Scenario**: (A–K)
- **Step**: (e.g., E.4)
- **Severity**: Critical / High / Medium / Low
- **Reporter**: Name
- **Date/Time**: ISO timestamp
- **Environment**: Staging URL, browser, viewport
- **Observed**: What happened
- **Expected**: What should have happened
- **Evidence**: Screenshot/recording/HAR filename
- **Reproducible**: Yes / Intermittent / No
```

### Severity Definitions

| Severity | Meaning | Example |
|----------|---------|---------|
| **Critical** | Data loss, security breach, or complete blocker. No workaround. | Unauthorized user can download restricted file; archive action deletes record. |
| **High** | Core MVP feature is broken; workaround is painful or risky. | Bulk archive fails silently; share/revoke does not update permissions. |
| **Medium** | Feature works but UX is poor or edge case fails. | Jalali date picker misaligns on mobile; preview fails for one file type. |
| **Low** | Cosmetic, typo, or minor inconvenience. | Button label truncation; minor color contrast issue. |

### Triage Actions

| Severity | Action | SLA |
|----------|--------|-----|
| Critical | Stop pilot; fix immediately; re-run affected scenario. | Fix within 24 hours |
| High | Log; continue pilot if workaround exists; fix before go/no-go. | Fix within 72 hours |
| Medium | Log; continue pilot; schedule for post-MVP or pre-pilot hardening. | Triage within 1 week |
| Low | Log; defer to backlog unless trivial fix. | Triage within 2 weeks |

---

## 7. Go / No-Go Decision Record

Hold a pilot close-out review with the pilot conductor, at least one business user, and the pilot owner.

### Decision Criteria

| # | Criterion | Threshold | Met? |
|---|-----------|-----------|------|
| 7.1 | All critical scenarios (A–E) pass for every persona. | 100% pass | ☐ Yes ☐ No |
| 7.2 | No critical defects remain open. | 0 open critical | ☐ Yes ☐ No |
| 7.3 | No high-severity defects remain open without an accepted workaround. | 0 open high, or documented workaround | ☐ Yes ☐ No |
| 7.4 | Permission boundary tests (K.1–K.4) pass completely. | 100% pass | ☐ Yes ☐ No |
| 7.5 | Staging backup/restore rehearsal passed within 48 hours of pilot. | Evidence on file | ☐ Yes ☐ No |
| 7.6 | Business users completed scenarios without developer assistance. | User self-report | ☐ Yes ☐ No |
| 7.7 | Persian RTL browser checks passed on desktop and mobile. | Evidence on file | ☐ Yes ☐ No |
| 7.8 | Pilot owner accepts residual risk and deferred items. | Signed or emailed acceptance | ☐ Yes ☐ No |

### Decision

**Recommended Decision**: ☐ Go — Approve pilot for broader rollout  
**Recommended Decision**: ☐ No-Go — Fix blockers and reschedule pilot  

**Rationale**:

```
(Conductor writes 2–3 sentences explaining the recommendation.)
```

### Signatures

| Role | Name | Date | Signature / Email |
|------|------|------|-------------------|
| Pilot Conductor | | | |
| Business User Representative | | | |
| Pilot Owner | | | |
| IT / Admin Representative | | | |

---

## 8. Post-Pilot Actions

| # | Action | Owner | Due Date | Done |
|---|--------|-------|----------|------|
| 8.1 | File all defects in the issue tracker with pilot evidence attached. | Conductor | +1 day | ☐ |
| 8.2 | Triage defects into fix, defer, or needs-decision. | Product Owner | +3 days | ☐ |
| 8.3 | Update [ERPNext MVP Status](status.md) with pilot results. | Conductor | +2 days | ☐ |
| 8.4 | Update GitBook / docs with any process gaps found. | Conductor | +1 week | ☐ |
| 8.5 | Schedule re-pilot or production rollout decision. | Pilot Owner | +1 week | ☐ |

---

## Related Documents

- [MVP Acceptance Checklist](mvp-acceptance-checklist.md)
- [Document Control MVP Scope Freeze](document-control-mvp-scope.md)
- [ERPNext MVP Status](status.md)
- [ERPNext MVP Phased Plan](erpnext-mvp-phased-plan.md)
- [CI Smoke Checks Runbook](../06-operations/runbooks/CI_SMOKE_CHECKS.md)
- [ERPNext Production Deployment Runbook](../06-operations/runbooks/ERPNEXT_PRODUCTION_DEPLOYMENT.md)
- [Backup and Restore Runbook](../06-operations/runbooks/BACKUP_RESTORE_ERPNEXT.md)
- [Secrets Matrix](../06-operations/secrets-matrix.md)
