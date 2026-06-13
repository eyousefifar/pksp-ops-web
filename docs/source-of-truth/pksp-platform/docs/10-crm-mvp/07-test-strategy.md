# 07 — Test Strategy for CRM MVP

> **Status**: Testing standard  
> **Date**: 2026-06-10  
> **Extends**: [TDD and Browser E2E Strategy](../../../04-code-standards/tdd-and-browser-e2e.md)

---

## Testing Pyramid

```
        ▲
       /█\     E2E (Playwright) — Critical journeys
      /███\    ~10-15 specs
     /█████\
    /███████\  Component/Integration (Vitest + RTL)
   /█████████\ ~30-50 tests
  /███████████\
 /█████████████\ Unit (Vitest)
/███████████████\ ~50-80 tests
─────────────────
```

## Test File Locations

| Layer | Location | Pattern |
|-------|----------|---------|
| Unit | Co-located with source | `*.test.ts` next to `*.ts` |
| Component | Co-located with source | `*.test.tsx` next to `*.tsx` |
| E2E | `tests/e2e/crm/` | `*.spec.ts` |

## Unit Tests (Vitest)

### Schema Tests

Test every Zod schema with valid, invalid, and edge-case inputs.

```ts
// src/domains/crm/model.test.ts
import { describe, it, expect } from "vitest";
import { leadSchema, leadCreateInputSchema, opportunitySchema } from "./model";

describe("leadSchema", () => {
  it("accepts a valid lead from Frappe", () => {
    const valid = {
      name: "LEAD-2026-00001",
      lead_name: "Ali Rezaei",
      status: "Open",
      owner: "sales@pkspco.com",
      creation: "2026-06-10T08:30:00.123456",
      modified: "2026-06-10T08:30:00.123456",
      modified_by: "sales@pkspco.com",
      docstatus: 0,
      idx: 0,
    };
    expect(() => leadSchema.parse(valid)).not.toThrow();
  });

  it("rejects missing lead_name", () => {
    const invalid = { name: "LEAD-001", status: "Open", owner: "x" };
    expect(() => leadSchema.parse(invalid)).toThrow();
  });

  it("accepts empty string for optional fields", () => {
    const valid = {
      name: "LEAD-001",
      lead_name: "Test",
      status: "Open",
      email_id: "",
      phone: "",
      company_name: "",
      owner: "x",
      creation: "2026-06-10T08:30:00.123456",
      modified: "2026-06-10T08:30:00.123456",
      modified_by: "x",
      docstatus: 0,
      idx: 0,
    };
    expect(() => leadSchema.parse(valid)).not.toThrow();
  });

  it("rejects invalid email", () => {
    const invalid = {
      name: "LEAD-001",
      lead_name: "Test",
      status: "Open",
      email_id: "not-an-email",
      owner: "x",
      creation: "2026-06-10T08:30:00.123456",
      modified: "2026-06-10T08:30:00.123456",
      modified_by: "x",
      docstatus: 0,
      idx: 0,
    };
    expect(() => leadSchema.parse(invalid)).toThrow();
  });
});

describe("leadCreateInputSchema", () => {
  it("requires lead_name", () => {
    expect(() => leadCreateInputSchema.parse({})).toThrow(/نام سرنخ/);
  });

  it("defaults status to Open", () => {
    const parsed = leadCreateInputSchema.parse({ lead_name: "Test" });
    expect(parsed.status).toBe("Open");
  });
});
```

### Adapter Parse Tests

```ts
// src/domains/crm/adapters/frappe/parse-lead.test.ts
import { describe, it, expect } from "vitest";
import { parseLead } from "./parse-lead";

describe("parseLead", () => {
  it("parses a valid Frappe response", () => {
    const raw = {
      data: {
        name: "LEAD-001",
        lead_name: "Ali",
        status: "Open",
        owner: "x",
        creation: "2026-06-10T08:30:00.123456",
        modified: "2026-06-10T08:30:00.123456",
        modified_by: "x",
        docstatus: 0,
        idx: 0,
      },
    };
    const result = parseLead(raw);
    expect(result.name).toBe("LEAD-001");
    expect(result.lead_name).toBe("Ali");
  });

  it("throws on malformed response", () => {
    const raw = { data: { name: "LEAD-001" } };
    expect(() => parseLead(raw)).toThrow();
  });
});
```

