import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentFolder } from "@/domains/documents/adapters/frappe/create-document-folder";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("createDocumentFolder", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validFolder = {
    status: "ok" as const,
    folderPath: "/اسناد/خرید",
  };

  it("creates a client with the provided session id and calls the create folder method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentFolder({ folder: validFolder, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.createFolder, {
      path: "/اسناد/خرید",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentFolder({ folder: validFolder });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
