import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { requestDocumentOcr } from "@/domains/documents/adapters/frappe/request-document-ocr";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("requestDocumentOcr", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("requests OCR through the user-scoped ERPNext method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await requestDocumentOcr({
      request: {
        status: "ok",
        documentName: "DOC-0008",
        reason: "پردازش متن اسکن",
      },
      sessionId: "session-123456",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.requestOcr, {
      name: "DOC-0008",
      reason: "پردازش متن اسکن",
    });
  });
});
