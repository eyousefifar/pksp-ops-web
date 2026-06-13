import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/erpnext/health/route";

const frappeEnvKeys = ["FRAPPE_BASE_URL", "FRAPPE_API_VERSION", "FRAPPE_API_KEY", "FRAPPE_API_SECRET"] as const;
const originalFrappeEnv = Object.fromEntries(frappeEnvKeys.map((key) => [key, process.env[key]])) as Record<
  (typeof frappeEnvKeys)[number],
  string | undefined
>;

describe("ERPNext health route", () => {
  afterEach(() => {
    for (const key of frappeEnvKeys) {
      const value = originalFrappeEnv[key];
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    vi.unstubAllGlobals();
  });

  it("returns a safe not-configured response when ERPNext is disabled", async () => {
    delete process.env.FRAPPE_BASE_URL;
    delete process.env.FRAPPE_API_KEY;
    delete process.env.FRAPPE_API_SECRET;

    const response = await GET();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store, private");
    await expect(response.json()).resolves.toEqual({
      status: "not_configured",
      messageFa: "اتصال ERPNext هنوز روی سرور تنظیم نشده است.",
    });
  });

  it("checks a live ERPNext backend through the public ping method", async () => {
    process.env.FRAPPE_BASE_URL = "http://localhost:8080";
    process.env.FRAPPE_API_VERSION = "v1";
    delete process.env.FRAPPE_API_KEY;
    delete process.env.FRAPPE_API_SECRET;

    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      async (url: string | URL | Request) => {
        calls.push(String(url));

        return new Response(JSON.stringify({ message: "pong" }), { status: 200 });
      },
    );

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store, private");
    expect(calls).toEqual(["http://localhost:8080/api/method/ping"]);
    await expect(response.json()).resolves.toEqual({
      status: "ok",
      message: "pong",
    });
  });

  it("returns a safe error response with no-store cache when ERPNext ping fails", async () => {
    process.env.FRAPPE_BASE_URL = "http://localhost:8080";
    process.env.FRAPPE_API_VERSION = "v1";
    delete process.env.FRAPPE_API_KEY;
    delete process.env.FRAPPE_API_SECRET;

    vi.stubGlobal(
      "fetch",
      async () => new Response(JSON.stringify({ message: "Internal Server Error" }), { status: 500 }),
    );

    const response = await GET();

    expect(response.status).toBe(502);
    expect(response.headers.get("cache-control")).toBe("no-store, private");
    const body = await response.json();
    expect(body.status).toBe("error");
    expect(body.messageFa).toBeDefined();
    expect(body.messageFa).toContain("ERPNext");
  });

  it("does not leak secrets in any response", async () => {
    process.env.FRAPPE_BASE_URL = "http://localhost:8080";
    process.env.FRAPPE_API_VERSION = "v1";
    process.env.FRAPPE_API_KEY = "secret-key-123";
    process.env.FRAPPE_API_SECRET = "secret-value-456";

    vi.stubGlobal(
      "fetch",
      async () => new Response(JSON.stringify({ message: "pong" }), { status: 200 }),
    );

    const response = await GET();
    const body = await response.json();
    const bodyText = JSON.stringify(body);

    expect(bodyText).not.toContain("secret-key-123");
    expect(bodyText).not.toContain("secret-value-456");
  });
});
