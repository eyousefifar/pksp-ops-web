import { beforeEach, describe, expect, it, vi } from "vitest";
import { retireDocumentFormTemplate } from "@/domains/documents/adapters/frappe/retire-document-form-template";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("retireDocumentFormTemplate", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validTemplate = {
    status: "ok" as const,
    templateId: "TPL-001",
    reason: "عدم استفاده",
  };

  it("creates a client with the provided session id and calls the retire form template method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await retireDocumentFormTemplate({ template: validTemplate, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.retireFormTemplate, {
      template_id: "TPL-001",
      reason: "عدم استفاده",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await retireDocumentFormTemplate({ template: validTemplate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
