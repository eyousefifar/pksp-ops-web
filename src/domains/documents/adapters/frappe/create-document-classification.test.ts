import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentClassification } from "@/domains/documents/adapters/frappe/create-document-classification";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("createDocumentClassification", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validClassification = {
    status: "ok" as const,
    label: "قرارداد",
    scheme: "alphabetic" as const,
    description: "طبقه‌بندی اسناد قراردادی",
  };

  it("creates a client with the provided session id and calls the create classification method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentClassification({ classification: validClassification, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.createClassification, {
      label: "قرارداد",
      scheme: "alphabetic",
      description: "طبقه‌بندی اسناد قراردادی",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentClassification({ classification: validClassification });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
