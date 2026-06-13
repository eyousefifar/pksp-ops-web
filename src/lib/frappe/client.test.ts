import { describe, expect, it } from "vitest";
import { buildFrappeUrl, createFrappeClient } from "@/lib/frappe/client";
import type { EnabledFrappeRuntimeConfig } from "@/lib/frappe/types";

const tokenConfig: EnabledFrappeRuntimeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "token",
    apiKey: "api-key",
    apiSecret: "api-secret",
  },
};

describe("Frappe client", () => {
  it("builds relative Frappe URLs with JSON query values", () => {
    const url = new URL(
      buildFrappeUrl(tokenConfig, "/api/resource/ToDo", {
        fields: ["name", "description"],
        limit_page_length: 10,
      }),
    );

    expect(url.origin).toBe("https://erp.example.com");
    expect(url.pathname).toBe("/api/resource/ToDo");
    expect(url.searchParams.get("fields")).toBe(JSON.stringify(["name", "description"]));
    expect(url.searchParams.get("limit_page_length")).toBe("10");
  });

  it("rejects absolute request paths", () => {
    expect(() => buildFrappeUrl(tokenConfig, "https://attacker.example.com/api/resource/User")).toThrow(
      "relative to the configured ERPNext base URL",
    );
  });

  it("adds token auth server-side and parses list responses", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    const fetcher = async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response(JSON.stringify({ data: [{ name: "TODO-1" }] }), { status: 200 });
    };
    const client = createFrappeClient({ config: tokenConfig, fetcher });

    await expect(
      client.listDocuments<{ name: string }>("ToDo", {
        fields: ["name"],
        filters: [["status", "=", "Open"]],
      }),
    ).resolves.toEqual([{ name: "TODO-1" }]);

    expect(calls[0]?.url).toContain("/api/resource/ToDo");
    expect(new Headers(calls[0]?.init?.headers).get("Authorization")).toBe("token api-key:api-secret");
    expect(calls[0]?.init?.cache).toBe("no-store");
  });

  it("uses a Frappe session cookie instead of token auth for user-scoped calls", async () => {
    const calls: Array<{ init?: RequestInit }> = [];
    const fetcher = async (_url: string | URL | Request, init?: RequestInit) => {
      calls.push({ init });
      return new Response(JSON.stringify({ message: "user@example.com" }), { status: 200 });
    };
    const client = createFrappeClient({ config: tokenConfig, fetcher, sessionId: "session-123456" });

    await expect(client.callMethod("frappe.auth.get_logged_user")).resolves.toBe("user@example.com");

    const headers = new Headers(calls[0]?.init?.headers);
    expect(headers.get("Cookie")).toBe("sid=session-123456");
    expect(headers.get("Authorization")).toBeNull();
  });

  it("blocks token fallback when a user-scoped call requires a session", async () => {
    const calls: Array<{ init?: RequestInit }> = [];
    const fetcher = async (_url: string | URL | Request, init?: RequestInit) => {
      calls.push({ init });
      return new Response(JSON.stringify({ message: "should not happen" }), { status: 200 });
    };
    const client = createFrappeClient({ config: tokenConfig, fetcher, requireSession: true });

    await expect(client.callMethod("frappe.auth.get_logged_user")).rejects.toMatchObject({
      status: 401,
      userMessageFa: "نشست ERPNext منقضی شده است. دوباره وارد سامانه شوید.",
    });
    expect(calls).toHaveLength(0);
  });

  it("normalizes failed Frappe responses without exposing credentials", async () => {
    const fetcher = async () =>
      new Response(JSON.stringify({ exception: "PermissionError", _server_messages: "[]" }), { status: 403 });
    const client = createFrappeClient({ config: tokenConfig, fetcher });

    await expect(client.getDocument("User", "Administrator")).rejects.toMatchObject({
      status: 403,
      userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
    });
    await expect(client.getDocument("User", "Administrator")).rejects.not.toThrow("api-secret");
  });

  it("maps common Frappe auth and visibility failures to Persian-safe messages", async () => {
    const unauthorizedClient = createFrappeClient({
      config: tokenConfig,
      fetcher: async () => new Response(JSON.stringify({ exception: "AuthenticationError" }), { status: 401 }),
    });
    const missingClient = createFrappeClient({
      config: tokenConfig,
      fetcher: async () => new Response(JSON.stringify({ exception: "DoesNotExistError" }), { status: 404 }),
    });

    await expect(unauthorizedClient.callMethod("pksp_erp.api.documents.get_document_detail")).rejects.toMatchObject({
      status: 401,
      userMessageFa: "نشست ERPNext منقضی شده است. دوباره وارد سامانه شوید.",
    });
    await expect(missingClient.callMethod("pksp_erp.api.documents.get_document_detail")).rejects.toMatchObject({
      status: 404,
      userMessageFa: "رکورد مورد نظر در ERPNext پیدا نشد یا به آن دسترسی ندارید.",
    });
  });
});