### Error Normalization Tests

```ts
// src/domains/crm/adapters/frappe/crm-errors.test.ts
import { describe, it, expect } from "vitest";
import { normalizeCrmError } from "./crm-errors";

describe("normalizeCrmError", () => {
  it("returns Persian message for PermissionError", () => {
    const error = { exc_type: "PermissionError" };
    const result = normalizeCrmError(error);
    expect(result.message).toContain("دسترسی");
  });

  it("returns Persian message for ValidationError", () => {
    const error = { exc_type: "ValidationError" };
    const result = normalizeCrmError(error);
    expect(result.message).toContain("اطلاعات");
  });

  it("returns generic message for unknown errors", () => {
    const result = normalizeCrmError(new Error("random"));
    expect(result.message).toContain("خطایی");
  });
});
```

### Pipeline Metric Tests

```ts
// src/domains/crm/adapters/frappe/parse-pipeline.test.ts
import { describe, it, expect } from "vitest";
import { parsePipelineDashboard } from "./parse-pipeline";

describe("parsePipelineDashboard", () => {
  it("calculates stage metrics correctly", () => {
    const opportunities = [
      { sales_stage: "Prospect", opportunity_amount: 1000000, probability: 20 },
      { sales_stage: "Prospect", opportunity_amount: 2000000, probability: 30 },
      { sales_stage: "Qualification", opportunity_amount: 5000000, probability: 50 },
    ];
    const result = parsePipelineDashboard(opportunities);
    expect(result.stages[0].stage).toBe("Prospect");
    expect(result.stages[0].count).toBe(2);
    expect(result.stages[0].total_amount).toBe(3000000);
    expect(result.total_opportunities).toBe(3);
  });
});
```

## Component Tests (Vitest + React Testing Library)

### Status Badge

```tsx
// src/domains/crm/components/lead-status-badge.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LeadStatusBadge } from "./lead-status-badge";

describe("LeadStatusBadge", () => {
  it("renders Persian label for Open", () => {
    render(<LeadStatusBadge status="Open" />);
    expect(screen.getByText("جدید")).toBeInTheDocument();
  });

  it("renders Persian label for Converted", () => {
    render(<LeadStatusBadge status="Converted" />);
    expect(screen.getByText("تبدیل به مشتری")).toBeInTheDocument();
  });

  it("has correct color class for Lost Quotation", () => {
    const { container } = render(<LeadStatusBadge status="Lost Quotation" />);
    expect(container.firstChild).toHaveClass("bg-red-100");
  });
});
```

### Lead Form

```tsx
// src/domains/crm/components/lead-form.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { LeadForm } from "./lead-form";

// Mock the server action
vi.mock("../usecases/create-lead-action", () => ({
  createLeadAction: vi.fn(),
}));

describe("LeadForm", () => {
  it("shows validation error for empty lead_name", async () => {
    render(<LeadForm />);
    fireEvent.click(screen.getByText("ثبت"));
    await waitFor(() => {
      expect(screen.getByText(/نام سرنخ/)).toBeInTheDocument();
    });
  });

  it("shows validation error for invalid email", async () => {
    render(<LeadForm />);
    fireEvent.input(screen.getByLabelText(/ایمیل/), {
      target: { value: "invalid" },
    });
    fireEvent.click(screen.getByText("ثبت"));
    await waitFor(() => {
      expect(screen.getByText(/ایمیل معتبر/)).toBeInTheDocument();
    });
  });

  it("disables submit while submitting", async () => {
    render(<LeadForm />);
    fireEvent.input(screen.getByLabelText(/نام سرنخ/), {
      target: { value: "Test Lead" },
    });
    fireEvent.click(screen.getByText("ثبت"));
    await waitFor(() => {
      expect(screen.getByText("در حال ثبت...")).toBeDisabled();
    });
  });
});
```

### Activity Timeline

