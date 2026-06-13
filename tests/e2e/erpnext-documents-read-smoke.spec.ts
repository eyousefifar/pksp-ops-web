import { expect, test, type Page } from "@playwright/test";

type ErpnextDocumentsReadConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      user: string;
      password: string;
    };

const requiredEnvNames = ["FRAPPE_BASE_URL", "AUTH_SESSION_SECRET", "PKSP_E2E_USER", "PKSP_E2E_PASSWORD"] as const;

const liveConfig = resolveErpnextDocumentsReadConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext documents read smoke", () => {
  test("logs in, lists live documents, and opens the first DOC- document", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext documents read smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    await page.goto(`/login?next=${encodeURIComponent("/documents")}`);

    if (!isDocumentsListPath(page.url())) {
      await expect(page.getByRole("heading", { name: "ورود به سامانه" })).toBeVisible();
      await expect(page.getByLabel("ایمیل")).toBeEnabled();
      await expect(page.getByLabel("رمز عبور")).toBeEnabled();

      await page.getByLabel("ایمیل").fill(liveConfig.user);
      await page.getByLabel("رمز عبور").fill(liveConfig.password);
      await page.getByRole("button", { name: "ورود" }).click();
    }

    await waitForDocumentsList(page);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Verify list page shows ERPNext source badge
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();

    // Find and click the first live DOC- document link with polling for list population
    const firstDocLink = page.getByRole("link", { name: /^DOC-/ }).first();
    await expect(firstDocLink).toBeVisible({ timeout: 15_000 });
    const docName = await firstDocLink.textContent();
    expect(docName).toMatch(/DOC-/);

    await Promise.all([
      page.waitForURL(/\/documents\/DOC-/, { timeout: 30_000 }),
      firstDocLink.click(),
    ]);

    // Verify detail page shows ERPNext source badge
    await expect(page.getByText("ERPNext", { exact: true }).first()).toBeVisible();
  });
});

async function waitForDocumentsList(page: Page) {
  // QA-009: login can either redirect an existing session immediately or after
  // form submit, so the smoke waits for the rendered list page signal.
  if (!isDocumentsListPath(page.url())) {
    await page.waitForURL((url) => url.pathname === "/documents", { timeout: 30_000, waitUntil: "domcontentloaded" });
  }

  await expect(page.getByRole("heading", { level: 1, name: "مستندات", exact: true })).toBeVisible({ timeout: 30_000 });
}

function isDocumentsListPath(value: string) {
  return new URL(value).pathname === "/documents";
}

function resolveErpnextDocumentsReadConfig(env: NodeJS.ProcessEnv): ErpnextDocumentsReadConfig {
  if (env.PKSP_E2E_ERPNEXT_DOCUMENTS_READ !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_DOCUMENTS_READ=1 to run the live ERPNext documents read smoke.",
    };
  }

  const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    return {
      enabled: false,
      reason: `Missing live documents read env: ${missing.join(", ")}`,
    };
  }

  return {
    enabled: true,
    user: env.PKSP_E2E_USER!.trim(),
    password: env.PKSP_E2E_PASSWORD!,
  };
}
