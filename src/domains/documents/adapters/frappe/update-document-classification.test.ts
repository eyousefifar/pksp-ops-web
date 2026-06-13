import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentClassification } from "@/domains/documents/adapters/frappe/update-document-classification";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentClassification", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validClassification = {
    status: "ok" as const,
    classificationId: "CLS-001",
    label: "قرارداد",
    scheme: "alphabetic" as const,
    description: null,
    reason: "هم‌راستا کردن ساختار طبقه‌بندی",
  };

  it("creates a client with the provided session id and calls the update classification method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentClassification({ classification: validClassification, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.updateClassification, {
      classification_id: "CLS-001",
      label: "قرارداد",
      scheme: "alphabetic",
      description: null,
      reason: "هم‌راستا کردن ساختار طبقه‌بندی",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentClassification({ classification: validClassification });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
