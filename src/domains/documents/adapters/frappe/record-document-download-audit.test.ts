import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { recordDocumentDownloadAudit } from "@/domains/documents/adapters/frappe/record-document-download-audit";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("recordDocumentDownloadAudit", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("records the document download through the user-scoped ERPNext method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await recordDocumentDownloadAudit({ name: "DOC-0008", version: "v1.2", sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.recordDownloadAudit, {
      name: "DOC-0008",
      version: "v1.2",
    });
  });
});
