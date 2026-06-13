import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentArchiveState } from "@/domains/documents/adapters/frappe/update-document-archive-state";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentArchiveState", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validArchiveStateUpdate = {
    status: "ok" as const,
    documentName: "DOC-001",
    archiveState: "semi_active" as const,
    retentionAt: "2026-12-31",
    reason: "انتقال به بایگانی نیمه‌فعال",
  };

  it("creates a client with the provided session id and calls the update archive state method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-001",
      archive_state: "semi_active",
      retention_at: "2026-12-31",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(
      updateDocumentArchiveState({ archiveStateUpdate: validArchiveStateUpdate, sessionId: "session-123456" }),
    ).resolves.toEqual({
      status: "ok",
      name: "DOC-001",
      archive_state: "semi_active",
      retention_at: "2026-12-31",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.updateArchiveState, {
      name: "DOC-001",
      archive_state: "semi_active",
      retention_at: "2026-12-31",
      reason: "انتقال به بایگانی نیمه‌فعال",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-001",
      archive_state: "semi_active",
      retention_at: "2026-12-31",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentArchiveState({ archiveStateUpdate: validArchiveStateUpdate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });

  it("rejects malformed ERPNext archive-state responses", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-001",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(updateDocumentArchiveState({ archiveStateUpdate: validArchiveStateUpdate })).rejects.toThrow();
  });
});
