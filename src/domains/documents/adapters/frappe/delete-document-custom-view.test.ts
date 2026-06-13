import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteDocumentCustomView } from "@/domains/documents/adapters/frappe/delete-document-custom-view";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("deleteDocumentCustomView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validView = {
    status: "ok" as const,
    viewId: "VIEW-002",
    reason: "حذف نمای سفارشی قدیمی",
  };

  it("creates a client with the provided session id and calls the delete custom view method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await deleteDocumentCustomView({ view: validView, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.deleteCustomView, {
      view_id: "VIEW-002",
      reason: "حذف نمای سفارشی قدیمی",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await deleteDocumentCustomView({ view: validView });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
