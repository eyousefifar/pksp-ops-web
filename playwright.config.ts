import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

const explicitRuntimeEnv = {
  FRAPPE_BASE_URL: process.env.FRAPPE_BASE_URL,
  FRAPPE_API_KEY: process.env.FRAPPE_API_KEY,
  FRAPPE_API_SECRET: process.env.FRAPPE_API_SECRET,
  AUTH_SESSION_SECRET: process.env.AUTH_SESSION_SECRET,
};

loadEnvConfig(process.cwd());

const baseURL = "http://127.0.0.1:3100";
const liveE2ERun = Object.entries(process.env).some(([key, value]) => {
  return (
    value === "1" &&
    (key === "PKSP_E2E_CRM_LIVE" ||
      key.startsWith("PKSP_E2E_ERPNEXT_") ||
      key.startsWith("PKSP_LIVE_DOCUMENTS_"))
  );
});
const hasExplicitRuntimeEnv = Object.values(explicitRuntimeEnv).some((value) => Boolean(value?.trim()));
const forceFixtureServer = !liveE2ERun && !hasExplicitRuntimeEnv;

process.env.PKSP_E2E_FIXTURE_MODE = forceFixtureServer ? "1" : "";

function toWebServerEnv(source: NodeJS.ProcessEnv) {
  return Object.fromEntries(
    Object.entries(source).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

const inheritedWebServerEnv = toWebServerEnv(process.env);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "bun run dev -- -p 3100",
    // QA-007: fixture/default runs must not inherit live ERPNext values from .env.local.
    env: forceFixtureServer
      ? {
          ...inheritedWebServerEnv,
          FRAPPE_BASE_URL: "",
          FRAPPE_API_KEY: "",
          FRAPPE_API_SECRET: "",
          AUTH_SESSION_SECRET: "",
        }
      : inheritedWebServerEnv,
    url: baseURL,
    reuseExistingServer: !process.env.CI && !forceFixtureServer && (liveE2ERun || process.env.PKSP_E2E_REUSE_SERVER === "1"),
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
