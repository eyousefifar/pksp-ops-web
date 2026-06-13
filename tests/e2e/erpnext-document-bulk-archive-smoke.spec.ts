import { expect, test } from "@playwright/test";

type ErpnextDocumentBulkArchiveConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
      documentTitle1: string;
      documentTitle2: string;
      bulkReason: string;
      retentionAt: string;
      runId: string;
      folder: string;
      classification: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentBulkArchiveConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document bulk archive smoke", () => {
  test("logs in, creates two documents, applies bulk archive state, and verifies refreshed detail views", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document bulk archive smoke runs only once on Chromium.");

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
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    const row1 = documentTableRow(page, docName1);
    const row2 = documentTableRow(page, docName2);
    await expect(row1).toBeVisible();
    await expect(row2).toBeVisible();
    await expect(row1.getByText(liveConfig.documentTitle1)).toBeVisible();
    await expect(row2.getByText(liveConfig.documentTitle2)).toBeVisible();

    await row1.getByLabel(`انتخاب مستند ${docName1}`).check();
    await row2.getByLabel(`انتخاب مستند ${docName2}`).check();

    const archiveForm = page.getByRole("form", { name: "قرارداد بایگانی گروهی" });
    await expect(archiveForm).toBeVisible();
    await expect(archiveForm.getByLabel("وضعیت گروهی")).toBeEnabled();
    await expect(archiveForm.getByLabel("تاریخ نگهداری گروهی")).toBeEnabled();
    await expect(archiveForm.getByLabel("دلیل بایگانی گروهی")).toBeEnabled();

    await archiveForm.getByLabel("وضعیت گروهی").selectOption("inactive");
    await archiveForm.getByLabel("تاریخ نگهداری گروهی").fill(liveConfig.retentionAt);
    await archiveForm.getByLabel("دلیل بایگانی گروهی").fill(liveConfig.bulkReason);
    await archiveForm.getByRole("button", { name: "بایگانی گروهی" }).click();

    await expect(
      archiveForm.locator("p", { hasText: "تغییر وضعیت بایگانی گروهی برای ERPNext ارسال شد." }),
    ).toBeVisible({ timeout: 30_000 });

    await expectDocumentArchived(page, docName1, liveConfig.documentTitle1);
    await expectDocumentArchived(page, docName2, liveConfig.documentTitle2);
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
  await page.getByLabel("واحد").fill(`واحد آزمون بایگانی گروهی ${runId}`);
  await page.getByLabel("پوشه").fill(folder);
  await page.getByLabel("طبقه‌بندی").fill(classification);
  await page.getByLabel("رکورد مرتبط").fill(`REL-BULK-ARCHIVE-${runId}`);
  await page.getByLabel("برچسب‌ها").fill("e2e, bulk-archive");
  await page.getByLabel("توضیح").fill(`این مستند در آزمون دودی بایگانی گروهی ساخته شده است. شناسه ${runId}`);
  await page.getByLabel("یادداشت اثر").fill(`اثر آزمون بایگانی گروهی ${runId}`);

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

async function expectDocumentArchived(page: import("@playwright/test").Page, documentName: string, title: string) {
  await page.goto(`/documents/${documentName}`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("بایگانی", { exact: true }).first()).toBeVisible();
}

function documentTableRow(page: import("@playwright/test").Page, documentName: string) {
  return page.getByRole("row", { name: new RegExp(`انتخاب مستند ${documentName}\\b`) });
}

function resolveErpnextDocumentBulkArchiveConfig(env: NodeJS.ProcessEnv): ErpnextDocumentBulkArchiveConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_BULK_ARCHIVE !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_BULK_ARCHIVE=1 to run the live ERPNext document bulk archive smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document bulk archive env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle1: env.PKSP_E2E_BULK_ARCHIVE_DOCUMENT_TITLE_1?.trim() || `سند بایگانی گروهی ۱ ${runId}`,
    documentTitle2: env.PKSP_E2E_BULK_ARCHIVE_DOCUMENT_TITLE_2?.trim() || `سند بایگانی گروهی ۲ ${runId}`,
    bulkReason: env.PKSP_E2E_BULK_ARCHIVE_REASON?.trim() || "آزمون دودی تغییر گروهی وضعیت بایگانی",
    retentionAt: env.PKSP_E2E_BULK_ARCHIVE_RETENTION_AT?.trim() || "2031-06-02",
    runId,
    folder: `/e2e-bulk-archive-${runId}`,
    classification: `smoke-bulk-archive-${runId}`,
  };
}
