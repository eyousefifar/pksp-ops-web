import { expect, test } from "@playwright/test";
import { skipWhenFixtureModeIsUnsafe } from "./fixture-mode";

test.describe("documents fixture smoke", () => {
  skipWhenFixtureModeIsUnsafe();

  test("documents list renders in RTL with no console errors or overflow on desktop", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
    await expect(page.getByText("داده نمونه").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "مدیریت نماها" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "قالب‌های فرم مستند" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت طبقه‌بندی‌ها" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت پوشه‌ها" })).toHaveCount(0);

    const overflow = await page.evaluate(() => {
      const bodyWidth = document.body.scrollWidth;
      const viewportWidth = window.innerWidth;
      return bodyWidth > viewportWidth;
    });
    expect(overflow).toBe(false);
    expect(consoleErrors).toHaveLength(0);
  });

  test("documents list renders in RTL with no console errors or overflow on mobile", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/documents");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "مستندات", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "مدیریت نماها" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "قالب‌های فرم مستند" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت طبقه‌بندی‌ها" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مدیریت پوشه‌ها" })).toHaveCount(0);

    const overflow = await page.evaluate(() => {
      const bodyWidth = document.body.scrollWidth;
      const viewportWidth = window.innerWidth;
      return bodyWidth > viewportWidth;
    });
    expect(overflow).toBe(false);
    expect(consoleErrors).toHaveLength(0);
  });

  test("document detail renders in RTL with no console errors or overflow on desktop", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();
    await expect(page.getByText("داده نمونه").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "پردازش OCR" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مهر دیجیتال بایگانی" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "ویرایش همزمان" })).toHaveCount(0);

    const overflow = await page.evaluate(() => {
      const bodyWidth = document.body.scrollWidth;
      const viewportWidth = window.innerWidth;
      return bodyWidth > viewportWidth;
    });
    expect(overflow).toBe(false);
    expect(consoleErrors).toHaveLength(0);
  });

  test("document detail renders in RTL with no console errors or overflow on mobile", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/documents/DOC-0008");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "صورتجلسه کمیته خرید" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "پردازش OCR" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "مهر دیجیتال بایگانی" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "ویرایش همزمان" })).toHaveCount(0);

    const overflow = await page.evaluate(() => {
      const bodyWidth = document.body.scrollWidth;
      const viewportWidth = window.innerWidth;
      return bodyWidth > viewportWidth;
    });
    expect(overflow).toBe(false);
    expect(consoleErrors).toHaveLength(0);
  });
});
