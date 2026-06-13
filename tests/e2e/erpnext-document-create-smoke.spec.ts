import { expect, test } from "@playwright/test";

type ErpnextDocumentCreateConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentCreateConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document create smoke", () => {
  test("logs in, creates a live document, and navigates to the new detail page", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document create smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    await page.goto(`/login?next=${encodeURIComponent("/documents/new")}`);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await expect(page.getByLabel("ایمیل")).toBeEnabled();
    await expect(page.getByLabel("رمز عبور")).toBeEnabled();

    await page.getByLabel("ایمیل").fill(liveConfig.user);
    await page.getByLabel("رمز عبور").fill(liveConfig.password);
    await Promise.all([
      page.waitForURL("**/documents/new", { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();

    // Fill create form
    await page.getByLabel("عنوان").fill(liveConfig.documentTitle);
    await page.getByLabel("دسته").selectOption("meeting");
    await page.getByLabel("مالک").fill(liveConfig.user);
    await page.getByLabel("واحد").fill("آزمون E2E");
    await page.getByLabel("پوشه").fill("/e2e-smoke");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test");
    await page.getByLabel("رکورد مرتبط").fill("REL-E2E-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, create");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی زنده ایجاد مستند ساخته شده است.");
    await page.getByLabel("یادداشت اثر").fill("بدون اثر side-effect در صورت حذف.");

    await page.getByRole("button", { name: "ثبت مستند" }).click();

    // Verify success with polling for reliability
    await expect
      .poll(
        async () => page.getByText("مستند جدید در ERPNext ایجاد شد.").isVisible(),
        { message: "Waiting for document creation success", timeout: 30_000 },
      )
      .toBe(true);

    // Click view created document and verify navigation
    const viewLink = page.getByRole("link", { name: "مشاهده مستند ایجادشده" });
    await expect(viewLink).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
      viewLink.click(),
    ]);

    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(liveConfig.documentTitle)).toBeVisible();
  });
});

function resolveErpnextDocumentCreateConfig(env: NodeJS.ProcessEnv): ErpnextDocumentCreateConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_CREATE !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_CREATE=1 to run the live ERPNext document create smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document create env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
  const documentTitle = env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Create Smoke ${runId}`;

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle,
  };
}
