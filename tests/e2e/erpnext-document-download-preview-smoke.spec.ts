import { writeFile } from "node:fs/promises";
import { expect, type APIRequestContext, test } from "@playwright/test";

type ErpnextDocumentDownloadPreviewConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle: string;
      fileName: string;
      versionComment: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentDownloadPreviewConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document download and preview smoke", () => {
  test("logs in, creates a document, uploads a version, and verifies download and preview proxy endpoints", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document download/preview smoke runs only once on Chromium.");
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
    await page.getByLabel("واحد").fill("آزمون E2E دریافت و پیش‌نمایش");
    await page.getByLabel("پوشه").fill("/e2e-download-preview");
    await page.getByLabel("طبقه‌بندی").fill("smoke-test-download-preview");
    await page.getByLabel("رکورد مرتبط").fill("REL-DL-PREV-001");
    await page.getByLabel("برچسب‌ها").fill("e2e, smoke, download, preview");
    await page.getByLabel("توضیح").fill("این مستند در آزمون دودی زنده دریافت و پیش‌نمایش ساخته شده است.");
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

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();

    // 3. Upload a version
    const uploadButton = page.getByRole("button", { name: /بارگذاری نسخه/ });
    await expect(uploadButton).toBeEnabled();

    await page.locator('input[name="file"]').setInputFiles(await writeMinimalPngFile(testInfo.outputPath(liveConfig.fileName)));
    await expect(page.getByText(liveConfig.fileName)).toBeVisible();
    await page.getByLabel("توضیح نسخه").fill(liveConfig.versionComment);

    await uploadButton.click();

    // Hardened: poll for upload success to tolerate ERPNext latency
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

    const documentName = extractDocumentNameFromUrl(page.url());

    // 4. Verify the freshly uploaded version is blocked until ERPNext marks it clean.
    let versionRow = page
      .getByRole("table")
      .first()
      .locator("tbody tr", { hasText: liveConfig.fileName });
    await expect(versionRow).toBeVisible({ timeout: 45_000 });
    await expect(versionRow.getByText("جاری", { exact: true })).toBeVisible({ timeout: 45_000 });
    await expect(versionRow.getByText("اسکن نشده", { exact: true })).toBeVisible();
    await expect(versionRow.getByText("پیش‌نمایش تا تایید اسکن امنیتی فعال نیست", { exact: true })).toBeVisible();
    await expect(versionRow.getByText("دریافت تا تایید اسکن امنیتی فعال نیست", { exact: true })).toBeVisible();

    // Test setup: simulate the controlled scanner decision for this transient smoke version.
    await markUploadedVersionScanClean({
      request: page.request,
      config: liveConfig,
      documentName,
      fileName: liveConfig.fileName,
    });

    await page.reload();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle })).toBeVisible();

    versionRow = page
      .getByRole("table")
      .first()
      .locator("tbody tr", { hasText: liveConfig.fileName });
    await expect(versionRow).toBeVisible({ timeout: 45_000 });
    await expect(versionRow.getByText("تایید شده", { exact: true })).toBeVisible({ timeout: 45_000 });

    // 5. Verify preview and download links are visible after clean scan status.
    const downloadLink = versionRow.getByRole("link", { name: "دریافت فایل" });
    const previewLink = versionRow.getByRole("link", { name: "پیش‌نمایش" });

    await expect(downloadLink).toBeVisible({ timeout: 30_000 });
    await expect(previewLink).toBeVisible({ timeout: 30_000 });

    // 6. Verify hrefs are local proxy URLs
    const downloadHref = await downloadLink.getAttribute("href");
    const previewHref = await previewLink.getAttribute("href");

    expect(downloadHref).toMatch(/\/api\/documents\/DOC-[^/]+\/download/);
    expect(previewHref).toMatch(/\/api\/documents\/DOC-[^/]+\/preview/);

    // 7. Verify proxy endpoints return valid responses using authenticated request context
    const downloadResponse = await page.request.get(downloadHref!);
    expect(downloadResponse.ok()).toBe(true);
    const downloadBody = await downloadResponse.body();
    expect(downloadBody.length).toBeGreaterThan(0);
    expect(downloadBody.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");

    const previewResponse = await page.request.get(previewHref!);
    expect(previewResponse.ok()).toBe(true);
    const previewBody = await previewResponse.body();
    expect(previewBody.length).toBeGreaterThan(0);
    expect(previewBody.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");

    // Verify content-type headers are sensible for a PNG
    const downloadContentType = downloadResponse.headers()["content-type"] || "";
    const previewContentType = previewResponse.headers()["content-type"] || "";
    expect(downloadContentType).toMatch(/image\/png|application\/octet-stream/i);
    expect(previewContentType).toMatch(/image\/png|application\/octet-stream/i);
  });
});

function extractDocumentNameFromUrl(url: string) {
  const match = url.match(/\/documents\/(DOC-[0-9]+)/);
  const documentName = match ? match[1] : "";

  expect(documentName).toMatch(/^DOC-/);
  return documentName;
}

async function markUploadedVersionScanClean({
  request,
  config,
  documentName,
  fileName,
}: {
  request: APIRequestContext;
  config: Extract<ErpnextDocumentDownloadPreviewConfig, { enabled: true }>;
  documentName: string;
  fileName: string;
}) {
  const frappeBaseUrl = process.env.FRAPPE_BASE_URL!.replace(/\/$/, "");

  const loginResponse = await request.post(`${frappeBaseUrl}/api/method/login`, {
    data: {
      usr: config.user,
      pwd: config.password,
    },
  });
  expect(loginResponse.ok()).toBe(true);

  const documentResponse = await request.get(`${frappeBaseUrl}/api/method/frappe.client.get`, {
    params: {
      doctype: "PKSP Document",
      name: documentName,
    },
  });
  expect(documentResponse.ok()).toBe(true);

  const documentPayload = (await documentResponse.json()) as {
    message?: {
      versions?: Array<{
        name?: string;
        file_name?: string;
      }>;
    };
  };
  const version = documentPayload.message?.versions?.find((row) => row.file_name === fileName);

  expect(version?.name, `Expected uploaded version row for ${fileName}`).toBeTruthy();

  const cleanResponse = await request.post(`${frappeBaseUrl}/api/method/frappe.client.set_value`, {
    data: {
      doctype: "PKSP Document Version",
      name: version!.name,
      fieldname: "scan_status",
      value: "clean",
    },
  });
  expect(cleanResponse.ok()).toBe(true);
}

function resolveErpnextDocumentDownloadPreviewConfig(env: NodeJS.ProcessEnv): ErpnextDocumentDownloadPreviewConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_DOWNLOAD_PREVIEW !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_DOWNLOAD_PREVIEW=1 to run the live ERPNext document download/preview smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document download/preview env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle: env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `E2E Download Preview Smoke ${runId}`,
    fileName: env.PKSP_E2E_UPLOAD_FILE_NAME?.trim() || `pksp-dl-prev-${runId}.png`,
    versionComment: env.PKSP_E2E_UPLOAD_COMMENT?.trim() || "آزمون زنده دریافت و پیش‌نمایش نسخه از Next.js",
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
