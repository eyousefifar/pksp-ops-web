import { expect, type Page, test } from "@playwright/test";

type MetadataEditValues = {
  category: string;
  classification: string;
  department: string;
  description: string;
  folder: string;
  impactNote: string;
  owner: string;
  project: string;
  relatedRecord: string;
  tagsDisplay: string;
  tagsInput: string;
  title: string;
};

type ErpnextDocumentMetadataEditConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      create: MetadataEditValues;
      edit: MetadataEditValues;
      enabled: true;
      password: string;
      user: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentMetadataEditConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext document metadata edit smoke", () => {
  test("logs in, creates a live document, edits metadata fields, and verifies the refreshed detail view", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext document metadata edit smoke runs only once on Chromium.");

    if (!liveConfig.enabled) {
      test.skip(true, liveConfig.reason);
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

    await fillDocumentMetadataForm(page, liveConfig.create);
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
    await expect(page.getByRole("heading", { name: liveConfig.create.title })).toBeVisible();

    const metadataForm = page.getByRole("form", { name: "ویرایش فراداده" });
    await expect(metadataForm).toBeVisible();
    await expect(metadataForm.getByRole("button", { name: "ثبت تغییرات فراداده" })).toBeEnabled();

    await fillDocumentMetadataForm(metadataForm, liveConfig.edit);
    await metadataForm.getByRole("button", { name: "ثبت تغییرات فراداده" }).click();

    await expect(page.getByRole("heading", { name: liveConfig.edit.title })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    await expectMetadataFormValues(page, liveConfig.edit);
    await expectMetadataDefinition(page, "پوشه", liveConfig.edit.folder);
    await expectMetadataDefinition(page, "طبقه‌بندی", liveConfig.edit.classification);
    await expectMetadataDefinition(page, "واحد", liveConfig.edit.department);
    await expectMetadataDefinition(page, "پروژه", liveConfig.edit.project || "بدون پروژه");
    await expectMetadataDefinition(page, "مالک", liveConfig.edit.owner);
    await expectMetadataDefinition(page, "رکورد مرتبط", liveConfig.edit.relatedRecord);
    await expectMetadataDefinition(page, "یادداشت اثر", liveConfig.edit.impactNote);
    await expect(page.locator("p", { hasText: liveConfig.edit.description })).toBeVisible();
    await expect(page.locator("span", { hasText: "metadata-edited" })).toBeVisible();

    await expect(page.getByRole("form", { name: "کنترل بایگانی" })).toBeVisible();
    await expect(page.getByRole("form", { name: "کنترل وضعیت نهایی" })).toBeVisible();
  });
});

async function fillDocumentMetadataForm(scope: Page | ReturnType<Page["getByRole"]>, values: MetadataEditValues) {
  await scope.getByLabel("عنوان").fill(values.title);
  await scope.getByLabel("دسته").selectOption(values.category);
  await scope.getByLabel("مالک").fill(values.owner);
  await scope.getByLabel("واحد").fill(values.department);
  await scope.getByLabel("پوشه").fill(values.folder);
  await scope.getByLabel("طبقه‌بندی").fill(values.classification);
  await scope.getByLabel("پروژه").fill(values.project);
  await scope.getByLabel("رکورد مرتبط").fill(values.relatedRecord);
  await scope.getByLabel("برچسب‌ها").fill(values.tagsInput);
  await scope.getByLabel("توضیح").fill(values.description);
  await scope.getByLabel("یادداشت اثر").fill(values.impactNote);
}

async function expectMetadataFormValues(page: Page, values: MetadataEditValues) {
  const metadataForm = page.getByRole("form", { name: "ویرایش فراداده" });

  await expect(metadataForm.getByLabel("عنوان")).toHaveValue(values.title);
  await expect(metadataForm.getByLabel("دسته")).toHaveValue(values.category);
  await expect(metadataForm.getByLabel("مالک")).toHaveValue(values.owner);
  await expect(metadataForm.getByLabel("واحد")).toHaveValue(values.department);
  await expect(metadataForm.getByLabel("پوشه")).toHaveValue(values.folder);
  await expect(metadataForm.getByLabel("طبقه‌بندی")).toHaveValue(values.classification);
  await expect(metadataForm.getByLabel("پروژه")).toHaveValue(values.project);
  await expect(metadataForm.getByLabel("رکورد مرتبط")).toHaveValue(values.relatedRecord);
  await expect(metadataForm.getByLabel("برچسب‌ها")).toHaveValue(values.tagsDisplay);
  await expect(metadataForm.getByLabel("توضیح")).toHaveValue(values.description);
  await expect(metadataForm.getByLabel("یادداشت اثر")).toHaveValue(values.impactNote);
}

async function expectMetadataDefinition(page: Page, label: string, value: string) {
  const definition = page.locator(
    `xpath=//section[.//h2[normalize-space(.)='فراداده']]//dt[normalize-space(.)=${xpathText(label)}]/following-sibling::dd[1]`,
  );

  await expect(definition).toHaveText(value);
}

function resolveErpnextDocumentMetadataEditConfig(env: NodeJS.ProcessEnv): ErpnextDocumentMetadataEditConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENT_METADATA_EDIT !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENT_METADATA_EDIT=1 to run the live ERPNext document metadata edit smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live document metadata edit env: ${missing.join(", ")}`,
    };
  }

  const runId = (env.PKSP_E2E_RUN_ID || new Date().toISOString()).replace(/[^A-Za-z0-9_-]/g, "-");
  const owner = env.PKSP_E2E_OWNER?.trim() || env.PKSP_E2E_USER!.trim();
  const project = env.PKSP_E2E_PROJECT?.trim() || "";

  return {
    create: {
      category: "meeting",
      classification: `smoke-${runId}`,
      department: `واحد آزمون ${runId}`,
      description: `این مستند در آزمون زنده ویرایش فراداده ساخته شده است. شناسه ${runId}`,
      folder: `/e2e-metadata-${runId}`,
      impactNote: `اثر اولیه آزمون ${runId}`,
      owner,
      project,
      relatedRecord: `REL-META-${runId}`,
      tagsDisplay: "e2e، smoke، metadata",
      tagsInput: "e2e, smoke, metadata",
      title: env.PKSP_E2E_DOCUMENT_TITLE?.trim() || `سند آزمون فراداده ${runId}`,
    },
    edit: {
      category: "technical",
      classification: `smoke-edited-${runId}`,
      department: `واحد ویرایش ${runId}`,
      description: `این مستند پس از ایجاد از فرم فارسی ویرایش فراداده به‌روزرسانی شد. شناسه ${runId}`,
      folder: `/e2e-metadata-edited-${runId}`,
      impactNote: `اثر ویرایش فراداده ${runId}`,
      owner,
      project,
      relatedRecord: `REL-META-EDIT-${runId}`,
      tagsDisplay: "e2e، smoke، metadata-edited",
      tagsInput: "e2e, smoke, metadata-edited",
      title: env.PKSP_E2E_EDITED_DOCUMENT_TITLE?.trim() || `سند ویرایش فراداده ${runId}`,
    },
    enabled: true,
    password: env.PKSP_E2E_PASSWORD!,
    user: env.PKSP_E2E_USER!.trim(),
  };
}

function xpathText(value: string) {
  if (!value.includes("'")) {
    return `'${value}'`;
  }

  return `concat(${value
    .split("'")
    .map((part) => `'${part}'`)
    .join(`, "'", `)})`;
}
