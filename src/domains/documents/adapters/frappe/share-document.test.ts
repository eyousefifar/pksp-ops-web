import { beforeEach, describe, expect, it, vi } from "vitest";
import { shareDocument } from "@/domains/documents/adapters/frappe/share-document";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("shareDocument", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validShare = {
    status: "ok" as const,
    documentName: "DOC-001",
    recipient: "user@example.com",
    expiresAt: "2026-12-31",
    message: "Please review",
  };

  it("creates a client with the provided session id and calls the share document method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue({ status: "ok", share_id: "SHARE-001" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await shareDocument({ share: validShare, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.shareDocument, {
      name: "DOC-001",
      recipient: "user@example.com",
      expires_at: "2026-12-31",
      message: "Please review",
    });
    expect(result).toEqual({ status: "ok", share_id: "SHARE-001" });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({ status: "ok", share_id: "SHARE-002" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await shareDocument({ share: validShare });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
    expect(result).toEqual({ status: "ok", share_id: "SHARE-002" });
  });
});
