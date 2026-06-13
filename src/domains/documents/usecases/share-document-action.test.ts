import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { shareDocument } from "@/domains/documents/adapters/frappe/share-document";
import { documentsCopy } from "@/domains/documents/copy";
import { shareDocumentAction } from "@/domains/documents/usecases/share-document-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/share-document", () => ({
  shareDocument: vi.fn(),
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

describe("shareDocumentAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects invalid recipients before calling ERPNext", async () => {
    const result = await shareDocumentAction({ status: "idle" }, shareFormData({ recipient: "not-an-email" }));

    expect(result).toEqual({ status: "error", messageFa: "گیرنده اشتراک معتبر نیست." });
    expect(shareDocument).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps sharing disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await shareDocumentAction({ status: "idle" }, shareFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.share.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(shareDocument).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden shares", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(shareDocument).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await shareDocumentAction({ status: "idle" }, shareFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(shareDocument).toHaveBeenCalledWith({
      share: {
        status: "ok",
        documentName: "DOC-0008",
        recipient: "manager@example.com",
        expiresAt: "2031-06-02",
        message: "برای بازبینی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates document pages after successful shares", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });

    const result = await shareDocumentAction({ status: "idle" }, shareFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.share.success });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function shareFormData(overrides: Partial<Record<"documentName" | "recipient" | "expiresAt" | "message", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("recipient", overrides.recipient ?? "manager@example.com");
  formData.set("expiresAt", overrides.expiresAt ?? "۲۰۳۱-۰۶-۰۲");
  formData.set("message", overrides.message ?? "برای بازبینی");

  return formData;
}
