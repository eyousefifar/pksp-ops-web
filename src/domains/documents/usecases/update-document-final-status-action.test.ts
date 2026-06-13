import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentFinalStatus } from "@/domains/documents/adapters/frappe/update-document-final-status";
import { documentsCopy } from "@/domains/documents/copy";
import { updateDocumentFinalStatusAction } from "@/domains/documents/usecases/update-document-final-status-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-document-final-status", () => ({
  updateDocumentFinalStatus: vi.fn(),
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

describe("updateDocumentFinalStatusAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects final-status updates without a reason before calling ERPNext", async () => {
    const result = await updateDocumentFinalStatusAction({ status: "idle" }, finalStatusFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل تغییر وضعیت نهایی الزامی است." });
    expect(updateDocumentFinalStatus).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps final-status updates disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await updateDocumentFinalStatusAction({ status: "idle" }, finalStatusFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.finalStatusControl.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(updateDocumentFinalStatus).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden final-status changes", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(updateDocumentFinalStatus).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentFinalStatusAction({ status: "idle" }, finalStatusFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentFinalStatus).toHaveBeenCalledWith({
      finalStatusUpdate: {
        status: "ok",
        documentName: "DOC-0008",
        finalStatus: "final",
        reason: "تصویب نسخه نهایی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates document pages after successful final-status changes", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });

    const result = await updateDocumentFinalStatusAction({ status: "idle" }, finalStatusFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.finalStatusControl.success });
    expect(updateDocumentFinalStatus).toHaveBeenCalledWith({
      finalStatusUpdate: {
        status: "ok",
        documentName: "DOC-0008",
        finalStatus: "final",
        reason: "تصویب نسخه نهایی",
      },
      sessionId: "session-123456",
    });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function finalStatusFormData(overrides: Partial<Record<"documentName" | "finalStatus" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("finalStatus", overrides.finalStatus ?? "final");
  formData.set("reason", overrides.reason ?? "تصویب نسخه نهایی");

  return formData;
}
