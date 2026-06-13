import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentsArchiveState } from "@/domains/documents/adapters/frappe/update-documents-archive-state";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentsArchiveState", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validArchiveStateUpdate = {
    status: "ok" as const,
    documentNames: ["DOC-001", "DOC-002"],
    archiveState: "semi_active" as const,
    retentionAt: "2026-12-31",
    reason: "انتقال به بایگانی نیمه‌فعال",
  };

  it("creates a client with the provided session id and calls the bulk update archive state method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentsArchiveState({ archiveStateUpdate: validArchiveStateUpdate, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.bulkUpdateArchiveState, {
      names: ["DOC-001", "DOC-002"],
      archive_state: "semi_active",
      retention_at: "2026-12-31",
      reason: "انتقال به بایگانی نیمه‌فعال",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentsArchiveState({ archiveStateUpdate: validArchiveStateUpdate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
