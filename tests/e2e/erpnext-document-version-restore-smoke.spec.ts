import { writeFile } from "node:fs/promises";
import { expect, type Locator, type Page, test } from "@playwright/test";

type ErpnextDocumentVersionRestoreConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle: string;
      version1FileName: string;
      version2FileName: string;
      version1Comment: string;
      version2Comment: string;
      restoreReason: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentVersionRestoreConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document version restore smoke", () => {
  test("logs in, creates a document, uploads two versions, restores the first, and verifies", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document version restore smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    test.setTimeout(180_000);

    // 1. Login and navigate to create document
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

    // 2. Create document
    await page.getByLabel("عنوان").fill(liveConfig.documentTitle);
    await page.getByLabel("دسته").selectOption("meeting");
    await page.getByLabel("مالک").fill(liveConfig.user);
    await page.getByLabel("واحد").fill("آزمون E2E بازیابی نسخه");
    await page.getByLabel("پوشه").fill("/e2e-version-restore");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test-version-restore");
    await page.getByLabel("رکورد مرتبط").fill("REL-RESTORE-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, version-restore");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی زنده بازیابی نسخه ساخته شده است.");
    await page.getByLabel("یادداشت اثر").fill("بدون اثر side-effect در صورت حذف.");

    await page.getByRole("button", { name: "ثبت مستند" }).click();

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
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();

    // 3. Upload first version
    const uploadButton = page.getByRole("button", { name: /بارگذاری نسخه/ });
    await expect(uploadButton).toBeEnabled();

    await page
      .locator('input[name="file"]')
      .setInputFiles(await writeMinimalPngFile(testInfo.outputPath(liveConfig.version1FileName)));
    await expect(page.getByText(liveConfig.version1FileName)).toBeVisible();
    await page.getByLabel("توضیح نسخه").fill(liveConfig.version1Comment);

    await uploadButton.click();

    await expectUploadSuccess(page);
    await expectCurrentVersion(page, "v1.0", liveConfig.version1FileName);

    // 4. Upload second version
    await page
      .locator('input[name="file"]')
      .setInputFiles(await writeMinimalPngFile(testInfo.outputPath(liveConfig.version2FileName)));
    await expect(page.getByText(liveConfig.version2FileName)).toBeVisible();
    await page.getByLabel("توضیح نسخه").fill(liveConfig.version2Comment);

    await uploadButton.click();

    await expectUploadSuccess(page);
    await expectCurrentVersion(page, "v2.0", liveConfig.version2FileName);
    await expectVersionNotCurrent(page, "v1.0", liveConfig.version1FileName);

    // 5. Restore first version
    const restoreForm = page.getByRole("form", { name: "بازیابی نسخه" });
    await expect(restoreForm).toBeVisible();
    await expect(restoreForm.getByLabel("نسخه هدف")).toBeEnabled();

    await selectRestoreVersionByPrefix(restoreForm, "v1.0");
    await restoreForm.getByLabel("دلیل بازیابی نسخه").fill(liveConfig.restoreReason);

    const restoreButton = restoreForm.getByRole("button", { name: "بازیابی نسخه" });
    await expect(restoreButton).toBeEnabled();
    await restoreButton.click();

    await expect(page.getByText("درخواست بازیابی نسخه برای ERPNext ارسال شد.")).toBeVisible({ timeout: 30_000 });
    await expectCurrentVersion(page, "v1.0", liveConfig.version1FileName);
    await expectVersionNotCurrent(page, "v2.0", liveConfig.version2FileName);
  });
});

async function expectUploadSuccess(page: Page) {
  await expect(page.getByText(/نسخه .*برای ERPNext ارسال شد/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("فایلی انتخاب نشده است")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "تاریخچه نسخه‌ها" })).toBeVisible();
}

async function expectCurrentVersion(page: Page, versionLabel: string, fileName: string) {
  const row = versionRow(page, versionLabel, fileName);

  await expect(row).toBeVisible({ timeout: 45_000 });
  await expect(row.getByText("جاری", { exact: true })).toBeVisible({ timeout: 45_000 });
}

async function expectVersionNotCurrent(page: Page, versionLabel: string, fileName: string) {
  const row = versionRow(page, versionLabel, fileName);

  await expect(row).toBeVisible({ timeout: 45_000 });
  await expect(row.getByText("جاری", { exact: true })).toHaveCount(0, { timeout: 45_000 });
}

function versionRow(page: Page, versionLabel: string, fileName: string) {
  return page.getByRole("table").first().locator("tbody tr", { hasText: versionLabel }).filter({ hasText: fileName });
}

async function selectRestoreVersionByPrefix(restoreForm: Locator, versionLabel: string) {
  const option = restoreForm.getByLabel("نسخه هدف").locator("option").filter({ hasText: versionLabel }).first();
  const value = await option.getAttribute("value");

  expect(value, `Expected restore option for ${versionLabel}`).toBeTruthy();
  await restoreForm.getByLabel("نسخه هدف").selectOption(value!);
}

function resolveErpnextDocumentVersionRestoreConfig(env: NodeJS.ProcessEnv): ErpnextDocumentVersionRestoreConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_VERSION_RESTORE !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_VERSION_RESTORE=1 to run the live ERPNext document version restore smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document version restore env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
  const documentTitle = env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Version Restore Smoke ${runId}`;

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle,
    version1FileName: env.PKSP_E2E_VERSION_1_FILE_NAME?.trim() || `v1-restore-${runId}.png`,
    version2FileName: env.PKSP_E2E_VERSION_2_FILE_NAME?.trim() || `v2-restore-${runId}.png`,
    version1Comment: env.PKSP_E2E_VERSION_1_COMMENT?.trim() || "نسخه اول برای آزمون بازیابی",
    version2Comment: env.PKSP_E2E_VERSION_2_COMMENT?.trim() || "نسخه دوم برای آزمون بازیابی",
    restoreReason: env.PKSP_E2E_RESTORE_REASON?.trim() || "بازگشت به نسخه پایدار اولیه برای آزمون دودی",
  };
}

function minimalPngBuffer() {
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
    "base64",
  );
}

async function writeMinimalPngFile(path: string) {
  await writeFile(path, minimalPngBuffer());
  return path;
}
