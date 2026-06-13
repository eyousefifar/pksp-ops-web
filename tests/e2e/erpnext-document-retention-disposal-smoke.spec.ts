import { expect, type Page, test } from "@playwright/test";

type ErpnextDocumentRetentionDisposalConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle: string;
      archiveReason: string;
      retentionDateFa: string;
      disposalReason: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentRetentionDisposalConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document retention disposal smoke", () => {
  test("logs in, creates a document, moves it to inactive, and submits a retention disposal request through the Persian UI", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document retention disposal smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    test.setTimeout(180_000);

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

    await page.getByLabel("عنوان").fill(liveConfig.documentTitle);
    await page.getByLabel("دسته").selectOption("meeting");
    await page.getByLabel("مالک").fill(liveConfig.user);
    await page.getByLabel("واحد").fill("آزمون E2E امحای نگهداری");
    await page.getByLabel("پوشه").fill("/e2e-retention-disposal");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test-retention-disposal");
    await page.getByLabel("رکورد مرتبط").fill("REL-RETENTION-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, retention, disposal");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی درخواست امحای نگهداری ساخته شده است.");
    await page.getByLabel("یادداشت اثر").fill("بدون اثر side-effect در صورت درخواست امحا.");

    await page.getByRole("button", { name: "ثبت مستند" }).click();
    await expect(page.getByText("مستند جدید در ERPNext ایجاد شد.")).toBeVisible({ timeout: 30_000 });

    const viewLink = page.getByRole("link", { name: "مشاهده مستند ایجادشده" });
    await expect(viewLink).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
      viewLink.click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();

    const archiveForm = page.getByRole("form", { name: "کنترل بایگانی" });
    await expect(archiveForm).toBeVisible();
    await expect(archiveForm.getByLabel("وضعیت جدید")).toBeEnabled();
    await archiveForm.getByLabel("وضعیت جدید").selectOption("inactive");
    await archiveForm.getByLabel("تاریخ نگهداری").fill(liveConfig.retentionDateFa);
    await archiveForm.getByLabel("دلیل تغییر").fill(liveConfig.archiveReason);
    await archiveForm.getByRole("button", { name: "ثبت تغییر بایگانی" }).click();

    await expect(archiveForm.getByLabel("دلیل تغییر")).toHaveValue("", { timeout: 45_000 });
    await expect(archiveForm.getByLabel("وضعیت جدید")).toHaveValue("inactive", { timeout: 45_000 });
    await expect(archiveForm.getByLabel("تاریخ نگهداری")).toHaveValue(liveConfig.retentionDateFa, { timeout: 45_000 });
    await expect(workflowSection(page, "کنترل بایگانی").getByText("بایگانی", { exact: true }).first()).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();

    const disposalForm = page.getByRole("form", { name: "درخواست امحای نگهداری" });
    await expect(disposalForm).toBeVisible();
    await expect(disposalForm.getByLabel("دلیل درخواست امحا")).toBeEnabled();

    await disposalForm.getByLabel("دلیل درخواست امحا").fill(liveConfig.disposalReason);
    await disposalForm.getByRole("button", { name: "ثبت درخواست امحا" }).click();

    await expect(disposalForm.getByText("درخواست امحای نگهداری برای ERPNext ارسال شد.")).toBeVisible({ timeout: 45_000 });
  });
});

function workflowSection(page: Page, title: string) {
  return page.locator("section", { has: page.getByRole("heading", { name: title }) });
}

function resolveErpnextDocumentRetentionDisposalConfig(env: NodeJS.ProcessEnv): ErpnextDocumentRetentionDisposalConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_RETENTION_DISPOSAL !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_RETENTION_DISPOSAL=1 to run the live ERPNext document retention disposal smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document retention disposal env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle: env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Retention Disposal Smoke ${runId}`,
    archiveReason: env.PKSP_E2E_ARCHIVE_REASON?.trim() || "انتقال مستند به بایگانی غیرفعال در آزمون دودی امحا",
    retentionDateFa: env.PKSP_E2E_RETENTION_DATE_FA?.trim() || "۲۰۳۱-۰۶-۰۲",
    disposalReason: env.PKSP_E2E_DISPOSAL_REASON?.trim() || "پایان چرخه نگهداری و درخواست امحا در آزمون دودی",
  };
}