```tsx
// src/domains/crm/components/activity-timeline.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ActivityTimeline } from "./activity-timeline";

describe("ActivityTimeline", () => {
  it("renders items in reverse chronological order", () => {
    const communications = [
      { name: "COMM-1", subject: "Call 1", communication_medium: "Phone", creation: "2026-06-10T10:00:00" },
      { name: "COMM-2", subject: "Call 2", communication_medium: "Phone", creation: "2026-06-10T09:00:00" },
    ];
    render(<ActivityTimeline communications={communications} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Call 1");
    expect(items[1]).toHaveTextContent("Call 2");
  });

  it("shows empty state when no activities", () => {
    render(<ActivityTimeline communications={[]} />);
    expect(screen.getByText(/فعالتی ثبت نشده/)).toBeInTheDocument();
  });
});
```

## E2E Tests (Playwright)

### Test Configuration

Add CRM tests to `playwright.config.ts` or create a project-specific config. Tests run against `bun run dev` on port 3100.

### Critical Journeys

```ts
// tests/e2e/crm/lead-lifecycle.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Lead Lifecycle", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    // Login with test credentials
    await page.fill('[name="email"]', "sales@pkspco.com");
    await page.fill('[name="password"]', "test-password");
    await page.click('button[type="submit"]');
    await page.waitForURL("/");
  });

  test("create lead and view detail", async ({ page }) => {
    await page.goto("/crm/leads/new");

    await page.fill('[name="lead_name"]', "E2E Test Lead");
    await page.fill('[name="company_name"]', "E2E Test Co");
    await page.fill('[name="email_id"]', "e2e@test.com");
    await page.fill('[name="phone"]', "+98-21-12345678");
    await page.selectOption('[name="source"]', "Website");
    await page.selectOption('[name="territory"]', "Tehran");

    await page.click('button:has-text("ثبت")');

    // Should redirect to detail page
    await page.waitForURL(/\/crm\/leads\/LEAD-/);
    await expect(page.locator("h1")).toContainText("E2E Test Lead");
    await expect(page.locator("text=Tehran")).toBeVisible();
  });

  test("update lead status", async ({ page }) => {
    // Assumes a lead exists
    await page.goto("/crm/leads/LEAD-2026-00001");
    await page.click('button:has-text("ویرایش")');
    await page.selectOption('[name="status"]', "Replied");
    await page.click('button:has-text("ذخیره")');
    await expect(page.locator("text=پاسخ داده شده")).toBeVisible();
  });

  test("convert lead to opportunity", async ({ page }) => {
    await page.goto("/crm/leads/LEAD-2026-00001");
    await page.click('button:has-text("تبدیل به فرصت")');
    await page.fill('[name="opportunity_amount"]', "500000000");
    await page.selectOption('[name="sales_stage"]', "Prospect");
    await page.click('button:has-text("تایید")');

    await page.waitForURL(/\/crm\/opportunities\//);
    await expect(page.locator("text=فرصت")).toBeVisible();
  });

  test("forbidden user cannot create lead", async ({ page }) => {
    // Login as non-sales user
    await page.goto("/login");
    await page.fill('[name="email"]', "viewer@pkspco.com");
    await page.fill('[name="password"]', "test-password");
    await page.click('button[type="submit"]');

    await page.goto("/crm/leads/new");
    await expect(page.locator("text=دسترسی")).toBeVisible();
  });
});
```

```ts
// tests/e2e/crm/opportunity-pipeline.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Opportunity Pipeline", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.fill('[name="email"]', "sales@pkspco.com");
    await page.fill('[name="password"]', "test-password");
    await page.click('button[type="submit"]');
  });

  test("pipeline page shows stages", async ({ page }) => {
    await page.goto("/crm/pipeline");
    await expect(page.locator("text=Prospect")).toBeVisible();
    await expect(page.locator("text=Qualification")).toBeVisible();
  });

  test("pipeline metric cards show counts", async ({ page }) => {
    await page.goto("/crm/pipeline");
    const metricCards = page.locator("[data-testid='pipeline-metric']");
    await expect(metricCards.first()).toContainText(/\d+/);
  });

  test("click stage filters opportunity list", async ({ page }) => {
    await page.goto("/crm/pipeline");
    await page.click('text=Prospect');
    await page.waitForURL(/\/crm\/opportunities/);
    await expect(page.locator("text=Prospect")).toBeVisible();
  });
});
```

