import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentDetail } from "@/domains/documents/adapters/frappe/fetch-document-detail";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { parseDocumentDetail } from "@/domains/documents/adapters/frappe/parse-document-detail";
import { buildDocumentDetailFixture } from "@/domains/documents/fixtures/documents-fixture";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/parse-document-detail", () => ({
  parseDocumentDetail: vi.fn(),
}));

describe("fetchDocumentDetail", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("creates a client with the provided session id and calls the detail method", async () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentDetail).mockReturnValue(fixture);

    const result = await fetchDocumentDetail({ name: "DOC-0008", sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.getDocumentDetail, { name: "DOC-0008" });
    expect(parseDocumentDetail).toHaveBeenCalledWith(fixture);
    expect(result).toBe(fixture);
  });

  it("creates a client without a session id when omitted", async () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentDetail).mockReturnValue(fixture);

    await fetchDocumentDetail({ name: "DOC-0008" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("passes the document name as the payload", async () => {
    const fixture = buildDocumentDetailFixture("DOC-0012")!;
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentDetail).mockReturnValue(fixture);

    await fetchDocumentDetail({ name: "DOC-0012", sessionId: "session-123456" });

    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.getDocumentDetail, { name: "DOC-0012" });
  });

  it("returns the parsed domain detail", async () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const parsed = { ...fixture, source: "erpnext" as const };
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentDetail).mockReturnValue(parsed);

    const result = await fetchDocumentDetail({ name: "DOC-0008", sessionId: "session-123456" });

    expect(result.source).toBe("erpnext");
    expect(result.document.name).toBe("DOC-0008");
  });
});
