import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteDocumentClassification } from "@/domains/documents/adapters/frappe/delete-document-classification";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("deleteDocumentClassification", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validClassification = {
    status: "ok" as const,
    classificationId: "CLS-001",
    reason: "حذف طبقه‌بندی منسوخ",
  };

  it("creates a client with the provided session id and calls the delete classification method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await deleteDocumentClassification({ classification: validClassification, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.deleteClassification, {
      classification_id: "CLS-001",
      reason: "حذف طبقه‌بندی منسوخ",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await deleteDocumentClassification({ classification: validClassification });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