```ts
// tests/e2e/crm/persian-rtl-evidence.spec.ts
import { test, expect } from "@playwright/test";

test.describe("CRM Persian RTL", () => {
  test("lead list is RTL", async ({ page }) => {
    await page.goto("/crm/leads");
    const body = page.locator("body");
    await expect(body).toHaveAttribute("dir", "rtl");
  });

  test("lead list shows Persian labels", async ({ page }) => {
    await page.goto("/crm/leads");
    await expect(page.locator("text=سرنخ‌ها")).toBeVisible();
    await expect(page.locator("text=وضعیت")).toBeVisible();
  });

  test("jalali date is displayed", async ({ page }) => {
    await page.goto("/crm/leads");
    // Check that dates contain Persian digits
    const dateCell = page.locator("[data-testid='lead-date']").first();
    const text = await dateCell.textContent();
    expect(text).toMatch(/[۰۱۲۳۴۵۶۷۸۹]/); // Persian digits
  });

  test("mobile layout is usable", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/crm/leads");
    await expect(page.locator("text=سرنخ‌ها")).toBeVisible();
    // Ensure no horizontal scroll
    const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
    const clientWidth = await page.evaluate(() => document.body.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });
});
```

## Permission Leakage Tests

```ts
// tests/e2e/crm/permission-leakage.spec.ts
import { test, expect } from "@playwright/test";

test.describe("CRM Permission Leakage", () => {
  test("list does not show other user's private leads", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[name="email"]', "sales2@pkspco.com");
    await page.fill('[name="password"]', "test-password");
    await page.click('button[type="submit"]');

    await page.goto("/crm/leads");
    // If sales2 should not see sales1's leads, verify they're absent
    await expect(page.locator("text=sales1-private-lead")).not.toBeVisible();
  });

  test("direct URL to forbidden detail shows access denied", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[name="email"]', "viewer@pkspco.com");
    await page.fill('[name="password"]', "test-password");
    await page.click('button[type="submit"]');

    await page.goto("/crm/leads/RESTRICTED-LEAD");
    await expect(page.locator("text=دسترسی")).toBeVisible();
  });
});
```

## Test Data Management

### Fixtures

Create CRM test fixtures in the existing fixture system:

```ts
// src/test/fixtures/crm-fixtures.ts
export const mockLead = {
  name: "LEAD-2026-00001",
  lead_name: "Test Lead",
  company_name: "Test Co",
  status: "Open",
  email_id: "test@example.com",
  phone: "+98-21-12345678",
  source: "Website",
  territory: "Tehran",
  owner: "sales@pkspco.com",
  creation: "2026-06-10T08:30:00.123456",
  modified: "2026-06-10T08:30:00.123456",
  modified_by: "sales@pkspco.com",
  docstatus: 0,
  idx: 0,
};

export const mockOpportunity = {
  name: "CRM-OPP-2026-00001",
  opportunity_from: "Lead",
  party_name: "LEAD-2026-00001",
  customer_name: "Test Lead",
  status: "Open",
  sales_stage: "Prospect",
  expected_closing: "2026-09-15",
  probability: 30,
  opportunity_amount: 500000000,
  currency: "IRR",
  owner: "sales@pkspco.com",
  creation: "2026-06-10T08:30:00.123456",
  modified: "2026-06-10T08:30:00.123456",
  modified_by: "sales@pkspco.com",
  docstatus: 0,
  idx: 0,
};
```

## Coverage Targets

| Layer | Target | Measured By |
|-------|--------|-------------|
| Zod schemas | 100% branch coverage | Vitest |
| Adapters (parse) | 100% branch coverage | Vitest |
| Components | 80% statement coverage | Vitest + RTL |
| Server actions | 80% statement coverage | Vitest |
| E2E critical journeys | 100% of listed journeys | Playwright |

## CI Integration

CRM tests run in the existing CI pipeline:

```bash
# Unit + component
bun run test

# E2E (requires local ERPNext + Next.js running)
bun run dev &
docker compose -f pksp-erp/compose.local.yml up -d
npx playwright test tests/e2e/crm/
```

## Test Definition of Done

A CRM feature is not done until:

1. Zod schema tests pass.
2. Adapter parse tests pass.
3. Component tests cover empty, loading, error, and happy states.
4. At least one Playwright e2e test covers the critical user journey.
5. Persian labels are verified in browser tests.
6. RTL layout is verified in browser tests.
7. Permission tests confirm no data leakage.
