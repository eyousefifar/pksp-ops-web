import { beforeEach, describe, expect, it, vi } from "vitest";
import { revokeDocumentShare } from "@/domains/documents/adapters/frappe/revoke-document-share";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("revokeDocumentShare", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validRevoke = {
    status: "ok" as const,
    documentName: "DOC-001",
    shareId: "SHARE-001",
    reason: "Access no longer needed",
  };

  it("creates a client with the provided session id and calls the revoke document share method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue({ status: "ok" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await revokeDocumentShare({ revoke: validRevoke, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.revokeDocumentShare, {
      name: "DOC-001",
      share_id: "SHARE-001",
      reason: "Access no longer needed",
    });
    expect(result).toEqual({ status: "ok" });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({ status: "ok" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await revokeDocumentShare({ revoke: validRevoke });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
    expect(result).toEqual({ status: "ok" });
  });
});
