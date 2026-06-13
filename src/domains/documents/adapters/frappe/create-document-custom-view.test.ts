import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentCustomView } from "@/domains/documents/adapters/frappe/create-document-custom-view";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("createDocumentCustomView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validView = {
    status: "ok" as const,
    label: "خرید",
    description: "اسناد خرید",
    filters: {
      category: "contract" as const,
      owner: "واحد خرید",
    },
    isShared: true,
  };

  it("creates a client with the provided session id and calls the create custom view method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentCustomView({ view: validView, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.createCustomView, {
      label: "خرید",
      description: "اسناد خرید",
      filters: {
        category: "contract",
        owner: "واحد خرید",
      },
      is_shared: true,
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentCustomView({ view: validView });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
