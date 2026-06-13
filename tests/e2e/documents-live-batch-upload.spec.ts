import { writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

type LiveDocumentsBatchUploadConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      titlePrefix: string;
      fileCount: number;
      refreshTimeoutMs: number;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveLiveDocumentsBatchUploadConfig(process.env);

test.describe("live ERPNext documents batch upload smoke", () => {
  test("logs in, batch uploads files, and sees success report", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Live batch upload smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    await page.goto(`/login?next=${encodeURIComponent("/documents")}`);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await expect(page.getByLabel("ایمیل")).toBeEnabled();
    await expect(page.getByLabel("رمز عبور")).toBeEnabled();

    await page.getByLabel("ایمیل").fill(liveConfig.user);
    await page.getByLabel("رمز عبور").fill(liveConfig.password);
    await Promise.all([
      page.waitForURL("**/documents", { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    // Verify batch upload form is enabled
    const batchUploadHeading = page.getByRole("heading", { name: "ورود گروهی اسکن‌ها" });
    await expect(batchUploadHeading).toBeVisible();
    const batchUpload = page.locator('section[aria-labelledby="documents-batch-upload-title"]');

    // Fill batch metadata
    await batchUpload.getByLabel("پیشوند عنوان").fill(liveConfig.titlePrefix);
    await batchUpload.getByLabel("دسته").selectOption("meeting");
    await batchUpload.getByLabel("مالک").fill(liveConfig.user);
    await batchUpload.getByLabel("واحد").fill("آزمون E2E");
    await batchUpload.getByLabel("پوشه").fill("/e2e-smoke-batch");
    await batchUpload.getByLabel("طبقه‌بندی").fill("smoke-test-batch");
    await batchUpload.getByLabel("برچسب‌ها").fill("e2e, smoke, batch");
    await batchUpload.getByLabel("توضیح").fill("اسکن‌های گروهی آزمون زنده");
    await batchUpload.getByLabel("دلیل ورود گروهی").fill("آزمون زنده ورود گروهی از Next.js");

    // Attach multiple files
    const files = await Promise.all(
      Array.from({ length: liveConfig.fileCount }, (_, i) =>
        writeMinimalPngFile(testInfo.outputPath(`pksp-live-batch-${liveConfig.titlePrefix}-${i + 1}.png`)),
      ),
    );

    await batchUpload.locator('input[name="files"]').setInputFiles(files);

    const selectedLabel = batchUpload.getByText(/[۰-۹0-9]+ فایل انتخاب شده/);
    await expect(selectedLabel).toBeVisible();

    await batchUpload.getByRole("button", { name: "ثبت ورود گروهی" }).click();

    // Wait for success message with polling for reliability
    await expect
      .poll(
        async () => {
          const text = await batchUpload.getByText(/ورود گروهی برای ERPNext ارسال شد/).isVisible();
          return text;
        },
        { message: "Waiting for batch upload success message", timeout: liveConfig.refreshTimeoutMs },
      )
      .toBe(true);

    // Verify accepted count matches uploaded files
    const localizedFileCount = new Intl.NumberFormat("fa-IR").format(liveConfig.fileCount);
    await expect(batchUpload.getByText(new RegExp(`${localizedFileCount} پذیرفته`))).toBeVisible();
    await expect(batchUpload.getByText(/۰ ناموفق/)).toBeVisible();
  });
});

function resolveLiveDocumentsBatchUploadConfig(env: NodeJS.ProcessEnv): LiveDocumentsBatchUploadConfig {
  if (env.PKSP_LIVE_DOCUMENTS_BATCH_UPLOAD !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_LIVE_DOCUMENTS_BATCH_UPLOAD=1 to run the mutating live Documents batch upload smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live Documents batch upload env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    titlePrefix: env.PKSP_E2E_BATCH_TITLE_PREFIX?.trim() || `E2E-Batch-${runId}`,
    fileCount: Math.min(Math.max(Number(env.PKSP_E2E_BATCH_FILE_COUNT) || 2, 1), 5),
    refreshTimeoutMs: positiveNumberOrDefault(env.PKSP_E2E_BATCH_REFRESH_TIMEOUT_MS, 60_000),
  };
}

function positiveNumberOrDefault(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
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
