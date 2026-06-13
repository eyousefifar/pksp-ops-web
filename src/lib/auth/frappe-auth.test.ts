import { describe, expect, it } from "vitest";
import { extractCookieValue, loginWithFrappe } from "@/lib/auth/frappe-auth";
import type { EnabledFrappeRuntimeConfig } from "@/lib/frappe/types";

const config: EnabledFrappeRuntimeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: { type: "none" },
};

describe("Frappe auth", () => {
  it("extracts Frappe sid from a Set-Cookie header", () => {
    expect(extractCookieValue("sid=abc123; HttpOnly; Path=/, user_id=user%40example.com; Path=/", "sid")).toBe("abc123");
  });

  it("logs in through Frappe and confirms the logged user", async () => {
    const calls: string[] = [];
    const fetcher = async (url: string | URL | Request) => {
      calls.push(String(url));

      if (String(url).endsWith("/api/method/login")) {
        return new Response(JSON.stringify({ message: "Logged In", full_name: "کاربر تست" }), {
          status: 200,
          headers: {
            "set-cookie": "sid=session-123456; HttpOnly; Path=/",
          },
        });
      }

      return new Response(JSON.stringify({ message: "user@example.com" }), { status: 200 });
    };

    await expect(
      loginWithFrappe({ usr: "user@example.com", pwd: "secret" }, { config, fetcher }),
    ).resolves.toEqual({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر تست",
    });
    expect(calls).toEqual([
      "https://erp.example.com/api/method/login",
      "https://erp.example.com/api/method/frappe.auth.get_logged_user",
    ]);
  });
});
