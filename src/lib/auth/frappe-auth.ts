import "server-only";
import { z } from "zod";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { buildFrappeUrl, createFrappeClient } from "@/lib/frappe/client";
import { createFrappeRequestError } from "@/lib/frappe/errors";
import type { EnabledFrappeRuntimeConfig, FrappeLoginResponse } from "@/lib/frappe/types";

export const loginInputSchema = z.object({
  usr: z.string().trim().email("ایمیل معتبر وارد کنید."),
  pwd: z.string().min(1, "رمز عبور را وارد کنید."),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export type FrappeLoginResult = {
  sid: string;
  user: string;
  fullName: string;
};

type LoginOptions = {
  config?: FrappeRuntimeConfig;
  fetcher?: typeof fetch;
};

export async function loginWithFrappe(input: LoginInput, options: LoginOptions = {}): Promise<FrappeLoginResult> {
  const config = getEnabledConfig(options.config ?? getFrappeRuntimeConfig());
  const fetcher = options.fetcher ?? fetch;
  const response = await fetcher(buildFrappeUrl(config, methodPath(config, "login")), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
    cache: "no-store",
  });
  const payload = await readJsonPayload<FrappeLoginResponse>(response);

  if (!response.ok) {
    throw createFrappeRequestError(response.status, payload);
  }

  const sid = extractCookieValue(response.headers.get("set-cookie") ?? "", "sid");
  if (!sid || sid === "Guest") {
    throw new Error("ERPNext login did not return a user session.");
  }

  const client = createFrappeClient({ config, fetcher, sessionId: sid });
  const user = await client.callMethod<string>("frappe.auth.get_logged_user");

  return {
    sid,
    user,
    fullName: payload.full_name?.trim() || user,
  };
}

export async function logoutFromFrappe(sessionId: string, options: LoginOptions = {}) {
  const config = options.config ?? getFrappeRuntimeConfig();
  if (config.status !== "enabled") {
    return;
  }

  const client = createFrappeClient({ config, fetcher: options.fetcher, sessionId });
  await client.callMethod("logout");
}

export function extractCookieValue(setCookieHeader: string, name: string): string | null {
  const pattern = new RegExp(`(?:^|[,;]\\s*)${escapeRegExp(name)}=([^;,\\s]+)`);
  const match = setCookieHeader.match(pattern);

  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function getEnabledConfig(config: FrappeRuntimeConfig): EnabledFrappeRuntimeConfig {
  if (config.status !== "enabled") {
    throw new Error("ERPNext is not configured. Set FRAPPE_BASE_URL before login.");
  }

  return config;
}

function methodPath(config: EnabledFrappeRuntimeConfig, method: string) {
  return config.apiVersion === "v2" ? `/api/v2/method/${method}` : `/api/method/${method}`;
}

async function readJsonPayload<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) {
    return {} as T;
  }

  return JSON.parse(text) as T;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
