import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchDocumentDetail } from "@/domains/documents/adapters/frappe/fetch-document-detail";
import { getDocumentDetail } from "@/domains/documents/usecases/get-document-detail";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("@/domains/documents/adapters/frappe/fetch-document-detail", () => ({
  fetchDocumentDetail: vi.fn(),
}));

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: vi.fn(),
}));

const disabledFrappeConfig = {
  status: "disabled",
  reason: "missing_base_url",
} satisfies FrappeRuntimeConfig;

const enabledFrappeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "none",
  },
} satisfies FrappeRuntimeConfig;

describe("getDocumentDetail", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("uses fixture detail only while ERPNext is disabled", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const detail = await getDocumentDetail("DOC-0008");

    expect(detail?.source).toBe("fixture");
    expect(detail?.document.name).toBe("DOC-0008");
    expect(fetchDocumentDetail).not.toHaveBeenCalled();
  });

  it("does not fall back to fixture detail after live ERPNext permission failures", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(fetchDocumentDetail).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    await expect(getDocumentDetail("DOC-0008")).resolves.toBeNull();
    expect(fetchDocumentDetail).toHaveBeenCalledWith({ name: "DOC-0008", sessionId: "session-123456" });
  });
});
