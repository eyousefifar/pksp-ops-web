import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentsList } from "@/domains/documents/adapters/frappe/fetch-documents-list";
import { getDocumentsList } from "@/domains/documents/usecases/get-documents-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("@/domains/documents/adapters/frappe/fetch-documents-list", () => ({
  fetchDocumentsList: vi.fn(),
}));

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: vi.fn(),
}));

const disabledFrappeConfig = {
  status: "disabled",
  reason: "missing_base_url",
} satisfies FrappeRuntimeConfig;

const enabledFrappeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "none",
  },
} satisfies FrappeRuntimeConfig;

describe("getDocumentsList", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("uses fixture list only while ERPNext is disabled", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const list = await getDocumentsList();

    expect(list.source).toBe("fixture");
    expect(list.documents).toHaveLength(4);
    expect(fetchDocumentsList).not.toHaveBeenCalled();
  });

  it("uses fixture list when filters are provided while ERPNext is disabled", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const list = await getDocumentsList({ category: "technical", query: "پمپ" });

    expect(list.source).toBe("fixture");
    expect(list.documents).toHaveLength(1);
    expect(list.documents[0].name).toBe("DOC-0012");
    expect(fetchDocumentsList).not.toHaveBeenCalled();
  });

  it("falls back to fixture list after live ERPNext failures", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(fetchDocumentsList).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const list = await getDocumentsList();

    expect(list.source).toBe("fixture");
    expect(list.documents).toHaveLength(4);
    expect(fetchDocumentsList).toHaveBeenCalledWith({ sessionId: "session-123456", filters: expect.any(Object) });
  });

  it("returns live ERPNext list when available", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(fetchDocumentsList).mockResolvedValue({
      source: "erpnext",
      generatedAt: "2026-06-02T12:00:00.000Z",
      filters: {},
      canManageFolders: true,
      canManageCustomViews: true,
      canManageClassifications: true,
      canManageFormTemplates: true,
      canBatchUpload: true,
      customViews: [],
      formTemplates: [],
      folders: [],
      tags: [],
      classifications: [],
      documents: [],
    });

    const list = await getDocumentsList();

    expect(list.source).toBe("erpnext");
    expect(list.documents).toHaveLength(0);
    expect(fetchDocumentsList).toHaveBeenCalledWith({ sessionId: "session-123456", filters: expect.any(Object) });
  });
});
