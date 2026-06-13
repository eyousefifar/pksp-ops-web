import { expect, type Page, test } from "@playwright/test";

type ErpnextDocumentWorkflowControlsConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle: string;
      finalStatusReason: string;
      archiveReason: string;
      retentionDateFa: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentWorkflowControlsConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document workflow controls smoke", () => {
  test("logs in, creates a document, changes final status and archive state, and verifies refreshed Persian UI", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document workflow controls smoke runs only once on Chromium.");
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
    await page.getByLabel("واحد").fill("آزمون E2E workflow مستندات");
    await page.getByLabel("پوشه").fill("/e2e-workflow-controls");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test-workflow-controls");
    await page.getByLabel("رکورد مرتبط").fill("REL-WORKFLOW-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, workflow");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی زنده کنترل workflow ساخته شده است.");
    await page.getByLabel("یادداشت اثر").fill("بدون اثر side-effect در صورت حذف.");

    await page.getByRole("button", { name: "ثبت مستند" }).click();

    // Hardened: poll for creation success to tolerate ERPNext latency
    await expect
      .poll(
        async () => page.getByText("مستند جدید در ERPNext ایجاد شد.").isVisible(),
        { message: "Waiting for document creation success", timeout: 30_000 },
      )
      .toBe(true);

    const viewLink = page.getByRole("link", { name: "مشاهده مستند ایجادشده" });
    await expect(viewLink).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
      viewLink.click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();

    const finalStatusForm = page.getByRole("form", { name: "کنترل وضعیت نهایی" });
    await expect(finalStatusForm).toBeVisible();
    await expect(finalStatusForm.getByLabel("وضعیت نهایی جدید")).toBeEnabled();
    await finalStatusForm.getByLabel("وضعیت نهایی جدید").selectOption("in_review");
    await finalStatusForm.getByLabel("دلیل تغییر وضعیت نهایی").fill(liveConfig.finalStatusReason);
    await finalStatusForm.getByRole("button", { name: "ثبت وضعیت نهایی" }).click();

    // Hardened: poll until the refreshed panel reflects the new final status
    await expect
      .poll(
        async () => workflowSection(page, "کنترل وضعیت نهایی").getByText("در بررسی", { exact: true }).first().isVisible(),
        { message: "Waiting for final status to appear in panel", timeout: 45_000 },
      )
      .toBe(true);

    const archiveForm = page.getByRole("form", { name: "کنترل بایگانی" });
    await expect(archiveForm).toBeVisible();
    await expect(archiveForm.getByLabel("وضعیت جدید")).toBeEnabled();
    await archiveForm.getByLabel("وضعیت جدید").selectOption("semi_active");
    await archiveForm.getByLabel("تاریخ نگهداری").fill(liveConfig.retentionDateFa);
    await archiveForm.getByLabel("دلیل تغییر").fill(liveConfig.archiveReason);
    await archiveForm.getByRole("button", { name: "ثبت تغییر بایگانی" }).click();

    // Hardened: poll until the refreshed panel reflects the new archive state
    await expect
      .poll(
        async () => workflowSection(page, "کنترل بایگانی").getByText("نیمه فعال", { exact: true }).first().isVisible(),
        { message: "Waiting for archive state to appear in panel", timeout: 45_000 },
      )
      .toBe(true);

    // Hardened: verify persisted state survives a page reload
    await page.reload();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();
    await expect(workflowSection(page, "کنترل وضعیت نهایی").getByText("در بررسی", { exact: true }).first()).toBeVisible();
    await expect(workflowSection(page, "کنترل بایگانی").getByText("نیمه فعال", { exact: true }).first()).toBeVisible();
  });
});

function workflowSection(page: Page, title: string) {
  return page.locator("section", { has: page.getByRole("heading", { name: title }) });
}

function resolveErpnextDocumentWorkflowControlsConfig(env: NodeJS.ProcessEnv): ErpnextDocumentWorkflowControlsConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_WORKFLOW_CONTROLS !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_WORKFLOW_CONTROLS=1 to run the live ERPNext document workflow controls smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document workflow controls env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle: env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Workflow Controls Smoke ${runId}`,
    finalStatusReason: env.PKSP_E2E_FINAL_STATUS_REASON?.trim() || "ارسال مستند به بررسی در آزمون دودی",
    archiveReason: env.PKSP_E2E_ARCHIVE_REASON?.trim() || "انتقال مستند به بایگانی نیمه فعال در آزمون دودی",
    retentionDateFa: env.PKSP_E2E_RETENTION_DATE_FA?.trim() || "۲۰۳۱-۰۶-۰۲",
  };
}
