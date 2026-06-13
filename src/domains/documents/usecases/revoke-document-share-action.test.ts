import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { revokeDocumentShare } from "@/domains/documents/adapters/frappe/revoke-document-share";
import { documentsCopy } from "@/domains/documents/copy";
import { revokeDocumentShareAction } from "@/domains/documents/usecases/revoke-document-share-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/revoke-document-share", () => ({
  revokeDocumentShare: vi.fn(),
}));

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: vi.fn(),
}));

const enabledFrappeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "none",
  },
} satisfies FrappeRuntimeConfig;

const disabledFrappeConfig = {
  status: "disabled",
  reason: "missing_base_url",
} satisfies FrappeRuntimeConfig;

describe("revokeDocumentShareAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects missing revoke reasons before calling ERPNext", async () => {
    const result = await revokeDocumentShareAction({ status: "idle" }, revokeFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل لغو اشتراک الزامی است." });
    expect(revokeDocumentShare).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps share revocation disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await revokeDocumentShareAction({ status: "idle" }, revokeFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.share.revokeErpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(revokeDocumentShare).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden share revocations", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(revokeDocumentShare).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await revokeDocumentShareAction({ status: "idle" }, revokeFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(revokeDocumentShare).toHaveBeenCalledWith({
      revoke: {
        status: "ok",
        documentName: "DOC-0008",
        shareId: "DOC-0008-share-manager",
        reason: "پایان بازبینی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates document pages after successful share revocations", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });

    const result = await revokeDocumentShareAction({ status: "idle" }, revokeFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.share.revokeSuccess });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function revokeFormData(overrides: Partial<Record<"documentName" | "shareId" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("shareId", overrides.shareId ?? "DOC-0008-share-manager");
  formData.set("reason", overrides.reason ?? "پایان بازبینی");

  return formData;
}
