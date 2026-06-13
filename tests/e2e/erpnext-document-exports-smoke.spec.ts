import { expect, test } from "@playwright/test";

type ErpnextDocumentExportsConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      runId: string;
      folder: string;
      classification: string;
      documentTitle1: string;
      documentTitle2: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentExportsConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document exports smoke", () => {
  test("logs in, creates documents, and verifies proxied CSV and package exports", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document exports smoke runs only once on Chromium.");

    if (!liveConfig.enabled) {
      test.skip(true, liveConfig.reason);
      return;
    }

    test.setTimeout(180_000);

    await page.goto(`/login?next=${encodeURIComponent("/documents/new")}`);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await page.getByLabel("ایمیل").fill(liveConfig.user);
    await page.getByLabel("رمز عبور").fill(liveConfig.password);
    await Promise.all([
      page.waitForURL("**/documents/new", { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    const docName1 = await createDocument(page, {
      title: liveConfig.documentTitle1,
      user: liveConfig.user,
      runId: liveConfig.runId,
      folder: liveConfig.folder,
      classification: liveConfig.classification,
    });

    await page.goto("/documents/new");
    const docName2 = await createDocument(page, {
      title: liveConfig.documentTitle2,
      user: liveConfig.user,
      runId: liveConfig.runId,
      folder: liveConfig.folder,
      classification: liveConfig.classification,
    });

    await page.goto(`/documents?folder=${encodeURIComponent(liveConfig.folder)}&classification=${encodeURIComponent(liveConfig.classification)}`);
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: docName1 })).toBeVisible();
    await expect(page.getByRole("link", { name: docName2 })).toBeVisible();

    const exportQuery = new URLSearchParams({
      folder: liveConfig.folder,
      classification: liveConfig.classification,
      names: `${docName1},${docName2}`,
    });

    const csvResponse = await page.request.get(`/api/documents/export?${exportQuery.toString()}`);
    expect(csvResponse.ok()).toBeTruthy();
    expect(csvResponse.headers()["content-disposition"]).toBe('attachment; filename="documents-export.csv"');
    const csvText = await csvResponse.text();
    expect(csvText).toContain("name,title,category,owner");
    expect(csvText).toContain(docName1);
    expect(csvText).toContain(docName2);
    expect(csvText).toContain(liveConfig.documentTitle1);
    expect(csvText).toContain(liveConfig.documentTitle2);
    expect(csvText).toContain(liveConfig.classification);

    exportQuery.set("format", "package");
    const packageResponse = await page.request.get(`/api/documents/export?${exportQuery.toString()}`);
    expect(packageResponse.ok()).toBeTruthy();
    expect(packageResponse.headers()["content-disposition"]).toBe('attachment; filename="documents-package.zip"');
    const packageBytes = await packageResponse.body();
    expect(packageBytes[0]).toBe(0x50);
    expect(packageBytes[1]).toBe(0x4b);
  });
});

async function createDocument(
  page: import("@playwright/test").Page,
  {
    title,
    user,
    runId,
    folder,
    classification,
  }: {
    title: string;
    user: string;
    runId: string;
    folder: string;
    classification: string;
  },
): Promise<string> {
  await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();

  await page.getByLabel("عنوان").fill(title);
  await page.getByLabel("دسته").selectOption("meeting");
  await page.getByLabel("مالک").fill(user);
  await page.getByLabel("واحد").fill(`واحد آزمون خروجی ${runId}`);
  await page.getByLabel("پوشه").fill(folder);
  await page.getByLabel("طبقه‌بندی").fill(classification);
  await page.getByLabel("رکورد مرتبط").fill(`REL-EXPORT-${runId}`);
  await page.getByLabel("برچسب‌ها").fill("e2e, export");
  await page.getByLabel("توضیح").fill(`این مستند در آزمون دودی خروجی ساخته شده است. شناسه ${runId}`);
  await page.getByLabel("یادداشت اثر").fill(`اثر آزمون خروجی ${runId}`);

  await page.getByRole("button", { name: "ثبت مستند" }).click();
  await expect(page.getByText("مستند جدید در ERPNext ایجاد شد.")).toBeVisible({ timeout: 30_000 });

  const viewLink = page.getByRole("link", { name: "مشاهده مستند ایجادشده" });
  await expect(viewLink).toBeVisible();

  await Promise.all([
    page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
    viewLink.click(),
  ]);

  const match = page.url().match(/\/documents\/(DOC-[0-9]+)/);
  const docName = match ? match[1] : "";
  expect(docName).toMatch(/^DOC-/);
  await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

  return docName;
}

function resolveErpnextDocumentExportsConfig(env: NodeJS.ProcessEnv): ErpnextDocumentExportsConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_EXPORTS !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_EXPORTS=1 to run the live ERPNext document exports smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document exports env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    runId,
    folder: `/e2e-exports-${runId}`,
    classification: `smoke-exports-${runId}`,
    documentTitle1: env.PKSP_E2E_EXPORT_DOCUMENT_TITLE_1?.trim() || `سند خروجی ۱ ${runId}`,
    documentTitle2: env.PKSP_E2E_EXPORT_DOCUMENT_TITLE_2?.trim() || `سند خروجی ۲ ${runId}`,
  };
}
