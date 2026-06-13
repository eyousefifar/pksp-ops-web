import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestDocumentRetentionDisposal } from "@/domains/documents/adapters/frappe/request-document-retention-disposal";
import { documentsCopy } from "@/domains/documents/copy";
import { requestDocumentRetentionDisposalAction } from "@/domains/documents/usecases/request-document-retention-disposal-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/request-document-retention-disposal", () => ({
  requestDocumentRetentionDisposal: vi.fn(),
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

describe("requestDocumentRetentionDisposalAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects retention disposal without a reason before calling ERPNext", async () => {
    const result = await requestDocumentRetentionDisposalAction({ status: "idle" }, disposalFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل درخواست امحا الزامی است." });
    expect(requestDocumentRetentionDisposal).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
    expect(readAuthSession).not.toHaveBeenCalled();
  });

  it("rejects retention disposal for legal hold documents before calling ERPNext", async () => {
    const result = await requestDocumentRetentionDisposalAction(
      { status: "idle" },
      disposalFormData({ archiveState: "legal_hold" }),
    );

    expect(result).toEqual({ status: "error", messageFa: "توقف حقوقی مانع حذف یا امحای مستند است." });
    expect(requestDocumentRetentionDisposal).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
    expect(readAuthSession).not.toHaveBeenCalled();
  });

  it("rejects retention disposal for non-inactive archive states before calling ERPNext", async () => {
    const result = await requestDocumentRetentionDisposalAction(
      { status: "idle" },
      disposalFormData({ archiveState: "active" }),
    );

    expect(result).toEqual({ status: "error", messageFa: "امحا فقط برای مستندهای بایگانی‌شده (غیرفعال) مجاز است." });
    expect(requestDocumentRetentionDisposal).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
    expect(readAuthSession).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden retention disposal requests", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(requestDocumentRetentionDisposal).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await requestDocumentRetentionDisposalAction({ status: "idle" }, disposalFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(requestDocumentRetentionDisposal).toHaveBeenCalledWith({
      request: {
        status: "ok",
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه نگهداری",
      },
      sessionId: "session-123456",
    });
  });

  it("returns ERPNext disabled message when frappe config is disabled", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await requestDocumentRetentionDisposalAction({ status: "idle" }, disposalFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.retentionDisposal.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(requestDocumentRetentionDisposal).not.toHaveBeenCalled();
  });

  it("returns login required message when session is missing", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(null);

    const result = await requestDocumentRetentionDisposalAction({ status: "idle" }, disposalFormData());

    expect(result).toEqual({ status: "error", messageFa: "برای درخواست امحا باید وارد سامانه شوید." });
    expect(requestDocumentRetentionDisposal).not.toHaveBeenCalled();
  });

  it("revalidates list and detail after successful retention disposal request", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const result = await requestDocumentRetentionDisposalAction({ status: "idle" }, disposalFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.retentionDisposal.success });
    expect(requestDocumentRetentionDisposal).toHaveBeenCalledWith({
      request: {
        status: "ok",
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه نگهداری",
      },
      sessionId: "session-123456",
    });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function authSession() {
  return {
    sid: "session-123456",
    user: "user@example.com",
    fullName: "کاربر نمونه",
    issuedAt: "2026-06-02T00:00:00.000Z",
  };
}

function disposalFormData(
  overrides: Partial<Record<"documentName" | "archiveState" | "retentionAt" | "reason", string>> = {},
) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("archiveState", overrides.archiveState ?? "inactive");
  formData.set("retentionAt", overrides.retentionAt ?? "2031-06-02");
  formData.set("reason", overrides.reason ?? "پایان چرخه نگهداری");

  return formData;
}
