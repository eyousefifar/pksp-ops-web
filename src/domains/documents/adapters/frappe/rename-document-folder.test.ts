import { beforeEach, describe, expect, it, vi } from "vitest";
import { renameDocumentFolder } from "@/domains/documents/adapters/frappe/rename-document-folder";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("renameDocumentFolder", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validFolder = {
    status: "ok" as const,
    folderPath: "/اسناد/خرید",
    newFolderPath: "/اسناد/تدارکات",
    reason: "ادغام بخش‌ها",
  };

  it("creates a client with the provided session id and calls the rename folder method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await renameDocumentFolder({ folder: validFolder, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.renameFolder, {
      path: "/اسناد/خرید",
      new_path: "/اسناد/تدارکات",
      reason: "ادغام بخش‌ها",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await renameDocumentFolder({ folder: validFolder });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
