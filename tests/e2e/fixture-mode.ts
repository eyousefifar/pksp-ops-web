import { test } from "@playwright/test";

const runtimeEnvNames = ["FRAPPE_BASE_URL", "FRAPPE_API_KEY", "FRAPPE_API_SECRET", "AUTH_SESSION_SECRET"] as const;

export function fixtureModeDisabledReason(env: NodeJS.ProcessEnv = process.env) {
  if (env.PKSP_E2E_FIXTURE_MODE === "1") {
    return null;
  }

  const configured = runtimeEnvNames.filter((name) => Boolean(env[name]?.trim()));

  if (configured.length === 0) {
    return null;
  }

  return `Fixture-only spec skipped because live/configured ERPNext env is present: ${configured.join(", ")}.`;
}

export function skipWhenFixtureModeIsUnsafe() {
  test.beforeEach(() => {
    const reason = fixtureModeDisabledReason();

    // QA-007: fixture assertions rely on sample data and disabled ERPNext wiring,
    // so they must not run against an intentionally live/configured server.
    test.skip(Boolean(reason), reason ?? "");
  });
}
