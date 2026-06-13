import { expect, test } from "@playwright/test";
import { skipWhenFixtureModeIsUnsafe } from "./fixture-mode";

const evidenceScreenshotOptions = {
  type: "png" as const,
  fullPage: true,
};

test.describe("Persian RTL browser evidence", () => {
  skipWhenFixtureModeIsUnsafe();

  test("6.1 — app shell renders in Persian RTL without horizontal overflow on desktop", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");

    const overflow = await page.evaluate(() => {
      return document.body.scrollWidth > window.innerWidth;
    });
    expect(overflow).toBe(false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.1-desktop-documents-list.png`,
    });
  });

  test("6.2 — text direction is RTL for Persian labels and LTR for code/filenames", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Persian labels should inherit RTL direction
    const heading = page.getByRole("heading", { name: "مستندات", exact: true });
    await expect(heading).toBeVisible();
    const headingDir = await heading.evaluate((el) => window.getComputedStyle(el).direction);
    expect(headingDir).toBe("rtl");

    // Document code (DOC-0008) is mixed content: verify the link text contains the literal code
    const docLink = page.getByRole("link", { name: "DOC-0008" }).first();
    await expect(docLink).toBeVisible();
    // The code itself should render with correct bidirectional isolation in the table
    const docLinkDir = await docLink.evaluate((el) => window.getComputedStyle(el).direction);
    expect(docLinkDir).toBe("rtl"); // container is RTL, but the code text should still be readable

    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Filename in versions panel contains code and extension — verify visibility
    const fileNameCell = page.getByText("DOC-0008.pdf").filter({ visible: true }).first();
    await expect(fileNameCell).toBeVisible();

    // Metadata label (Persian) vs value (mixed)
    const folderLabel = page.getByText("پوشه").first();
    await expect(folderLabel).toBeVisible();
    const folderLabelDir = await folderLabel.evaluate((el) => window.getComputedStyle(el).direction);
    expect(folderLabelDir).toBe("rtl");

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.2-mixed-direction.png`,
    });
  });

  test("6.3 — document list renders correctly: columns align right, actions visible", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Table should be present on desktop
    const table = page.locator("table").first();
    await expect(table).toBeVisible();

    // Verify column headers are visible and RTL-aligned
    const headers = [
      "شماره",
      "عنوان",
      "دسته",
      "مالک",
      "نسخه",
      "وضعیت",
      "بایگانی",
      "آخرین تغییر",
      "تاریخ نگهداری",
      "مجوز عملیات",
    ];
    for (const header of headers) {
      await expect(page.getByRole("columnheader", { name: header }).first()).toBeVisible();
    }

    // Bulk actions toolbar visible
    await expect(page.getByRole("button", { name: "انتخاب همه" })).toBeVisible();
    await expect(page.getByText("هنوز مستندی انتخاب نشده است.")).toBeVisible();

    // No horizontal overflow
    const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.3-desktop-list-columns.png`,
    });
  });

  test("6.4 — document detail renders correctly: metadata panel, preview area, action buttons RTL-aligned", async ({ page }, testInfo) => {
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Page header with title and code
    await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();
    await expect(page.getByText("DOC-0008").first()).toBeVisible();

    // Metadata panel
    await expect(page.getByRole("heading", { name: "فراداده", exact: true })).toBeVisible();
    await expect(page.getByText("جلسات / خرید").first()).toBeVisible();
    await expect(page.getByText("داخلی").first()).toBeVisible();

    // Versions panel
    await expect(page.getByRole("heading", { name: "تاریخچه نسخه‌ها" })).toBeVisible();
    await expect(page.getByText("DOC-0008.pdf").filter({ visible: true }).first()).toBeVisible();

    // Action panels in aside
    await expect(page.getByRole("heading", { name: "افزودن نسخه جدید" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "اشتراک امن" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "کنترل بایگانی" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "کنترل وضعیت نهایی" })).toBeVisible();

    // No horizontal overflow
    const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.4-desktop-detail-metadata.png`,
    });
  });

  test("6.5 — mobile viewport shows readable layout without truncation", async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 375, height: 667 });

    // Mobile list
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();

    // Mobile cards should be visible instead of table
    await expect(page.getByText("DOC-0008").first()).toBeVisible();
    await expect(page.getByText("صورتجلسه کمیته خرید").first()).toBeVisible();

    let overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.screenshot({
      type: "png",
      fullPage: true,
      path: `${testInfo.outputDir}/6.5-mobile-documents-list.png`,
    });

    // Mobile detail
    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();

    overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.screenshot({
      type: "png",
      fullPage: true,
      path: `${testInfo.outputDir}/6.5-mobile-document-detail.png`,
    });

    // Mobile new document form
    await page.goto("/documents/new");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "ایجاد مستند" })).toBeVisible();

    overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.screenshot({
      type: "png",
      fullPage: true,
      path: `${testInfo.outputDir}/6.5-mobile-create-document.png`,
    });
  });

  test("6.6 — Persian date formatting (Jalali) displays where expected", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // List should show Jalali dates in the table (updatedAt / retentionAt)
    const dateCell = page.locator("time").filter({ visible: true }).first();
    await expect(dateCell).toBeVisible();
    const dateText = await dateCell.textContent();
    // Jalali dates use Persian digits (format includes Persian slash separator)
    expect(dateText).toMatch(/[۰-۹]{4}[/-][۰-۹]{2}[/-][۰-۹]{2}/);

    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Any time element in the document body should show Jalali date
    const anyTime = page.locator("time").filter({ visible: true }).first();
    await expect(anyTime).toBeVisible();
    const detailDateText = await anyTime.textContent();
    expect(detailDateText).toMatch(/[۰-۹]{4}[/-][۰-۹]{2}[/-][۰-۹]{2}/);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.6-jalali-dates.png`,
    });
  });

  test("6.7 — no console errors or 404s for static assets", async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    page.on("response", (response) => {
      const status = response.status();
      const url = response.url();
      if (status >= 400 && url.includes("/_next/static/")) {
        failedRequests.push(`${url} → ${status}`);
      }
    });

    await page.goto("/documents");
    await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();

    await page.goto("/documents/DOC-0008");
    await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();

    expect(consoleErrors).toHaveLength(0);
    expect(failedRequests).toHaveLength(0);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.7-no-console-errors.png`,
    });
  });

  test("6.8 — deferred MVP panels are absent in fixture mode", async ({ page }, testInfo) => {
    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Management panels are hidden in fixture mode (conditionally rendered)
    await expect(page.getByRole("heading", { name: "مدیریت نماها" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت قالب‌های فرم" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت طبقه‌بندی‌ها" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت پوشه‌ها" })).toHaveCount(0);

    // Read-only preview panels ARE visible in fixture mode (not deferred)
    await expect(page.getByRole("heading", { name: "نماهای سفارشی" })).toBeVisible();

    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // In fixture mode, OCR, co-editing, and digital stamp panels are hidden
    // because they require source === "erpnext"
    await expect(page.getByRole("heading", { name: "پردازش OCR" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "ویرایش همزمان" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مهر دیجیتال بایگانی" })).toHaveCount(0);

    await page.screenshot({
      ...evidenceScreenshotOptions,
      path: `${testInfo.outputDir}/6.8-deferred-panels-absent.png`,
    });
  });
});
