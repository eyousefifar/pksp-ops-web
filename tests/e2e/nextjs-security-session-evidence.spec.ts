import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const forbiddenEnvNames = ["FRAPPE_API_KEY", "FRAPPE_API_SECRET", "AUTH_SESSION_SECRET"];

function forbiddenTokens() {
  return [
    ...forbiddenEnvNames,
    process.env.FRAPPE_API_KEY,
    process.env.FRAPPE_API_SECRET,
    process.env.AUTH_SESSION_SECRET,
  ].filter((value): value is string => Boolean(value && value.length >= 8));
}

function expectNoSecretLeak(text: string) {
  for (const token of forbiddenTokens()) {
    expect(text).not.toContain(token);
  }
}

function headersAsText(headers: Record<string, string>) {
  return Object.entries(headers)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

test.describe("Next.js security session evidence", () => {
  test("7.1 unauthenticated protected document routes redirect to login", async ({ page }, testInfo) => {
    await page.context().clearCookies();

    await page.goto("/documents");
    await expect(page).toHaveURL(/\/login\?next=%2Fdocuments/);
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    expectNoSecretLeak(bodyText);

    await page.screenshot({
      fullPage: true,
      path: `${testInfo.outputDir}/7.1-unauthenticated-documents-redirect.png`,
    });
  });

  test("7.2 protected document BFF endpoints reject requests without a session cookie", async ({ request }, testInfo) => {
    const endpoints = [
      "/api/documents/DOC-0008/download?version=v1.2",
      "/api/documents/DOC-0008/preview?version=v1.2",
      "/api/documents/export?format=csv&names=DOC-0008",
    ];

    const results = [];

    for (const endpoint of endpoints) {
      const response = await request.get(endpoint);
      const body = await response.text();
      const headers = response.headers();

      expect([401, 403]).toContain(response.status());
      expectNoSecretLeak(body);
      expectNoSecretLeak(headersAsText(headers));

      results.push({
        endpoint,
        status: response.status(),
        body,
      });
    }

    const apiResultsPath = testInfo.outputPath("7.2-unauthenticated-api-results.json");
    await writeFile(apiResultsPath, JSON.stringify(results, null, 2));
    await testInfo.attach("7.2-unauthenticated-api-results.json", {
      path: apiResultsPath,
      contentType: "application/json",
    });
  });

  test("7.10 browser-visible content and responses do not expose Frappe credentials", async ({
    page,
    request,
  }, testInfo) => {
    const checkedResponses: Array<{ url: string; status: number; contentType: string }> = [];

    page.on("response", async (response) => {
      const url = response.url();
      if (!url.startsWith(testInfo.project.use.baseURL as string)) {
        return;
      }

      const headers = response.headers();
      expectNoSecretLeak(headersAsText(headers));

      const contentType = headers["content-type"] ?? "";
      if (/(text|json|javascript)/i.test(contentType)) {
        const body = await response.text().catch(() => "");
        expectNoSecretLeak(body);
      }

      checkedResponses.push({ url, status: response.status(), contentType });
    });

    await page.context().clearCookies();
    await page.goto("/login?next=%2Fdocuments");
    await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();

    const sessionResponse = await request.get("/api/auth/session");
    expect(sessionResponse.ok()).toBeTruthy();
    const sessionBody = await sessionResponse.text();
    expectNoSecretLeak(sessionBody);
    expectNoSecretLeak(headersAsText(sessionResponse.headers()));

    const pageText = await page.locator("body").innerText();
    expectNoSecretLeak(pageText);

    const exposedWindowKeys = await page.evaluate(() => {
      return Object.keys(window).filter((key) => /FRAPPE|AUTH_SESSION|API_SECRET|API_KEY/i.test(key));
    });
    expect(exposedWindowKeys).toEqual([]);

    const browserAuditPath = testInfo.outputPath("7.10-browser-response-audit.json");
    await writeFile(browserAuditPath, JSON.stringify({ checkedResponses, exposedWindowKeys }, null, 2));
    await testInfo.attach("7.10-browser-response-audit.json", {
      path: browserAuditPath,
      contentType: "application/json",
    });

    await page.screenshot({
      fullPage: true,
      path: `${testInfo.outputDir}/7.10-login-no-secret-leak.png`,
    });
  });
});
