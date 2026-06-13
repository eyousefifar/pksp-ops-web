import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyDocumentDigitalStamp } from "@/domains/documents/adapters/frappe/apply-document-digital-stamp";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { reverseDocumentDigitalStamp } from "@/domains/documents/adapters/frappe/reverse-document-digital-stamp";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("document digital stamp adapters", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("applies a digital stamp through the user-scoped ERPNext method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await applyDocumentDigitalStamp({
      stamp: {
        status: "ok",
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        retentionAt: "2031-06-02",
        reason: "آماده انتقال به بایگانی",
      },
      sessionId: "session-123456",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.applyDigitalStamp, {
      name: "DOC-0008",
      stamp_id: "archive-inactive",
      retention_at: "2031-06-02",
      reason: "آماده انتقال به بایگانی",
    });
  });

  it("reverses a digital stamp through the user-scoped ERPNext method", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await reverseDocumentDigitalStamp({
      stamp: {
        status: "ok",
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        reason: "ثبت اشتباه مهر",
      },
      sessionId: "session-123456",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.reverseDigitalStamp, {
      name: "DOC-0008",
      stamp_id: "archive-inactive",
      reason: "ثبت اشتباه مهر",
    });
  });
});
