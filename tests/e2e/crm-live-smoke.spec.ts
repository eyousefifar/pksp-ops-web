import { expect, test } from "@playwright/test";

type CrmLiveConfig =
  | { enabled: false; reason: string }
  | { enabled: true; user: string; password: string };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveCrmLiveConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("CRM live smoke", () => {
  test("logs in, creates a lead, opportunity, customer, contact, and verifies pipeline", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "CRM live smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    const baseRunId = (process.env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
    const runId = `${baseRunId}-r${testInfo.retry}`;
    const leadName = `E2E Lead ${runId}`;
    const customerName = `E2E Customer ${runId}`;
    const contactFirstName = `E2EContact ${runId}`;

    // 1. Login
    await page.goto(`/login?next=${encodeURIComponent("/crm/leads")}`);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await page.getByLabel("ایمیل").fill(liveConfig.user);
    await page.getByLabel("رمز عبور").fill(liveConfig.password);
    await Promise.all([
      page.waitForURL("**/crm/leads", { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "سرنخ‌ها" })).toBeVisible();

    // 2. Create Lead
    await page.goto("/crm/leads/new");
    await expect(page.getByRole("heading", { name: "ثبت سرنخ جدید" })).toBeVisible();
    await page.getByLabel("نام سرنخ").fill(leadName);
    await page.getByLabel("نام سازمان").fill("E2E Company");
    await page.getByLabel("ایمیل").nth(0).fill(`e2e-${runId}@example.com`);
    await page.getByLabel("تلفن").nth(0).fill("09123456789");
    await page.getByRole("button", { name: "ثبت", exact: true }).click();

    await expect(page).toHaveURL(/\/crm\/leads\/CRM-LEAD-/, { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: leadName })).toBeVisible();

    // Extract lead document name from URL
    const leadDetailUrl = page.url();
    const leadDocName = leadDetailUrl.split("/").pop()!;

    // 3. Navigate to lead list and verify lead appears
    await page.goto("/crm/leads");
    await expect(page.getByText(leadName)).toBeVisible();

    // 4. Create Opportunity
    await page.goto("/crm/opportunities/new");
    await expect(page.getByRole("heading", { name: "ثبت فرصت جدید" })).toBeVisible();
    await page.getByLabel("نام طرف").fill(leadDocName);
    await page.getByLabel("مبلغ پیش‌بینی").fill("50000000");
    await page.getByLabel("احتمال موفقیت").fill("40");
    await page.getByRole("button", { name: "ثبت", exact: true }).click();

    await expect(page).toHaveURL(/\/crm\/opportunities\/CRM-OPP-/, { timeout: 30_000 });

    // 5. Navigate to opportunities list and verify
    await page.goto("/crm/opportunities");
    await expect(page.getByRole("heading", { name: "فرصت‌ها" })).toBeVisible();
    // Opportunity title is auto-populated from lead's company_name
    await expect(page.getByText("E2E Company").first()).toBeVisible();

    // 6. Create Customer
    await page.goto("/crm/customers/new");
    await expect(page.getByRole("heading", { name: "ثبت مشتری جدید" })).toBeVisible();
    await page.getByLabel("نام مشتری").fill(customerName);
    await page.getByLabel("ایمیل").nth(0).fill(`customer-${runId}@example.com`);
    await page.getByLabel("موبایل").nth(0).fill("02112345678");
    await page.getByLabel("حوزه جغرافیایی").fill("Iran");
    await page.getByRole("button", { name: "ثبت", exact: true }).click();

    await expect(page).toHaveURL(/\/crm\/customers\//, { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: customerName })).toBeVisible();

    // 7. Create Contact
    await page.goto("/crm/contacts/new");
    await expect(page.getByRole("heading", { name: "ثبت تماس جدید" })).toBeVisible();
    await page.getByLabel("نام").nth(0).fill(contactFirstName);
    await page.getByLabel("نام خانوادگی").fill("E2E");
    await page.getByLabel("ایمیل").nth(0).fill(`contact-${runId}@example.com`);
    await page.getByLabel("تلفن").nth(0).fill("09129876543");
    await page.getByLabel("نام سازمان").fill(customerName);
    await page.getByRole("button", { name: "ثبت", exact: true }).click();

    await expect(page).toHaveURL(/\/crm\/contacts\//, { timeout: 30_000 });

    // 8. Navigate to contact list and verify
    await page.goto(`/crm/contacts?query=${encodeURIComponent(contactFirstName)}`);
    await expect(page.getByText(contactFirstName).first()).toBeVisible({ timeout: 30_000 });
  });
});

function resolveCrmLiveConfig(env: NodeJS.ProcessEnv): CrmLiveConfig {
  if (env.PKSP_E2E_CRM_LIVE !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_CRM_LIVE=1 to run the live CRM smoke test.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live CRM env: ${missing.join(", ")}`,
    };
  }

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
  };
}
