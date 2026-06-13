import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as downloadGET } from "./[name]/download/route";
import { GET as previewGET } from "./[name]/preview/route";
import { GET as exportGET } from "./export/route";
import { buildModuleAccess } from "@/domains/platform/permissions";
import type { FrappeRuntimeConfig } from "@/lib/env/server";
import type { CurrentUser } from "@/lib/auth/model";

vi.mock("@/lib/auth/current-user", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-document-download-url", () => ({
  fetchDocumentDownloadUrl: vi.fn(),
  assertSafeDocumentDownloadUrl: vi.fn((url: string) => url),
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-document-preview-url", () => ({
  fetchDocumentPreviewUrl: vi.fn(),
  assertSafeDocumentPreviewUrl: vi.fn((url: string) => url),
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-documents-export-url", () => ({
  fetchDocumentsExportUrl: vi.fn(),
  assertSafeDocumentsExportUrl: vi.fn((url: string) => url),
}));

vi.mock("@/domains/documents/adapters/frappe/fetch-documents-list", () => ({
  fetchDocumentsList: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/proxy-document-download", () => ({
  buildDocumentFileRequestHeaders: vi.fn(() => new Headers()),
  buildDocumentProxyHeaders: vi.fn((upstreamHeaders: Headers) => {
    const headers = new Headers();
    headers.set("Content-Type", upstreamHeaders.get("content-type") ?? "application/octet-stream");
    return headers;
  }),
  buildDocumentPreviewProxyHeaders: vi.fn((upstreamHeaders: Headers) => {
    const headers = new Headers();
    headers.set("Content-Type", upstreamHeaders.get("content-type") ?? "application/octet-stream");
    return headers;
  }),
  isDocumentPreviewContentTypeAllowed: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/record-document-download-audit", () => ({
  recordDocumentDownloadAudit: vi.fn(),
}));

vi.mock("@/domains/documents/usecases/error-policy", () => ({
  resolveDocumentDownloadRouteError: vi.fn(() => ({
    status: 502,
    body: { error: "download_unavailable" as const },
  })),
  resolveDocumentPreviewRouteError: vi.fn(() => ({
    status: 502,
    body: { error: "preview_unavailable" as const },
  })),
}));

import { getCurrentUser } from "@/lib/auth/current-user";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { fetchDocumentDownloadUrl, assertSafeDocumentDownloadUrl } from "@/domains/documents/adapters/frappe/fetch-document-download-url";
import { fetchDocumentPreviewUrl, assertSafeDocumentPreviewUrl } from "@/domains/documents/adapters/frappe/fetch-document-preview-url";
import { fetchDocumentsExportUrl, assertSafeDocumentsExportUrl } from "@/domains/documents/adapters/frappe/fetch-documents-export-url";
import { fetchDocumentsList } from "@/domains/documents/adapters/frappe/fetch-documents-list";
import {
  buildDocumentProxyHeaders,
  buildDocumentPreviewProxyHeaders,
  isDocumentPreviewContentTypeAllowed,
} from "@/domains/documents/adapters/frappe/proxy-document-download";
import { recordDocumentDownloadAudit } from "@/domains/documents/adapters/frappe/record-document-download-audit";
import { resolveDocumentDownloadRouteError } from "@/domains/documents/usecases/error-policy";

const enabledConfig: FrappeRuntimeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: { type: "none" },
};

const disabledConfig: FrappeRuntimeConfig = {
  status: "disabled",
  reason: "missing_base_url",
};

function docUser(): CurrentUser {
  return {
    email: "user@example.com",
    fullNameFa: "کاربر تست",
    roles: ["PKSP Document User"],
    modules: buildModuleAccess(["PKSP Document User"]),
    source: "erpnext",
  };
}

function nonDocUser(): CurrentUser {
  return {
    email: "user@example.com",
    fullNameFa: "کاربر تست",
    roles: ["PKSP Task User"],
    modules: buildModuleAccess(["PKSP Task User"]),
    source: "erpnext",
  };
}

