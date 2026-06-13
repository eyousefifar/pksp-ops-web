import { expect, test } from "@playwright/test";

const crmPages = [
  { path: "/crm/leads", heading: "سرنخ‌ها" },
  { path: "/crm/opportunities", heading: "فرصت‌ها" },
  { path: "/crm/customers", heading: "مشتریان" },
  { path: "/crm/contacts", heading: "تماس‌ها" },
  { path: "/crm/pipeline", heading: "پایپ‌لاین" },
];

test.describe("CRM fixture smoke", () => {
  test("authenticated CRM pages render in RTL with no console errors or overflow", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    // Log in so data fetching works
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
    await page.getByLabel("ایمیل").fill("pksp.e2e@example.com");
    await page.getByLabel("رمز عبور").fill("pksp-e2e-local-password");
    await Promise.all([
      page.waitForURL("**/", { timeout: 30_000 }),
      page.getByRole("button", { name: "ورود" }).click(),
    ]);

    for (const { path, heading } of crmPages) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();

      const overflow = await page.evaluate(() => {
        const bodyWidth = document.body.scrollWidth;
        const viewportWidth = window.innerWidth;
        return bodyWidth > viewportWidth;
      });
      expect(overflow).toBe(false);
    }

    expect(consoleErrors).toHaveLength(0);
  });
});
