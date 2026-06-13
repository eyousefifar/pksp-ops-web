import { expect, test } from "@playwright/test";

type ErpnextDocumentShareRevokeConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      recipient: string;
      documentTitle: string;
    };

const requiredEnvNames = [
  "FRAPPE_BASE_URL",
  "AUTH_SESSION_SECRET",
  "PKSP_E2E_USER",
  "PKSP_E2E_PASSWORD",
] as const;

const liveConfig = resolveErpnextDocumentShareRevokeConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document share and revoke smoke", () => {
  test("logs in, creates a live document, shares it, verifies the share, then revokes it", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document share/revoke smoke runs only once on Chromium.");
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
    await page.getByLabel("واحد").fill("آزمون E2E اشتراک");
    await page.getByLabel("پوشه").fill("/e2e-share-smoke");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test-share");
    await page.getByLabel("رکورد مرتبط").fill("REL-E2E-SHARE-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, share");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی زنده اشتراک و لغو ساخته شده است.");
    await page.getByLabel("یادداشت اثر").fill("بدون اثر side-effect در صورت حذف.");

    await page.getByRole("button", { name: "ثبت مستند" }).click();

    // Verify creation success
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

    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByText(liveConfig.documentTitle)).toBeVisible();

    // Verify share form is available
    const shareSection = page.locator("section[aria-labelledby='document-share-title']");
    await expect(shareSection).toBeVisible();
    await expect(shareSection.getByLabel("گیرنده")).toBeEnabled();

    // Share the document
    await shareSection.getByLabel("گیرنده").fill(liveConfig.recipient);
    await shareSection.getByLabel("تاریخ انقضا").fill("2031-06-02");
    await shareSection.getByLabel("پیام اشتراک").fill("اشتراک آزمون دودی زنده");
    await shareSection.getByRole("button", { name: "ثبت اشتراک" }).click();

    // Verify the share appears in the active shares list
    await expect(shareSection.getByText("اشتراک‌های فعال")).toBeVisible();
    const shareItem = shareSection.locator("[data-testid='document-share-item']").filter({ hasText: liveConfig.recipient });
    await expect(shareItem).toBeVisible({ timeout: 30_000 });
    await expect(shareItem.getByText("ثبت کننده")).toBeVisible();
    await expect(shareItem.getByText("تاریخ انقضا")).toBeVisible();
    await expect(shareItem.getByText("اشتراک آزمون دودی زنده")).toBeVisible();

    // Revoke the share
    await shareItem.getByLabel("دلیل لغو اشتراک").fill("پایان آزمون دودی");
    await shareItem.getByRole("button", { name: "لغو اشتراک" }).click();

    // After refresh, the share item should disappear (revoked shares are filtered server-side)
    await expect(shareItem).not.toBeVisible({ timeout: 30_000 });
    await expect(shareSection.getByText("اشتراک فعالی برای این مستند ثبت نشده است.")).toBeVisible();
  });
});

function resolveErpnextDocumentShareRevokeConfig(env: NodeJS.ProcessEnv): ErpnextDocumentShareRevokeConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_SHARE_REVOKE !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_SHARE_REVOKE=1 to run the live ERPNext document share/revoke smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document share/revoke env: ${missing.join(", ")}`,
    };
  }

  const recipient = env.PKSP_E2E_SHARE_RECIPIENT?.trim() || "pksp.recipient@example.com";

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
  const documentTitle = env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Share Revoke Smoke ${runId}`;

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    recipient,
    documentTitle,
  };
}
