import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentCustomView } from "@/domains/documents/adapters/frappe/update-document-custom-view";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentCustomView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validView = {
    status: "ok" as const,
    viewId: "VIEW-001",
    label: "فروش",
    description: "اسناد فروش",
    filters: {
      category: "contract" as const,
      owner: "واحد فروش",
    },
    isShared: false,
    reason: "به‌روزرسانی نمای سفارشی",
  };

  it("creates a client with the provided session id and calls the update custom view method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentCustomView({ view: validView, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.updateCustomView, {
      view_id: "VIEW-001",
      label: "فروش",
      description: "اسناد فروش",
      filters: {
        category: "contract",
        owner: "واحد فروش",
      },
      is_shared: false,
      reason: "به‌روزرسانی نمای سفارشی",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentCustomView({ view: validView });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
