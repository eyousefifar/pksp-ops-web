import { expect, test } from "@playwright/test";

type ErpnextHealthSmokeConfig =
  | {
      enabled: false;
      reason: string;
    }
  | {
      enabled: true;
      nextBaseUrl: string;
      frappeBaseUrl: string;
    };

const liveConfig = resolveErpnextHealthSmokeConfig(process.env);

test.describe.configure({ retries: 2 });

test.describe("ERPNext health smoke", () => {
  test("Next.js BFF health route returns ok when local ERPNext is reachable", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "ERPNext health smoke runs only once on Chromium.");
    test.skip(!liveConfig.enabled, liveConfig.enabled ? "" : liveConfig.reason);

    if (!liveConfig.enabled) {
      return;
    }

    // Verify direct ERPNext ping without credentials
    const directPing = await page.request.get(`${liveConfig.frappeBaseUrl}/api/method/ping`);
    expect(directPing.ok()).toBeTruthy();
    await expect(directPing.json()).resolves.toEqual({ message: "pong" });

    // Verify Next.js BFF health route with polling for startup readiness
    await expect
      .poll(
        async () => {
          const healthResponse = await page.request.get(`${liveConfig.nextBaseUrl}/api/erpnext/health`);
          return healthResponse.ok();
        },
        { message: "Waiting for Next.js health route to return ok", timeout: 15_000 },
      )
      .toBe(true);

    const healthResponse = await page.request.get(`${liveConfig.nextBaseUrl}/api/erpnext/health`);
    const body = await healthResponse.json();
    expect(body).toEqual({ status: "ok", message: "pong" });

    // Verify no-store cache header is present
    const cacheControl = healthResponse.headers()["cache-control"] ?? "";
    expect(cacheControl).toContain("no-store");
  });
});

function resolveErpnextHealthSmokeConfig(env: NodeJS.ProcessEnv): ErpnextHealthSmokeConfig {
  if (env.PKSP_E2E_ERPNEXT_HEALTH !== "1") {
    return {
      enabled: false,
      reason: "Set PKSP_E2E_ERPNEXT_HEALTH=1 to run the non-mutating live ERPNext health smoke.",
    };
  }

  const frappeBaseUrl = env.FRAPPE_BASE_URL?.trim();
  if (!frappeBaseUrl) {
    return {
      enabled: false,
      reason: "Missing FRAPPE_BASE_URL for ERPNext health smoke.",
    };
  }

  const nextBaseUrl = env.PKSP_E2E_NEXT_BASE_URL?.trim() || "http://127.0.0.1:3100";

  return {
    enabled: true,
    nextBaseUrl,
    frappeBaseUrl,
  };
}
