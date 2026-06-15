# TDD and Browser E2E Strategy

- **Status**: MVP testing standard
- **Date**: 2026-06-02
- **Scope**: ERPNext/Frappe backend, Next.js Persian frontend, browser e2e

This guide defines how PKSP should test the ERP MVP from the first infrastructure phase through workflow modules.

## Testing References

Saved local snapshots:

- [Frappe Testing](../09-reference/erpnext-frappe/frappe-testing.md)
- [Frappe Unit Testing](../09-reference/erpnext-frappe/frappe-unit-testing.md)
- Local Next.js mirror: `pksp-website/docs/05-reference/nextjs-docs/app-router/guides/testing/vitest.md`
- Local Next.js mirror: `pksp-website/docs/05-reference/nextjs-docs/app-router/guides/testing/playwright.md`

## Test Pyramid

| Layer | Tool | Purpose | Required from |
|-------|------|---------|---------------|
| Backend unit/domain | Frappe test runner, `FrappeTestCase` | DocType validation, permissions, workflow transitions, reports | First backend ticket |
| Backend API | Frappe test runner | Whitelisted methods, REST/report response contracts | First API ticket |
| Frontend unit/component | Vitest + React Testing Library | Persian copy, form states, component branches, status rendering | First UI component |
| Frontend contract | Zod schemas + mocked Frappe responses | Ensure Next.js expects the same response shape Frappe returns | First BFF route |
| Browser e2e | Playwright and/or Codex in-app Browser for verification | User journeys across Next.js and Frappe-backed behavior | First vertical slice |
| Smoke tests | Browser + API checks | Production/staging health and critical flows | Before pilot |

## TDD Rule

For every workflow action, write the failing test first or at least write the acceptance test before calling the ticket done.

TDD loop:

1. Write the smallest failing test for the business rule.
2. Implement the minimal code to pass.
3. Add forbidden/edge-case tests.
4. Refactor only after tests pass.
5. Add browser coverage when the behavior becomes user-visible.

## Backend TDD

### What To Test First

For each DocType:

- creation with required fields
- missing required fields
- status defaults
- naming series
- linked project/department/user validity
- attachment constraints where relevant

For each workflow action:

- allowed user can perform action
- forbidden user cannot perform action
- invalid current state is rejected
- required reason is enforced for return/reject/cancel
- audit event is written
- next owner or responsible role is assigned
- notification outbox row is created when needed
- response includes Persian `message_fa`

For each report/search:

- role sees only permitted rows
- restricted titles do not leak
- filters work
- pagination works
- drill-down identifiers are present

### Example Backend Test Shape

```python
from frappe.tests.utils import FrappeTestCase
import frappe

class TestCorrespondenceWorkflow(FrappeTestCase):
    def test_manager_can_return_letter_with_reason(self):
        letter = make_letter(status="manager_review")
        frappe.set_user("manager@example.com")

        result = frappe.call(
            "pksp_erp.api.workflow.return_letter",
            name=letter.name,
            reason="اطلاعات پیوست کامل نیست.",
        )

        letter.reload()
        self.assertEqual(letter.status, "returned")
        self.assertEqual(result["message_fa"], "نامه برگشت داده شد.")
        self.assertTrue(has_audit(letter.name, "return"))

    def test_return_requires_reason(self):
        letter = make_letter(status="manager_review")
        frappe.set_user("manager@example.com")

        with self.assertRaises(frappe.ValidationError):
            frappe.call("pksp_erp.api.workflow.return_letter", name=letter.name, reason="")
```

### Backend Commands

Run from the Frappe bench folder:

```bash
bench --site test_pksp.local run-tests --app pksp_erp
bench --site test_pksp.local run-tests --doctype "Correspondence Letter"
bench --site test_pksp.local run-tests --module pksp_erp.api.tests.test_workflow
```

Use a test site that starts with `test_` and never point test commands at production.

## Frontend TDD

### What To Test

For shared components:

- Persian label renders
- RTL-sensitive layout class or direction exists
- status badge maps internal state to Persian label
- disabled/forbidden action state renders correctly
- loading/empty/error states render

For forms:

- required Persian validation messages
- Persian/Arabic digit normalization
- submit disabled while pending
- return/reject requires reason
- server validation error is displayed safely

For BFF/API boundary:

- route rejects unauthenticated request
- route calls Frappe server-side only
- raw Frappe error is normalized
- schema rejects malformed response

### Example Frontend Test Shape

```tsx
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { StatusBadge } from "@/components/workflow/StatusBadge"

describe("StatusBadge", () => {
  it("renders Persian label for returned records", () => {
    render(<StatusBadge status="returned" />)
    expect(screen.getByText("برگشت داده شده")).toBeInTheDocument()
  })
})
```

