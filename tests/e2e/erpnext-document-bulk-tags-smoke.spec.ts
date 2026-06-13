import { expect, test } from "@playwright/test";

type ErpnextDocumentBulkTagsConfig =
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
      bulkTag: string;
      bulkReason: string;
      runId: string;
      folder: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentBulkTagsConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document bulk tags smoke", () => {
  test("logs in, creates two documents, applies bulk tags, and verifies refreshed detail view", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document bulk tags smoke runs only once on Chromium.");

    if (!liveConfig.enabled) {
      test.skip(true, liveConfig.reason);
      return;
    }

    test.setTimeout(180_000);

    // Login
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

    // Create document 1
    const docName1 = await createDocument(page, {
      title: liveConfig.documentTitle1,
      user: liveConfig.user,
      runId: liveConfig.runId,
      folder: liveConfig.folder,
    });

    // Create document 2
    await page.goto("/documents/new");
    await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();
    const docName2 = await createDocument(page, {
      title: liveConfig.documentTitle2,
      user: liveConfig.user,
      runId: liveConfig.runId,
      folder: liveConfig.folder,
    });

    // Navigate to folder-filtered list
    await page.goto(`/documents?folder=${encodeURIComponent(liveConfig.folder)}`);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    // Both documents should be visible in the ERPNext table.
    const row1 = documentTableRow(page, docName1);
    const row2 = documentTableRow(page, docName2);
    await expect(row1).toBeVisible();
    await expect(row2).toBeVisible();
    await expect(row1.getByText(liveConfig.documentTitle1)).toBeVisible();
    await expect(row2.getByText(liveConfig.documentTitle2)).toBeVisible();

    await row1.getByLabel(`انتخاب مستند ${docName1}`).check();
    await row2.getByLabel(`انتخاب مستند ${docName2}`).check();

    // Fill and submit bulk tags form
    const tagsForm = page.getByRole("form", { name: "برچسب گروهی" });
    const tagsInput = tagsForm.getByLabel("برچسب‌ها", { exact: true });
    await expect(tagsForm).toBeVisible();
    await expect(tagsForm.getByLabel("نوع تغییر")).toBeEnabled();
    await expect(tagsInput).toBeEnabled();
    await expect(tagsForm.getByLabel("دلیل تغییر برچسب گروهی")).toBeEnabled();

    await tagsInput.fill(liveConfig.bulkTag);
    await tagsForm.getByLabel("دلیل تغییر برچسب گروهی").fill(liveConfig.bulkReason);
    await tagsForm.getByRole("button", { name: "ثبت برچسب گروهی" }).click();

    // Verify success message
    await expect(
      tagsForm.locator("p", { hasText: "تغییر برچسب گروهی برای ERPNext ارسال شد." }),
    ).toBeVisible({ timeout: 30_000 });

    // Navigate to first document detail and verify tag
    await page.getByRole("link", { name: docName1 }).first().click();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle1 })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
    await expect(page.locator("span", { hasText: liveConfig.bulkTag }).first()).toBeVisible();

    // Navigate back to list and verify second document also has the tag
    await page.goto(`/documents?folder=${encodeURIComponent(liveConfig.folder)}`);
    await page.getByRole("link", { name: docName2 }).first().click();
    await expect(page.getByRole("heading", { name: liveConfig.documentTitle2 })).toBeVisible({ timeout: 30_000 });
    await expect(page.locator("span", { hasText: liveConfig.bulkTag }).first()).toBeVisible();
  });
});

async function createDocument(
  page: import("@playwright/test").Page,
  {
    title,
    user,
    runId,
    folder,
  }: {
    title: string;
    user: string;
    runId: string;
    folder: string;
  },
): Promise<string> {
  await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();

  await page.getByLabel("عنوان").fill(title);
  await page.getByLabel("دسته").selectOption("meeting");
  await page.getByLabel("مالک").fill(user);
  await page.getByLabel("واحد").fill(`واحد آزمون برچسب گروهی ${runId}`);
  await page.getByLabel("پوشه").fill(folder);
  await page.getByLabel("طبقه‌بندی").fill(`smoke-bulk-tags-${runId}`);
  await page.getByLabel("رکورد مرتبط").fill(`REL-BULK-${runId}`);
  await page.getByLabel("برچسب‌ها").fill("e2e, smoke");
  await page.getByLabel("توضیح").fill(`این مستند در آزمون دودی برچسب گروهی ساخته شده است. شناسه ${runId}`);
  await page.getByLabel("یادداشت اثر").fill(`اثر آزمون برچسب گروهی ${runId}`);

  await page.getByRole("button", { name: "ثبت مستند" }).click();
  await expect(page.getByText("مستند جدید در ERPNext ایجاد شد.")).toBeVisible({ timeout: 30_000 });

  const viewLink = page.getByRole("link", { name: "مشاهده مستند ایجادشده" });
  await expect(viewLink).toBeVisible();

  await Promise.all([
    page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
    viewLink.click(),
  ]);

  const url = page.url();
  const match = url.match(/\/documents\/(DOC-[0-9]+)/);
  const docName = match ? match[1] : "";

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

  return docName;
}

function documentTableRow(page: import("@playwright/test").Page, documentName: string) {
  return page.getByRole("row", { name: new RegExp(`انتخاب مستند ${documentName}\\b`) });
}

function resolveErpnextDocumentBulkTagsConfig(env: NodeJS.ProcessEnv): ErpnextDocumentBulkTagsConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_BULK_TAGS !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_BULK_TAGS=1 to run the live ERPNext document bulk tags smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document bulk tags env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
    documentTitle1: env.PKSP_E2E_DOCUMENT_TITLE_1?.trim() || `سند برچسب گروهی ۱ ${runId}`,
    documentTitle2: env.PKSP_E2E_DOCUMENT_TITLE_2?.trim() || `سند برچسب گروهی ۲ ${runId}`,
    bulkTag: env.PKSP_E2E_BULK_TAG?.trim() || `bulk-smoke-tag-${runId}`,
    bulkReason: env.PKSP_E2E_BULK_REASON?.trim() || "آزمون دودی تغییر گروهی برچسب‌ها",
    runId,
    folder: `/e2e-bulk-tags-${runId}`,
  };
}