const session = {
  sid: "session-123456",
  user: "user@example.com",
  fullName: "کاربر تست",
  issuedAt: "2026-06-02T00:00:00.000Z",
};

function createRequest(path: string): NextRequest {
  return new NextRequest(`http://localhost${path}`);
}

function createUpstreamResponse(body: string | null, contentType?: string, status = 200): Response {
  const headers = new Headers();
  if (contentType) {
    headers.set("content-type", contentType);
  }
  if (body === null) {
    return new Response(null, { status, headers });
  }
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(body));
      controller.close();
    },
  });
  return new Response(stream, { status, headers });
}

function buildDocument(overrides: Partial<{ name: string; title: string; classification: string }> = {}) {
  const name = overrides.name ?? "DOC-0001";

  return {
    name,
    title: overrides.title ?? "Test Document",
    category: "meeting" as const,
    owner: "user@example.com",
    department: "QA",
    project: null,
    folder: "/qa-export",
    classification: overrides.classification ?? "internal",
    tags: [],
    finalStatus: "draft" as const,
    archiveState: "active" as const,
    version: "v1.0",
    fileType: "PDF",
    fileSizeLabel: "0 KB",
    updatedAt: "2026-06-11T00:00:00.000Z",
    retentionAt: null,
    href: `/documents/${name}`,
    capabilities: {
      canDownload: true,
      canExport: true,
      canChangeArchiveState: false,
      canUpdateTags: false,
    },
  };
}

