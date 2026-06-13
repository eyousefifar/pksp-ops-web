import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentDetail } from "@/domains/documents/adapters/frappe/fetch-document-detail";
import { fetchDocumentsList } from "@/domains/documents/adapters/frappe/fetch-documents-list";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/parse-documents-list", () => ({
  parseDocumentsList: vi.fn((value) => value),
}));

vi.mock("@/domains/documents/adapters/frappe/parse-document-detail", () => ({
  parseDocumentDetail: vi.fn((value) => value),
}));

describe("documents fetch adapters", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("fetches the list with the provided session and filters", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      source: "erpnext",
      generatedAt: "2026-06-05T12:00:00.000Z",
      filters: { query: "پمپ" },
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
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await fetchDocumentsList({ sessionId: "session-123456", filters: { query: "پمپ" } });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.listDocuments, { query: "پمپ" });
    expect(result).toMatchObject({
      source: "erpnext",
      filters: { query: "پمپ" },
      documents: [],
    });
  });

  it("fetches a detail record with the provided session and document name", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      source: "fixture",
      generatedAt: "2026-06-05T12:00:00.000Z",
      document: {
        name: "DOC-0008",
        title: "صورتجلسه کمیته خرید",
      },
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await fetchDocumentDetail({ name: "DOC-0008", sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.getDocumentDetail, { name: "DOC-0008" });
    expect(result).toMatchObject({
      source: "fixture",
      document: {
        name: "DOC-0008",
        title: "صورتجلسه کمیته خرید",
      },
    });
  });
});
