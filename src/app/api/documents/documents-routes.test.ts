import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as downloadGET } from "@/app/api/documents/[name]/download/route";
import { GET as previewGET } from "@/app/api/documents/[name]/preview/route";
import { GET as exportGET } from "@/app/api/documents/export/route";

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn(),
  routeState: vi.fn(),
  frappeConfig: vi.fn(),
  authSession: vi.fn(),
  fetchDownloadUrl: vi.fn(),
  fetchPreviewUrl: vi.fn(),
  fetchExportUrl: vi.fn(),
  safeDownloadUrl: vi.fn(),
  safePreviewUrl: vi.fn(),
  safeExportUrl: vi.fn(),
  proxyHeaders: vi.fn(),
  previewProxyHeaders: vi.fn(),
  fileRequestHeaders: vi.fn(),
  recordAudit: vi.fn(),
  resolveDownloadError: vi.fn(),
  resolvePreviewError: vi.fn(),
}));

vi.mock("@/lib/auth/current-user", () => ({
  getCurrentUser: mocks.currentUser,
}));

vi.mock("@/domains/platform/route-access", () => ({
  resolveModuleRouteState: mocks.routeState,
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: mocks.frappeConfig,
}));

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: mocks.authSession,
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-document-download-url", () => ({
  fetchDocumentDownloadUrl: mocks.fetchDownloadUrl,
  assertSafeDocumentDownloadUrl: mocks.safeDownloadUrl,
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-document-preview-url", () => ({
  fetchDocumentPreviewUrl: mocks.fetchPreviewUrl,
  assertSafeDocumentPreviewUrl: mocks.safePreviewUrl,
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-documents-export-url", () => ({
  fetchDocumentsExportUrl: mocks.fetchExportUrl,
  assertSafeDocumentsExportUrl: mocks.safeExportUrl,
}));

vi.mock("@/domains/documents/adapters/frappe/proxy-document-download", () => ({
  buildDocumentFileRequestHeaders: mocks.fileRequestHeaders,
  buildDocumentProxyHeaders: mocks.proxyHeaders,
  buildDocumentPreviewProxyHeaders: mocks.previewProxyHeaders,
  isDocumentPreviewContentTypeAllowed: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/record-document-download-audit", () => ({
  recordDocumentDownloadAudit: mocks.recordAudit,
}));

vi.mock("@/domains/documents/usecases/error-policy", () => ({
  resolveDocumentDownloadRouteError: mocks.resolveDownloadError,
  resolveDocumentPreviewRouteError: mocks.resolvePreviewError,
}));

const enabledFrappeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "http://erp.example.com",
  auth: {
    type: "none",
  },
} as const;

const readyRouteState = {
  status: "ready",
  module: { code: "DOC", href: "/documents", labelFa: "مستندات" },
  moduleAccess: [],
  source: "user",
} as const;

const loginRequiredRouteState = {
  status: "login_required",
  nextPath: "/documents",
} as const;

const forbiddenRouteState = {
  status: "forbidden",
  module: { code: "DOC", href: "/documents", labelFa: "مستندات" },
  moduleAccess: [],
} as const;

