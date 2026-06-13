import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentFinalStatus } from "@/domains/documents/adapters/frappe/update-document-final-status";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentFinalStatus", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validFinalStatusUpdate = {
    status: "ok" as const,
    documentName: "DOC-001",
    finalStatus: "final" as const,
    reason: "تأیید نهایی مستند",
  };

  it("creates a client with the provided session id and calls the update final status method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-001",
      final_status: "final",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(
      updateDocumentFinalStatus({ finalStatusUpdate: validFinalStatusUpdate, sessionId: "session-123456" }),
    ).resolves.toEqual({
      status: "ok",
      name: "DOC-001",
      final_status: "final",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.updateFinalStatus, {
      name: "DOC-001",
      final_status: "final",
      reason: "تأیید نهایی مستند",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-001",
      final_status: "final",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentFinalStatus({ finalStatusUpdate: validFinalStatusUpdate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("rejects malformed ERPNext final-status responses", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-001",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(updateDocumentFinalStatus({ finalStatusUpdate: validFinalStatusUpdate })).rejects.toThrow();
  });
});
