import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentDownloadUrl } from "@/domains/documents/adapters/frappe/fetch-document-download-url";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("fetchDocumentDownloadUrl", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("creates a client with the provided session id and returns the download url", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/DOC-0008.pdf" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await fetchDocumentDownloadUrl({ name: "DOC-0008", version: "v1.2", sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.getDownloadUrl, { name: "DOC-0008", version: "v1.2" });
    expect(result).toBe("/private/files/DOC-0008.pdf");
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/DOC-0008.pdf" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await fetchDocumentDownloadUrl({ name: "DOC-0008" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("returns the parsed url string from the erpnext response", async () => {
    const callMethod = vi.fn().mockResolvedValue({ url: "/private/files/DOC-0009-v2.pdf" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await fetchDocumentDownloadUrl({ name: "DOC-0009", version: "v2.0", sessionId: "session-123456" });

    expect(result).toBe("/private/files/DOC-0009-v2.pdf");
  });
});
