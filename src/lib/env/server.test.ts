import { describe, expect, it } from "vitest";
import { getAuthSessionConfig, getFrappeRuntimeConfig, parseServerEnv } from "@/lib/env/server";

describe("server env", () => {
  it("keeps Frappe disabled when no base URL is configured", () => {
    expect(getFrappeRuntimeConfig({})).toEqual({
      status: "disabled",
      reason: "missing_base_url",
    });
  });

  it("normalizes a token-based ERPNext runtime config", () => {
    expect(
      getFrappeRuntimeConfig({
        FRAPPE_BASE_URL: "https://erp.example.com/",
        FRAPPE_API_KEY: "api-key",
        FRAPPE_API_SECRET: "api-secret",
      }),
    ).toEqual({
      status: "enabled",
      apiVersion: "v1",
      baseUrl: "https://erp.example.com",
      auth: {
        type: "token",
        apiKey: "api-key",
        apiSecret: "api-secret",
      },
    });
  });

  it("rejects partial Frappe credentials", () => {
    expect(() =>
      parseServerEnv({
        FRAPPE_BASE_URL: "https://erp.example.com",
        FRAPPE_API_KEY: "api-key",
      }),
    ).toThrow("FRAPPE_API_KEY and FRAPPE_API_SECRET");
  });

  it("keeps auth session disabled without a server secret", () => {
    expect(getAuthSessionConfig({})).toEqual({
      status: "disabled",
      reason: "missing_secret",
      cookieName: "pksp_session",
    });
  });

  it("allows production builds without a session secret by disabling auth sessions", () => {
    expect(
      getAuthSessionConfig({
        NODE_ENV: "production",
      }),
    ).toEqual({
      status: "disabled",
      reason: "missing_secret",
      cookieName: "pksp_session",
    });
  });

  it("rejects weak configured auth session secrets in production", () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: "production",
        AUTH_SESSION_SECRET: "too-short",
      }),
    ).toThrow("AUTH_SESSION_SECRET");
  });
});
