import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { restoreDocumentVersion } from "@/domains/documents/adapters/frappe/restore-document-version";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("restoreDocumentVersion", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("restores a previous version through the user-scoped ERPNext method", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-0008",
      version_id: "DOC-0008-previous",
      version: "v1.0",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(
      restoreDocumentVersion({
        versionRestore: {
          status: "ok",
          documentName: "DOC-0008",
          versionId: "DOC-0008-previous",
          versionLabel: "v1.0",
          reason: "بازگشت به نسخه پایدار",
        },
        sessionId: "session-123456",
      }),
    ).resolves.toEqual({
      status: "ok",
      name: "DOC-0008",
      version_id: "DOC-0008-previous",
      version: "v1.0",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.restoreVersion, {
      name: "DOC-0008",
      version_id: "DOC-0008-previous",
      version: "v1.0",
      reason: "بازگشت به نسخه پایدار",
    });
  });

  it("rejects malformed ERPNext restore responses", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      status: "ok",
      name: "DOC-0008",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(
      restoreDocumentVersion({
        versionRestore: {
          status: "ok",
          documentName: "DOC-0008",
          versionId: "DOC-0008-previous",
          versionLabel: "v1.0",
          reason: "بازگشت به نسخه پایدار",
        },
        sessionId: "session-123456",
      }),
    ).rejects.toThrow();

    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.restoreVersion, {
      name: "DOC-0008",
      version_id: "DOC-0008-previous",
      version: "v1.0",
      reason: "بازگشت به نسخه پایدار",
    });
  });
});
