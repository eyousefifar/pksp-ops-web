# Frappe and ERPNext Backend Standards

- **Status**: MVP coding standard
- **Date**: 2026-06-02
- **Backend**: ERPNext / Frappe custom app

This standard defines how PKSP should extend ERPNext/Frappe for the ERP MVP.

## Primary Rule

Build PKSP behavior in one source-controlled Frappe app named `pksp_erp`. Do not fork ERPNext core for normal business customization.

## Reference Docs

Saved local snapshots:

- [Frappe DocTypes](../09-reference/erpnext-frappe/frappe-doctypes.md)
- [Frappe Users and Permissions](../09-reference/erpnext-frappe/frappe-users-and-permissions.md)
- [Frappe REST API](../09-reference/erpnext-frappe/frappe-rest-api.md)
- [Frappe Integration REST API](../09-reference/erpnext-frappe/frappe-integration-rest-api.md)
- [Frappe Hooks](../09-reference/erpnext-frappe/frappe-hooks.md)
- [Frappe Web Form](../09-reference/erpnext-frappe/frappe-web-form.md)
- [ERPNext Workflows](../09-reference/erpnext-frappe/erpnext-workflows.md)
- [ERPNext Material Request](../09-reference/erpnext-frappe/erpnext-material-request.md)
- [ERPNext Purchase Order](../09-reference/erpnext-frappe/erpnext-purchase-order.md)
- [ERPNext Payment Entry](../09-reference/erpnext-frappe/erpnext-payment-entry.md)
- [ERPNext Project](../09-reference/erpnext-frappe/erpnext-project.md)

## App Structure

```text
pksp_erp/
  pksp_erp/
    api/
      __init__.py
      auth.py
      documents.py
      reports.py
      workflow.py
      mattermost.py
    doctype/
      correspondence_letter/
        correspondence_letter.json
        correspondence_letter.py
        test_correspondence_letter.py
      pksp_document/
      meeting_record/
      payment_request/
      notification_outbox/
      workflow_audit_event/
    fixtures/
    patches/
    public/
    templates/
    hooks.py
    permissions.py
    setup.py
```

## What To Use From ERPNext

Use standard ERPNext/Frappe objects when they already represent the business concept.

| PKSP need | Prefer |
|-----------|--------|
| users and roles | User, Role, Role Profile, User Permission |
| employees and org | Employee, Department, Company, Cost Center, Project |
| files | File with custom linked metadata where needed |
| record history | Version, Comments, custom audit DocType for workflow-critical events |
| tasks | ToDo and Project Task where appropriate |
| procurement request | Material Request for stock/service need, with PKSP fields and methods |
| purchase commitment | Purchase Order |
| invoice/payment | Purchase Invoice and Payment Entry where accounting is in ERPNext |
| projects | Project and Task |
| workflows | Frappe Workflow for state display/basic transitions plus explicit methods for critical transitions |

Create custom DocTypes when PKSP needs an official record that ERPNext does not model cleanly, such as correspondence, minutes, decision records, payment request queue, or document finalization state.

## Custom DocTypes

Each custom DocType must define:

- business purpose
- owner and responsible role
- statuses
- required fields by state
- permission model
- audit behavior
- attachment behavior
- naming series
- reporting fields
- test coverage

Recommended MVP custom DocTypes:

| DocType | Purpose |
|---------|---------|
| `Correspondence Letter` | Incoming, outgoing, and internal official letters. |
| `Letter Referral` | Referral/paraph/action assignment on a letter. |
| `PKSP Document` | Document metadata, classification, version/finalization state over Frappe files. |
| `Meeting Record` | Meeting agenda, invitees, attendance, minutes, decisions. |
| `Meeting Decision` | Decision text, owner, due date, linked task. |
| `Payment Request` | PKSP payment request workflow before/around ERPNext accounting records. |
| `Workflow Audit Event` | Human-readable audit trail for critical workflow transitions. |
| `Notification Outbox` | Reliable event-to-notification queue for email/Mattermost/app notifications. |

## Workflow Strategy

Use Frappe Workflow for basic state visualization and allowed state transitions where it is sufficient.

Use explicit Python methods for critical PKSP transitions:

```text
pksp_erp.api.workflow.submit_letter
pksp_erp.api.workflow.approve_letter
pksp_erp.api.workflow.return_letter
pksp_erp.api.workflow.reject_letter
pksp_erp.api.workflow.archive_letter
pksp_erp.api.workflow.create_task_from_meeting_decision
pksp_erp.api.workflow.submit_payment_request
pksp_erp.api.workflow.approve_payment_request
```

Every workflow method must:

1. Load the document as the authenticated user.
2. Check role, user permission, org scope, project scope, current state, and ownership.
3. Validate required fields and required reason.
4. Update state in a transaction.
5. Write a workflow audit event.
6. Create/clear ToDo or assignment as needed.
7. Enqueue notifications through `Notification Outbox`.
8. Return the new status, next owner, and Persian message.

## Permission Strategy

Frappe's role and DocType permissions are the base, not the whole solution.

Use layers:

