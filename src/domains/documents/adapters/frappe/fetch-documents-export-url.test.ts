import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentsExportUrl } from "@/domains/documents/adapters/frappe/fetch-documents-export-url";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("fetchDocumentsExportUrl", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("creates a client with the provided session id and returns the export url with names included", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/documents-export.csv" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await fetchDocumentsExportUrl({
      sessionId: "session-123456",
      filters: { query: "پمپ" },
      format: "csv",
      names: ["DOC-0008", "DOC-0009"],
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.exportDocuments, {
      filters: { query: "پمپ" },
      format: "csv",
      names: ["DOC-0008", "DOC-0009"],
    });
    expect(result).toBe("/private/files/documents-export.csv");
  });

  it("omits names from the payload when names is empty", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/documents-export.xlsx" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await fetchDocumentsExportUrl({
      sessionId: "session-123456",
      filters: { category: "technical" },
      format: "package",
      names: [],
    });

    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.exportDocuments, {
      filters: { category: "technical" },
      format: "package",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/documents-export.csv" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await fetchDocumentsExportUrl();

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("returns the parsed url string from the erpnext response", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/all-documents-export.csv" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await fetchDocumentsExportUrl({
      sessionId: "session-123456",
      filters: { query: "قرارداد" },
      format: "csv",
    });

    expect(result).toBe("/private/files/all-documents-export.csv");
  });
});
