# Correspondence Workflow Issues

Date: 2026-06-14

## Resolved During Implementation

### CWF-001: Initial workflow start did not mirror ERPNext status

- Area: ERPNext compatibility
- Evidence: A newly created workflow letter showed the ERPNext letter status badge as `Draft` while the workflow panel showed coarse status `Registered`.
- Fix: `startLetterWorkflowAction` now mirrors the initial workflow coarse status to ERPNext through the existing Frappe client, matching later transition behavior.
- Verification: Created `LETTER-26-00014`; detail page showed `ثبت شده` in both the ERPNext letter header and workflow panel immediately after creation.

### CWF-002: Workflow action success left detail UI stale

- Area: UX
- Evidence: Runtime actions completed server-side, but stage, owner, and timeline depended on a manual refresh.
- Fix: Workflow action, start workflow, and attachment panels now call `router.refresh()` after successful server actions.
- Verification: Browser flow updated stage, owner, timeline, signatures, and attachments immediately after each action.

### CWF-003: Signature pad was pointer-only

- Area: UI/UX, browser compatibility
- Evidence: The in-app browser drag path did not update the signature PNG input when only pointer handlers were present.
- Fix: `SignaturePad` now supports mouse fallback handlers as well as pointer handlers.
- Verification: Browser drag produced a PNG data URL, server-side PNG validation accepted it, and the stored signature rendered in letter detail and print view.

### CWF-004: Print view missed workflow timeline summary

- Area: Functional completeness
- Evidence: Print route rendered سربرگ, body, workflow stage, and signatures, but not action history.
- Fix: Added printable workflow event timeline summary with actor, timestamp, destination step, reason, and dynamic field details.
- Verification: `/correspondence/LETTER-26-00013/print` rendered `خلاصه تاریخچه workflow`, archive/send/sign/finance/manager/register events, and the signature image.

### CWF-005: Workflow seed CLI kept process alive

- Area: Developer workflow
- Evidence: `bun run workflow-db:seed` completed but did not exit because the MySQL pool remained open.
- Fix: Added `closeWorkflowDbPool()` and closed the pool in the CLI script `finally` block.
- Verification: `bun run workflow-db:migrate` and `bun run workflow-db:seed` both returned to the shell cleanly.

## Remaining Issues

No open correspondence workflow issues were found in the verified desktop/mobile browser pass.