### Frontend Commands

```bash
npm run test
npm run test -- --run
npm run lint
npm run build
```

Use Vitest for synchronous Server Components and Client Components. For async Server Components, prefer browser/e2e coverage because the Next.js docs warn that unit support for async Server Components is limited.

## Contract Testing

Create one schema per Frappe response used by Next.js:

```ts
import { z } from "zod"

export const workflowActionResponseSchema = z.object({
  doctype: z.string(),
  name: z.string(),
  status: z.string(),
  next_owner: z.string().nullable(),
  message_fa: z.string(),
})
```

Rules:

- Frappe tests assert response keys and values.
- Next.js tests parse mocked responses with the same schema.
- Browser tests verify the Persian message appears after the action.

## Browser E2E Strategy

Use Playwright for automated e2e. Use the Codex in-app Browser for manual verification and visual checks when developing inside Codex.

### E2E Environments

| Environment | Backend | Data |
|-------------|---------|------|
| Local vertical slice | local Frappe test/dev site | deterministic fixtures |
| Staging | staging ERPNext/Frappe | masked or approved pilot data |
| Production smoke | production | tiny read-only checks plus one approved smoke workflow if business allows |

### Required E2E Journeys

Foundation:

- user logs in
- app shell loads in Persian RTL
- user sees only permitted navigation
- work desk loads "Needs my action"
- session expiry redirects safely

Correspondence MVP:

- create draft letter
- attach file
- submit letter
- manager returns with reason
- requester sees returned item and edits
- manager approves
- DCC archives or rejects archive with reason
- history timeline shows all actions

Documents MVP:

- upload document
- classify metadata
- permissioned user downloads
- forbidden user cannot see detail or download
- version/finalization status appears

Tasks and meetings:

- create meeting with Persian date display
- record minutes
- convert decision to task
- assignee sees task in work desk
- task completion updates detail and timeline

Search/report:

- search returns only permitted objects
- dashboard metric drills down to exact filtered list
- export is permission-safe

Procurement/finance when included:

- create material/payment request
- approval path follows authority matrix
- finance queue shows owner, delay reason, and due date
- payment state updates only after Frappe action

### Playwright Pattern

Use `webServer` so e2e can start Next.js automatically.

```ts
// playwright.config.ts
import { defineConfig } from "@playwright/test"

export default defineConfig({
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
})
```

Example:

```ts
import { expect, test } from "@playwright/test"

test("manager returns a letter with a required Persian reason", async ({ page }) => {
  await loginAs(page, "manager@example.com")
  await page.goto("/correspondence/CORR-TEST-001")

  await page.getByRole("button", { name: "برگشت" }).click()
  await page.getByLabel("دلیل").fill("اطلاعات پیوست کامل نیست.")
  await page.getByRole("button", { name: "ثبت برگشت" }).click()

  await expect(page.getByText("نامه برگشت داده شد.")).toBeVisible()
  await expect(page.getByText("برگشت داده شده")).toBeVisible()
})
```

### Browser Verification Checklist

Before accepting a frontend phase, open the app in a browser and verify:

- `html` direction is RTL.
- Persian strings are visible and no English placeholder remains.
- desktop, tablet, and mobile widths do not overlap.
- tables keep status/owner/due-date readable.
- forms show required and error states.
- forbidden actions are not usable.
- final workflow action creates visible audit/history change.
- attachments download only for allowed users.
- browser console has no important runtime errors.

## Test Data

Create deterministic fixtures:

- users for requester, manager, DCC, finance, admin, forbidden user
- departments and projects
- one letter in each important status
- one document with restricted access
- one meeting with decisions
- one overdue task
- one payment/procurement record when in scope

Do not use production data in automated tests.

## CI Quality Gates

Minimum gates:

```bash
# Backend
bench --site test_pksp.local run-tests --app pksp_erp

# Frontend
npm run lint
npm run test -- --run
npm run build
npx playwright test
```

For early phases, run the relevant subset. Before pilot, run all gates.

## Do

- Test the business rule, not only the UI branch.
- Test forbidden paths as seriously as success paths.
- Keep fixtures deterministic and small.
- Use Persian labels in browser locators when testing user-visible actions.
- Save traces/screenshots on e2e failure.
- Add regression tests for every production bug.
- Keep tests close to the domain they protect.

## Do Not

- Do not run tests on a non-test Frappe site.
- Do not skip permission tests for lists/reports/search.
- Do not depend on test order.
- Do not make browser tests cover every tiny component; use them for critical journeys.
- Do not mock Frappe in e2e tests intended to validate integration.
- Do not accept a workflow action without an audit assertion.
- Do not ship Persian UI without mobile/RTL browser verification.
