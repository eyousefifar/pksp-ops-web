import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocument } from "@/domains/documents/adapters/frappe/create-document";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("createDocument", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validDocument = {
    status: "ok" as const,
    title: "صورتجلسه کمیته خرید",
    category: "meeting" as const,
    owner: "دبیرخانه",
    department: "واحد اداری",
    project: null,
    folder: "جلسات / خرید",
    classification: "داخلی",
    tags: ["جلسه", "خرید"],
    description: "توضیحات تست",
    relatedRecord: "MEET-0004",
    impactNote: "اثرگذاری بالا",
    initialFinalStatus: "draft" as const,
    initialArchiveState: "active" as const,
  };

  it("creates a client with the provided session id and calls the create method", async () => {
    const callMethod = vi.fn().mockResolvedValue({ name: "DOC-0100" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await createDocument({ document: validDocument, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.createDocument, {
      metadata: {
        title: "صورتجلسه کمیته خرید",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["جلسه", "خرید"],
        description: "توضیحات تست",
        related_record: "MEET-0004",
        impact_note: "اثرگذاری بالا",
        final_status: "draft",
        archive_state: "active",
      },
    });
    expect(result).toEqual({ name: "DOC-0100" });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({ name: "DOC-0101" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocument({ document: validDocument });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("parses a string response into a DocumentCreated shape", async () => {
    const callMethod = vi.fn().mockResolvedValue("DOC-0102");
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await createDocument({ document: validDocument, sessionId: "session-123456" });

    expect(result).toEqual({ name: "DOC-0102" });
  });

  it("normalizes a document_name field into name", async () => {
    const callMethod = vi.fn().mockResolvedValue({ document_name: "DOC-0103" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await createDocument({ document: validDocument, sessionId: "session-123456" });

    expect(result).toEqual({ name: "DOC-0103" });
  });
});