describe("documents API routes", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.unstubAllGlobals();
  });

  describe("download route", () => {
    it("returns login_required when no current user and ERPNext is enabled", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(null);

      const request = createRequest("/api/documents/DOC-001/download");
      const response = await downloadGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: "login_required" });
    });

    it("returns not_found when the user lacks the document role", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(nonDocUser());

      const request = createRequest("/api/documents/DOC-001/download");
      const response = await downloadGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(404);
      await expect(response.json()).resolves.toEqual({ error: "not_found" });
    });

    it("returns not_found when ERPNext is disabled", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(null);

      const request = createRequest("/api/documents/DOC-001/download");
      const response = await downloadGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(404);
      await expect(response.json()).resolves.toEqual({ error: "not_found" });
    });

    it("returns login_required when session has no sid", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(null);

      const request = createRequest("/api/documents/DOC-001/download");
      const response = await downloadGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: "login_required" });
    });

    it("proxies content and records audit on download success", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentDownloadUrl).mockResolvedValue("/api/method/download?file=doc.pdf");
      vi.mocked(buildDocumentProxyHeaders).mockReturnValue(new Headers({ "content-type": "application/pdf" }));

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse("file bytes", "application/pdf")),
      );

      const request = createRequest("/api/documents/DOC-001/download?version=v1.2");
      const response = await downloadGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(200);
      expect(fetchDocumentDownloadUrl).toHaveBeenCalledWith({ name: "DOC-001", version: "v1.2", sessionId: "session-123456" });
      expect(assertSafeDocumentDownloadUrl).toHaveBeenCalledWith("/api/method/download?file=doc.pdf", "https://erp.example.com");
      expect(recordDocumentDownloadAudit).toHaveBeenCalledWith({ name: "DOC-001", version: "v1.2", sessionId: "session-123456" });
      expect(buildDocumentProxyHeaders).toHaveBeenCalled();
    });

    it("returns download_unavailable when upstream is not ok", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentDownloadUrl).mockResolvedValue("/api/method/download?file=doc.pdf");

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse(null, undefined, 500)),
      );

      const request = createRequest("/api/documents/DOC-001/download");
      const response = await downloadGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(502);
      await expect(response.json()).resolves.toEqual({ error: "download_unavailable" });
    });
  });

  describe("preview route", () => {
    it("returns login_required when no current user and ERPNext is enabled", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(null);

      const request = createRequest("/api/documents/DOC-001/preview");
      const response = await previewGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: "login_required" });
    });

    it("returns not_found when ERPNext is disabled", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(null);

      const request = createRequest("/api/documents/DOC-001/preview");
      const response = await previewGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(404);
      await expect(response.json()).resolves.toEqual({ error: "not_found" });
    });

    it("proxies content with allowed preview headers on success", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentPreviewUrl).mockResolvedValue("/api/method/preview?file=doc.pdf");
      vi.mocked(isDocumentPreviewContentTypeAllowed).mockReturnValue(true);
      vi.mocked(buildDocumentPreviewProxyHeaders).mockReturnValue(new Headers({ "content-type": "application/pdf" }));

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse("pdf bytes", "application/pdf")),
      );

      const request = createRequest("/api/documents/DOC-001/preview?version=v1.2");
      const response = await previewGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(200);
      expect(fetchDocumentPreviewUrl).toHaveBeenCalledWith({ name: "DOC-001", version: "v1.2", sessionId: "session-123456" });
      expect(assertSafeDocumentPreviewUrl).toHaveBeenCalledWith("/api/method/preview?file=doc.pdf", "https://erp.example.com");
      expect(isDocumentPreviewContentTypeAllowed).toHaveBeenCalledWith("application/pdf");
      expect(buildDocumentPreviewProxyHeaders).toHaveBeenCalled();
    });

    it("returns unsupported_preview for disallowed content types", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentPreviewUrl).mockResolvedValue("/api/method/preview?file=doc.exe");
      vi.mocked(isDocumentPreviewContentTypeAllowed).mockReturnValue(false);

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse("exe bytes", "application/octet-stream")),
      );

      const request = createRequest("/api/documents/DOC-001/preview");
      const response = await previewGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(415);
      await expect(response.json()).resolves.toEqual({ error: "unsupported_preview" });
    });

    it("returns preview_unavailable when upstream is not ok", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentPreviewUrl).mockResolvedValue("/api/method/preview?file=doc.pdf");

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse(null, undefined, 500)),
      );

      const request = createRequest("/api/documents/DOC-001/preview");
      const response = await previewGET(request, { params: Promise.resolve({ name: "DOC-001" }) });

      expect(response.status).toBe(502);
      await expect(response.json()).resolves.toEqual({ error: "preview_unavailable" });
    });
  });

  describe("export route", () => {
    it("returns login_required when no current user and ERPNext is enabled", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(null);

      const request = createRequest("/api/documents/export?format=csv");
      const response = await exportGET(request);

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: "login_required" });
    });

    it("returns not_found when the user lacks the document role", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(nonDocUser());

      const request = createRequest("/api/documents/export?format=csv");
      const response = await exportGET(request);

      expect(response.status).toBe(404);
      await expect(response.json()).resolves.toEqual({ error: "not_found" });
    });

    it("proxies content on export success", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentsExportUrl).mockResolvedValue("/api/method/export?format=csv");
      vi.mocked(buildDocumentProxyHeaders).mockReturnValue(new Headers({ "content-type": "text/csv" }));

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse("name,title\nDOC-001,Test\nDOC-002,Second", "text/csv")),
      );

      const request = createRequest("/api/documents/export?format=csv&names=DOC-001,DOC-002&classification=داخلی");
      const response = await exportGET(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="documents-export.csv"');
      expect(fetchDocumentsExportUrl).toHaveBeenCalledWith(
        expect.objectContaining({
          format: "csv",
          filters: expect.objectContaining({ classification: "داخلی" }),
          names: ["DOC-001", "DOC-002"],
          sessionId: "session-123456",
        }),
      );
      expect(assertSafeDocumentsExportUrl).toHaveBeenCalledWith("/api/method/export?format=csv", "https://erp.example.com");
      expect(buildDocumentProxyHeaders).toHaveBeenCalled();
    });

    it("adds a package download filename when upstream omits content disposition", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentsExportUrl).mockResolvedValue("/api/method/export?format=package");
      vi.mocked(buildDocumentProxyHeaders).mockReturnValue(new Headers({ "content-type": "application/zip" }));

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse("PK export", "application/zip")),
      );

      const request = createRequest("/api/documents/export?format=package&names=DOC-001");
      const response = await exportGET(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toContain("application/zip");
      expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="documents-package.zip"');
    });

    it("builds selected CSV from live list data when upstream export omits requested names", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentsExportUrl).mockResolvedValue("/api/method/export?format=csv");
      vi.mocked(fetchDocumentsList).mockResolvedValue({
        source: "erpnext",
        generatedAt: "2026-06-11T00:00:00.000Z",
        filters: { folder: "/qa-export" },
        canManageFolders: false,
        canManageCustomViews: false,
        canManageClassifications: false,
        canManageFormTemplates: false,
        canBatchUpload: false,
        customViews: [],
        formTemplates: [],
        folders: [],
        tags: [],
        classifications: [],
        documents: [
          buildDocument({ name: "DOC-0188", title: "سند خروجی ۱", classification: "smoke-exports" }),
          buildDocument({ name: "DOC-0190", title: "سند, خروجی ۲", classification: "smoke-exports" }),
        ],
      });

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          createUpstreamResponse(
            "name,title,category,owner,department,folder,classification,final_status,archive_state,version,file_type,updated_at",
            "text/csv",
          ),
        ),
      );

      const request = createRequest("/api/documents/export?format=csv&folder=%2Fqa-export&names=DOC-0188,DOC-0190");
      const response = await exportGET(request);
      const csv = await response.text();

      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toContain("text/csv");
      expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="documents-export.csv"');
      expect(fetchDocumentsList).toHaveBeenCalledWith({
        filters: expect.objectContaining({ folder: "/qa-export" }),
        sessionId: "session-123456",
      });
      expect(csv).toContain("DOC-0188");
      expect(csv).toContain("سند خروجی ۱");
      expect(csv).toContain("DOC-0190");
      expect(csv).toContain('"سند, خروجی ۲"');
      expect(csv).toContain("smoke-exports");
    });

    it("treats similarly prefixed CSV document names as missing selected names", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentsExportUrl).mockResolvedValue("/api/method/export?format=csv");
      vi.mocked(fetchDocumentsList).mockResolvedValue({
        source: "erpnext",
        generatedAt: "2026-06-11T00:00:00.000Z",
        filters: {},
        canManageFolders: false,
        canManageCustomViews: false,
        canManageClassifications: false,
        canManageFormTemplates: false,
        canBatchUpload: false,
        customViews: [],
        formTemplates: [],
        folders: [],
        tags: [],
        classifications: [],
        documents: [buildDocument({ name: "DOC-0188", title: "Exact selected document" })],
      });

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse("name,title\nDOC-01880,Wrong export row", "text/csv")),
      );

      const request = createRequest("/api/documents/export?format=csv&names=DOC-0188");
      const response = await exportGET(request);
      const csv = await response.text();

      expect(response.status).toBe(200);
      expect(fetchDocumentsList).toHaveBeenCalledWith({ filters: {}, sessionId: "session-123456" });
      expect(csv).toContain("DOC-0188");
      expect(csv).toContain("Exact selected document");
      expect(csv).not.toContain("DOC-01880");
    });

    it("returns export_unavailable when upstream is not ok", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentsExportUrl).mockResolvedValue("/api/method/export?format=csv");

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(createUpstreamResponse(null, undefined, 500)),
      );

      const request = createRequest("/api/documents/export");
      const response = await exportGET(request);

      expect(response.status).toBe(502);
      await expect(response.json()).resolves.toEqual({ error: "export_unavailable" });
    });

    it("maps download_unavailable fallback to export_unavailable on error", async () => {
      vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledConfig);
      vi.mocked(getCurrentUser).mockResolvedValue(docUser());
      vi.mocked(readAuthSession).mockResolvedValue(session);
      vi.mocked(fetchDocumentsExportUrl).mockRejectedValue(new Error("network error"));
      vi.mocked(resolveDocumentDownloadRouteError).mockReturnValue({
        status: 502,
        body: { error: "download_unavailable" },
      });

      const request = createRequest("/api/documents/export");
      const response = await exportGET(request);

      expect(response.status).toBe(502);
      await expect(response.json()).resolves.toEqual({ error: "export_unavailable" });
      expect(resolveDocumentDownloadRouteError).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});
