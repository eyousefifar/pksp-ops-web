# Correspondence Workflow Screen Inventory

Date: 2026-06-14

## Admin Screens

| Screen | Route | Browser status |
| --- | --- | --- |
| Workflow template list | `/correspondence/workflows` | Checked desktop/mobile; seeded template visible; no console errors; no horizontal overflow |
| Workflow template create | `/correspondence/workflows/new` | Checked desktop; form renders active letter-type/version/status controls; no console errors |
| Workflow template editor | `/correspondence/workflows/tpl-incoming-corporate-review` | Checked desktop/mobile; steps, transitions, conditions, required fields, and activation controls render; no nested forms; no console errors; no horizontal overflow |
| Letterhead admin | `/correspondence/letterheads` | Checked desktop/mobile; default سربرگ template visible/editable; no console errors; no horizontal overflow |

## Runtime Screens

| Screen | Route | Browser status |
| --- | --- | --- |
| Correspondence list | `/correspondence` | Entry point checked through navigation; workflow/letterhead admin buttons present for admins |
| Letter create | `/correspondence/new` | Checked desktop; active workflow template selector present; create status locked; created live letters `LETTER-26-00013` and `LETTER-26-00014` |
| Letter detail with workflow | `/correspondence/LETTER-26-00013` | Checked desktop/mobile; actions, current stage, owner, timeline, attachments, and signatures render; full Register -> Manager -> Finance -> Final Approval -> Signed -> Sent -> Archived flow completed |
| Letter print | `/correspondence/LETTER-26-00013/print` | Checked desktop/mobile; سربرگ, body, workflow summary, timeline summary, and signature image render; no console errors; no horizontal overflow |

## Runtime Flow Verified

1. Created incoming letter with default workflow template.
2. Confirmed initial workflow start mirrors ERPNext coarse status to `Registered`.
3. Referred letter to manager user.
4. Approved as manager to finance.
5. Approved finance step with required dynamic finance details.
6. Captured drawn PNG signature through the signature pad.
7. Registered send details.
8. Archived the letter.
9. Uploaded an ERPNext `File` attachment to `PKSP Correspondence Letter` and confirmed it displays in the Next workflow panel.
10. Confirmed print view includes سربرگ, timeline summary, and applied signature.

## Verification Commands

| Command | Result |
| --- | --- |
| `bun run workflow-db:migrate` | Passed; migration detected as applied on rerun |
| `bun run workflow-db:seed` | Passed; default template, steps, transitions, and letterhead seeded |
| `bun run typecheck` | Passed |
| `bun run lint` | Passed |
| `bun run test` | Passed, 161 files / 675 tests |
