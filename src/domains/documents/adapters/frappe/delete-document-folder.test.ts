import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteDocumentFolder } from "@/domains/documents/adapters/frappe/delete-document-folder";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("deleteDocumentFolder", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validFolder = {
    status: "ok" as const,
    folderPath: "/اسناد/آرشیو",
    reason: "حذف پوشه خالی",
  };

  it("creates a client with the provided session id and calls the delete folder method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await deleteDocumentFolder({ folder: validFolder, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.deleteFolder, {
      path: "/اسناد/آرشیو",
      reason: "حذف پوشه خالی",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await deleteDocumentFolder({ folder: validFolder });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
