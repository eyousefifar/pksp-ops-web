import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestDocumentRetentionDisposal } from "@/domains/documents/adapters/frappe/request-document-retention-disposal";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("requestDocumentRetentionDisposal", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validRequest = {
    status: "ok" as const,
    documentName: "DOC-002",
    archiveState: "inactive" as const,
    retentionAt: "2027-06-30",
    reason: "درخواست امحای نگهداری",
  };

  const validResponse = {
    status: "ok",
    name: "DOC-002",
    archive_state: "inactive",
    retention_at: "2027-06-30",
  };

  it("creates a client with the provided session id, calls the method with the correct payload, and parses the response", async () => {
    const callMethod = vi.fn().mockResolvedValue(validResponse);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await requestDocumentRetentionDisposal({ request: validRequest, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.requestRetentionDisposal, {
      name: "DOC-002",
      archive_state: "inactive",
      retention_at: "2027-06-30",
      reason: "درخواست امحای نگهداری",
    });
    expect(result).toEqual({
      status: "ok",
      name: "DOC-002",
      archive_state: "inactive",
      retention_at: "2027-06-30",
    });
  });

  it("creates a client without a session id when omitted and parses the response", async () => {
    const callMethod = vi.fn().mockResolvedValue(validResponse);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await requestDocumentRetentionDisposal({ request: validRequest });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
    expect(result).toEqual({
      status: "ok",
      name: "DOC-002",
      archive_state: "inactive",
      retention_at: "2027-06-30",
    });
  });

  it("throws when the ERPNext response does not match the expected schema", async () => {
    const callMethod = vi.fn().mockResolvedValue({ unexpected: "value" });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(requestDocumentRetentionDisposal({ request: validRequest })).rejects.toThrow();
  });
});
