import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentsList } from "@/domains/documents/adapters/frappe/fetch-documents-list";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { parseDocumentsList } from "@/domains/documents/adapters/frappe/parse-documents-list";
import { buildDocumentsFixture } from "@/domains/documents/fixtures/documents-fixture";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/parse-documents-list", () => ({
  parseDocumentsList: vi.fn(),
}));

describe("fetchDocumentsList", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("creates a client with the provided session id and calls the list method", async () => {
    const fixture = buildDocumentsFixture();
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentsList).mockReturnValue(fixture);

    const result = await fetchDocumentsList({ sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.listDocuments, {});
    expect(parseDocumentsList).toHaveBeenCalledWith(fixture);
    expect(result).toBe(fixture);
  });

  it("creates a client without a session id when omitted", async () => {
    const fixture = buildDocumentsFixture();
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentsList).mockReturnValue(fixture);

    await fetchDocumentsList();

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("passes the normalized filters as the payload", async () => {
    const fixture = buildDocumentsFixture({ query: "پمپ", category: "technical" });
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentsList).mockReturnValue(fixture);

    await fetchDocumentsList({ sessionId: "session-123456", filters: { query: "پمپ", category: "technical" } });

    const [method, payload] = callMethod.mock.calls[0] as [string, Record<string, unknown>];
    expect(method).toBe(documentsFrappeMethods.listDocuments);
    expect(payload.query).toBe("پمپ");
    expect(payload.category).toBe("technical");
  });

  it("returns the parsed domain list", async () => {
    const fixture = buildDocumentsFixture();
    const parsed = { ...fixture, source: "erpnext" as const };
    const callMethod = vi.fn().mockResolvedValue(fixture);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    vi.mocked(parseDocumentsList).mockReturnValue(parsed);

    const result = await fetchDocumentsList({ sessionId: "session-123456" });

    expect(result.source).toBe("erpnext");
    expect(result.documents).toEqual(fixture.documents);
  });
});
