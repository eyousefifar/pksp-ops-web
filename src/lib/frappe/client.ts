import "server-only";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { createFrappeRequestError } from "@/lib/frappe/errors";
import type {
  EnabledFrappeRuntimeConfig,
  FrappeListParams,
  FrappeMethodResponse,
  FrappeResourceListResponse,
  FrappeResourceResponse,
} from "@/lib/frappe/types";

type FrappeClientOptions = {
  config?: FrappeRuntimeConfig;
  fetcher?: typeof fetch;
  sessionId?: string;
  requireSession?: boolean;
};

type FrappeRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, unknown>;
  body?: unknown;
  headers?: HeadersInit;
  cache?: RequestCache;
};

export function createFrappeClient({
  config = getFrappeRuntimeConfig(),
  fetcher = fetch,
  sessionId,
  requireSession = false,
}: FrappeClientOptions = {}) {
  const enabledConfig = getEnabledFrappeConfig(config);

  async function request<T>(path: string, options: FrappeRequestOptions = {}): Promise<T> {
    if (requireSession && !sessionId) {
      throw createFrappeRequestError(401, { exception: "AuthenticationError" });
    }

    const url = buildFrappeUrl(enabledConfig, path, options.query);
    const headers = buildHeaders(enabledConfig, options.headers, options.body, sessionId);
    const response = await fetcher(url, {
      method: options.method ?? "GET",
      headers,
      body: serializeBody(options.body),
      cache: options.cache ?? "no-store",
    });
    const payload = await readResponsePayload(response);

    if (!response.ok) {
      throw createFrappeRequestError(response.status, payload);
    }

    return payload as T;
  }

  return {
    request,
    get: <T>(path: string, options?: Omit<FrappeRequestOptions, "body" | "method">) =>
      request<T>(path, { ...options, method: "GET" }),
    post: <T>(path: string, body?: unknown, options?: Omit<FrappeRequestOptions, "body" | "method">) =>
      request<T>(path, { ...options, method: "POST", body }),
    listDocuments: async <T>(doctype: string, params: FrappeListParams = {}) => {
      const response = await request<FrappeResourceListResponse<T>>(documentListPath(enabledConfig, doctype), {
        query: listQuery(params),
      });
      return response.data;
    },
    getDocument: async <T>(doctype: string, name: string) => {
      const response = await request<FrappeResourceResponse<T>>(documentPath(enabledConfig, doctype, name));
      return response.data;
    },
    callMethod: async <T>(method: string, body?: unknown) => {
      const response = await request<FrappeMethodResponse<T>>(methodPath(enabledConfig, method), {
        method: body === undefined ? "GET" : "POST",
        body,
      });
      return response.message;
    },
  };
}

export function buildFrappeUrl(
  config: EnabledFrappeRuntimeConfig,
  path: string,
  query?: Record<string, unknown>,
): string {
  if (/^https?:\/\//i.test(path)) {
    throw new Error("Frappe request paths must be relative to the configured ERPNext base URL.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${config.baseUrl}${normalizedPath}`);

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    url.searchParams.set(key, Array.isArray(value) || typeof value === "object" ? JSON.stringify(value) : String(value));
  }

  return url.toString();
}

function getEnabledFrappeConfig(config: FrappeRuntimeConfig): EnabledFrappeRuntimeConfig {
  if (config.status !== "enabled") {
    throw new Error("ERPNext is not configured. Set FRAPPE_BASE_URL on the server.");
  }

  return config;
}

function buildHeaders(
  config: EnabledFrappeRuntimeConfig,
  incomingHeaders: HeadersInit | undefined,
  body: unknown,
  sessionId?: string,
) {
  const headers = new Headers(incomingHeaders);
  headers.set("Accept", "application/json");

  if (body !== undefined && !isFormData(body)) {
    headers.set("Content-Type", "application/json");
  }

  if (sessionId) {
    headers.set("Cookie", `sid=${sessionId}`);
  } else if (config.auth.type === "token") {
    headers.set("Authorization", `token ${config.auth.apiKey}:${config.auth.apiSecret}`);
  }

  return headers;
}

function serializeBody(body: unknown): BodyInit | undefined {
  if (body === undefined) {
    return undefined;
  }

  if (isFormData(body)) {
    return body;
  }

  return JSON.stringify(body);
}

function isFormData(value: unknown): value is FormData {
  return typeof FormData !== "undefined" && value instanceof FormData;
}

async function readResponsePayload(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const text = await response.text();
  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { message: text };
  }
}

function listQuery(params: FrappeListParams) {
  return {
    fields: params.fields,
    filters: params.filters,
    or_filters: params.orFilters,
    order_by: params.orderBy,
    limit_start: params.limitStart,
    limit_page_length: params.limitPageLength,
  };
}

function documentListPath(config: EnabledFrappeRuntimeConfig, doctype: string) {
  return config.apiVersion === "v2"
    ? `/api/v2/document/${encodePathSegment(doctype)}`
    : `/api/resource/${encodePathSegment(doctype)}`;
}

function documentPath(config: EnabledFrappeRuntimeConfig, doctype: string, name: string) {
  return `${documentListPath(config, doctype)}/${encodePathSegment(name)}`;
}

function methodPath(config: EnabledFrappeRuntimeConfig, method: string) {
  return config.apiVersion === "v2" ? `/api/v2/method/${method}` : `/api/method/${method}`;
}

function encodePathSegment(segment: string) {
  return encodeURIComponent(segment);
}