| Layer | Responsibility |
|-------|----------------|
| Role Permission Manager / fixtures | default DocType actions by role |
| User Permissions | org/project/department restrictions |
| DocType controller methods | validate state-aware edit/submit behavior |
| `permissions.py` helpers | shared permission functions used by APIs and reports |
| `has_permission` hook when needed | document-level read/write decisions |
| report filters | list/search/report leakage prevention |

Required permission tests:

- requester sees own drafts but not others' drafts
- manager sees items routed to their department/project
- finance sees finance queue but not unrelated confidential correspondence
- DCC sees archive queue and related documents
- admin-only config is not visible to limited admins
- attachment download obeys same permission as detail view
- search/report results do not leak restricted titles

## API Standards

### Read APIs

Simple reads:

```text
GET /api/resource/Correspondence Letter?fields=["name","subject","status"]
```

Dashboard/report reads:

```text
GET /api/method/pksp_erp.api.reports.work_desk
GET /api/method/pksp_erp.api.reports.correspondence_queue
GET /api/method/pksp_erp.api.reports.document_search
GET /api/method/pksp_erp.api.reports.meeting_actions
```

### Write APIs

All workflow writes are whitelisted methods and must use `POST`.

```python
import frappe

@frappe.whitelist(methods=["POST"])
def approve_letter(name: str, reason: str | None = None):
    user = frappe.session.user
    doc = frappe.get_doc("Correspondence Letter", name)
    assert_can_approve_letter(doc, user)
    doc.approve(reason=reason, actor=user)
    return {
        "doctype": doc.doctype,
        "name": doc.name,
        "status": doc.status,
        "next_owner": doc.current_responsible_user,
        "message_fa": "نامه تایید شد.",
    }
```

Do not expose generic "set status" methods. Each business action gets a named method.

## Validation Standards

Validation belongs in Frappe, even when Next.js also validates for user experience.

Validate:

- required fields by state
- allowed state transitions
- required reason for return/reject/cancel
- amount and currency constraints
- date ordering
- attachment type and size
- project/department membership
- duplicate record risks
- accounting link consistency
- permission to reference linked records

## Audit Standards

Use Frappe `Version` for field history where it fits, but keep a PKSP workflow audit trail for business-readable transitions.

Audit event fields:

```text
reference_doctype
reference_name
action
from_status
to_status
actor
actor_role
reason
message_fa
metadata_json
created_at
request_id
```

Audit messages should be understandable by management and users, not just developers.

## Notification Outbox

Do not send important notifications directly inside the transaction if a retryable outbox is practical.

Recommended pattern:

1. Workflow method changes state and creates `Notification Outbox` rows.
2. Worker sends app notification, email/SMS if approved, and Mattermost webhook if approved.
3. Worker records delivery status, retries, and failure reason.

Notification content must avoid sensitive leakage in channel messages. Mattermost messages should include a safe title, status, owner/group, deadline, and link back to Next.js.

## Fixtures and Configuration

Source-control:

- custom DocTypes
- roles
- custom fields
- property setters
- workflow definitions
- print formats needed for MVP
- reports
- web forms if used
- custom permission types if adopted

Do not rely on undocumented production-only clicks in Desk. If a configuration matters to MVP behavior, export it as a fixture or write a patch/setup script.

## Reporting Standards

Reports must be permission-aware and drillable.

For each report method define:

- who can call it
- required filters
- default date range
- maximum page size
- fields returned
- linked detail route
- permission logic
- test cases

Dashboard metrics must link to filtered lists or detail records.

## Data Import and Migration

MVP import order:

1. company and fiscal settings
2. departments, positions, employees/users
3. roles and user permissions
4. projects and cost centers
5. suppliers, items, warehouses if procurement is in scope
6. document/correspondence seed data only if verified
7. open workflow records only after rehearsal

Rules:

- Never import unknown historical data just to "fill the ERP".
- Prefer starting clean and importing verified masters.
- Rehearse migration in staging.
- Keep source CSV/XLSX, import script, result log, and rollback notes.

## Do

- Keep critical business logic in Python methods and tests.
- Use ERPNext standard DocTypes where they match the business concept.
- Name custom DocTypes singularly and clearly.
- Use source-controlled fixtures and patches.
- Validate permissions in APIs and reports, not only in UI.
- Write tests for every state transition and permission boundary.
- Keep whitelisted methods small and explicit.
- Queue slow reports and notifications.
- Keep secrets and site config out of the repo.

## Do Not

- Do not fork ERPNext core for ordinary customization.
- Do not create one generic DocType for all workflow requests.
- Do not let client scripts become the only place where business rules live.
- Do not rely on UI-hidden buttons as a security control.
- Do not expose raw exception traces to Next.js users.
- Do not send sensitive financial/HR data into Mattermost channels.
- Do not delete or mutate submitted/accounting records casually; use ERPNext document lifecycle rules.
- Do not import live data without a rollback plan and restore rehearsal.

## Backend Definition Of Done

A backend ticket is done only when:

- DocType/API behavior is source-controlled.
- Workflow action has explicit permission and validation checks.
- Audit event is written for important actions.
- Tests cover success, forbidden, invalid transition, and required reason cases.
- Reports/search are permission-filtered.
- Attachments are validated and access-controlled when affected.
- Fixtures or setup scripts are updated.
- Operational impact and rollback are documented for risky changes.
