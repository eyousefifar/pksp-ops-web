import { writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

type LiveDocumentsUploadConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentName: string;
      fileName: string;
      comment: string;
      refreshTimeoutMs: number;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD", "PKSP_E2E_DOCUMENT_NAME"] as const;

const liveConfig = resolveLiveDocumentsUploadConfig(process.env);

test.describe("live ERPNext documents upload smoke", () => {
  test("logs in, uploads a version, and sees refreshed version history", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Live upload smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    test.setTimeout(Math.max(60_000, liveConfig.refreshTimeoutMs + 30_000));

    await page.goto(`/login?next=${encodeURIComponent(`/documents/${liveConfig.documentName}`)}`);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await expect(page.getByLabel("ایمیل")).toBeEnabled();
    await expect(page.getByLabel("رمز عبور")).toBeEnabled();

    await page.getByLabel("ایمیل").fill(liveConfig.user);
    await page.getByLabel("رمز عبور").fill(liveConfig.password);
    await Promise.all([
      page.waitForURL(`**/documents/${liveConfig.documentName}`, { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText(liveConfig.documentName).first()).toBeVisible();
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    const uploadButton = page.getByRole("button", { name: /بارگذاری نسخه/ });
    await expect(uploadButton).toBeEnabled();

    await page.locator('input[name="file"]').setInputFiles(await writeMinimalPngFile(testInfo.outputPath(liveConfig.fileName)));
    await expect(page.getByText(liveConfig.fileName)).toBeVisible();
    await page.getByLabel("توضیح نسخه").fill(liveConfig.comment);

    await uploadButton.click();

    // Wait for success message with polling for reliability against ERPNext latency
    await expect
      .poll(
        async () => {
          const text = await page.getByText(/نسخه .*برای ERPNext ارسال شد/).isVisible();
          return text;
        },
        { message: "Waiting for upload success message", timeout: 30_000 },
      )
      .toBe(true);

    await expect(page.getByText("فایلی انتخاب نشده است")).toBeVisible();
    await expect(page.getByRole("heading", { name: "تاریخچه نسخه‌ها" })).toBeVisible();

    await expect(page.getByRole("table").getByText(liveConfig.fileName, { exact: true })).toBeVisible({
      timeout: liveConfig.refreshTimeoutMs,
    });
  });
});

function resolveLiveDocumentsUploadConfig(env: NodeJS.ProcessEnv): LiveDocumentsUploadConfig {
  if (env.PKSP_LIVE_DOCUMENTS_UPLOAD !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_LIVE_DOCUMENTS_UPLOAD=1 to run the mutating live Documents upload smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live Documents upload env: ${missing.join(", ")}`,
    };
  }

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentName: env.PKSP_E2E_DOCUMENT_NAME!.trim(),
    fileName: liveUploadFileName(env),
    comment: env.PKSP_E2E_UPLOAD_COMMENT?.trim() || "آزمون زنده بارگذاری نسخه از Next.js",
    refreshTimeoutMs: positiveNumberOrDefault(env.PKSP_E2E_UPLOAD_REFRESH_TIMEOUT_MS, 45_000),
  };
}

function liveUploadFileName(env: NodeJS.ProcessEnv) {
  if (env.PKSP_E2E_UPLOAD_FILE_NAME?.trim()) {
    return env.PKSP_E2E_UPLOAD_FILE_NAME.trim();
  }

  const runId = (env.PKSP_E2E_UPLOAD_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
  return `pksp-live-upload-${runId}.png`;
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