beforeEach(() => {
  mocks.currentUser.mockReset();
  mocks.routeState.mockReset();
  mocks.frappeConfig.mockReset();
  mocks.authSession.mockReset();
  mocks.fetchDownloadUrl.mockReset();
  mocks.fetchPreviewUrl.mockReset();
  mocks.fetchExportUrl.mockReset();
  mocks.safeDownloadUrl.mockReset();
  mocks.safePreviewUrl.mockReset();
  mocks.safeExportUrl.mockReset();
  mocks.proxyHeaders.mockReset();
  mocks.previewProxyHeaders.mockReset();
  mocks.fileRequestHeaders.mockReset();
  mocks.recordAudit.mockReset();
  mocks.resolveDownloadError.mockReset();
  mocks.resolvePreviewError.mockReset();
  vi.unstubAllGlobals();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function makeRequest(path: string) {
  return new NextRequest(`http://localhost${path}`);
}

describe("documents API routes", () => {
  it("returns login_required for download when the route state requires login", async () => {
    mocks.frappeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.currentUser.mockResolvedValue(null);
    mocks.routeState.mockReturnValue(loginRequiredRouteState);

    const response = await downloadGET(makeRequest("/api/documents/DOC-0008/download"), {
      params: Promise.resolve({ name: "DOC-0008" }),
    });

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "login_required" });
  });

  it("returns not_found for disabled document routes", async () => {
    mocks.frappeConfig.mockReturnValue({ status: "disabled", reason: "missing_base_url" });
    mocks.currentUser.mockResolvedValue(null);
    mocks.routeState.mockReturnValue(forbiddenRouteState);

    const response = await previewGET(makeRequest("/api/documents/DOC-0008/preview"), {
      params: Promise.resolve({ name: "DOC-0008" }),
    });

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: "not_found" });
  });

  it("proxies a downloaded document and records the audit", async () => {
    mocks.frappeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.currentUser.mockResolvedValue({} as never);
    mocks.routeState.mockReturnValue(readyRouteState);
    mocks.authSession.mockResolvedValue({ sid: "session-123456" });
    mocks.fetchDownloadUrl.mockResolvedValue("/private/documents/download");
    mocks.safeDownloadUrl.mockReturnValue("/private/documents/download");
    mocks.fileRequestHeaders.mockReturnValue(new Headers({ Cookie: "sid=session-123456" }));
    mocks.proxyHeaders.mockImplementation((headers: Headers) => new Headers(headers));
    mocks.recordAudit.mockResolvedValue(undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("download-body", {
          status: 200,
          headers: {
            "content-type": "application/pdf",
            "content-disposition": "attachment; filename=doc.pdf",
            "content-length": "13",
          },
        }),
      ),
    );

    const response = await downloadGET(makeRequest("/api/documents/DOC-0008/download?version=v1.2"), {
      params: Promise.resolve({ name: "DOC-0008" }),
    });

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("download-body");
    expect(mocks.fetchDownloadUrl).toHaveBeenCalledWith({ name: "DOC-0008", version: "v1.2", sessionId: "session-123456" });
    expect(mocks.recordAudit).toHaveBeenCalledWith({ name: "DOC-0008", version: "v1.2", sessionId: "session-123456" });
  });

  it("rejects unsupported preview content types", async () => {
    mocks.frappeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.currentUser.mockResolvedValue({} as never);
    mocks.routeState.mockReturnValue(readyRouteState);
    mocks.authSession.mockResolvedValue({ sid: "session-123456" });
    mocks.fetchPreviewUrl.mockResolvedValue("/private/documents/preview");
    mocks.safePreviewUrl.mockReturnValue("/private/documents/preview");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("html-body", {
          status: 200,
          headers: {
            "content-type": "text/html",
          },
        }),
      ),
    );
    const { isDocumentPreviewContentTypeAllowed } = await import("@/domains/documents/adapters/frappe/proxy-document-download");
    vi.mocked(isDocumentPreviewContentTypeAllowed).mockReturnValue(false);

    const response = await previewGET(makeRequest("/api/documents/DOC-0008/preview?version=v1.2"), {
      params: Promise.resolve({ name: "DOC-0008" }),
    });

    expect(response.status).toBe(415);
    await expect(response.json()).resolves.toEqual({ error: "unsupported_preview" });
  });

  it("proxies a preview response with safe headers", async () => {
    mocks.frappeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.currentUser.mockResolvedValue({} as never);
    mocks.routeState.mockReturnValue(readyRouteState);
    mocks.authSession.mockResolvedValue({ sid: "session-123456" });
    mocks.fetchPreviewUrl.mockResolvedValue("/private/documents/preview");
    mocks.safePreviewUrl.mockReturnValue("/private/documents/preview");
    mocks.previewProxyHeaders.mockImplementation((headers: Headers) => new Headers(headers));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("preview-body", {
          status: 200,
          headers: {
            "content-type": "application/pdf",
            "content-disposition": "inline",
            "content-length": "12",
          },
        }),
      ),
    );
    const { isDocumentPreviewContentTypeAllowed } = await import("@/domains/documents/adapters/frappe/proxy-document-download");
    vi.mocked(isDocumentPreviewContentTypeAllowed).mockReturnValue(true);

    const response = await previewGET(makeRequest("/api/documents/DOC-0008/preview?version=v1.2"), {
      params: Promise.resolve({ name: "DOC-0008" }),
    });

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("preview-body");
  });

  it("exports documents using normalized query filters and names", async () => {
    mocks.frappeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.currentUser.mockResolvedValue({} as never);
    mocks.routeState.mockReturnValue(readyRouteState);
    mocks.authSession.mockResolvedValue({ sid: "session-123456" });
    mocks.fetchExportUrl.mockResolvedValue("/private/documents/export");
    mocks.safeExportUrl.mockReturnValue("/private/documents/export");
    mocks.fileRequestHeaders.mockReturnValue(new Headers({ Cookie: "sid=session-123456" }));
    mocks.proxyHeaders.mockImplementation((headers: Headers) => new Headers(headers));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("export-body", {
          status: 200,
          headers: {
            "content-type": "text/csv",
            "content-disposition": "attachment; filename=docs.csv",
            "content-length": "11",
          },
        }),
      ),
    );

    const response = await exportGET(
      makeRequest(
        "/api/documents/export?view=committee-review&query=%D9%BE%D9%85%D9%BE&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&names=DOC-0008,DOC-0012&format=package",
      ),
    );

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("export-body");
    expect(mocks.fetchExportUrl).toHaveBeenCalledWith({
      filters: expect.objectContaining({
        view: "committee-review",
        query: "پمپ",
        folder: "/Contracts",
        sortBy: "updatedAt",
        sortDir: "desc",
      }),
      format: "package",
      names: ["DOC-0008", "DOC-0012"],
      sessionId: "session-123456",
    });
  });

  it("maps export failures to export_unavailable", async () => {
    mocks.frappeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.currentUser.mockResolvedValue({} as never);
    mocks.routeState.mockReturnValue(readyRouteState);
    mocks.authSession.mockResolvedValue({ sid: "session-123456" });
    mocks.resolveDownloadError.mockReturnValue({
      status: 502,
      body: { error: "download_unavailable" },
    });

    const response = await exportGET(makeRequest("/api/documents/export"));

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({ error: "export_unavailable" });
  });
});
