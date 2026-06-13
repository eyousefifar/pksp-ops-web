import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestDocumentOcr } from "@/domains/documents/adapters/frappe/request-document-ocr";
import { documentsCopy } from "@/domains/documents/copy";
import { requestDocumentOcrAction } from "@/domains/documents/usecases/request-document-ocr-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/request-document-ocr", () => ({
  requestDocumentOcr: vi.fn(),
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

describe("requestDocumentOcrAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects OCR requests without a reason before calling ERPNext", async () => {
    const result = await requestDocumentOcrAction({ status: "idle" }, ocrFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل درخواست OCR الزامی است." });
    expect(requestDocumentOcr).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps OCR requests disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await requestDocumentOcrAction({ status: "idle" }, ocrFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.ocr.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(requestDocumentOcr).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden OCR requests", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(requestDocumentOcr).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await requestDocumentOcrAction({ status: "idle" }, ocrFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(requestDocumentOcr).toHaveBeenCalledWith({
      request: {
        status: "ok",
        documentName: "DOC-0008",
        reason: "پردازش متن اسکن",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates list and detail after successful OCR requests", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const result = await requestDocumentOcrAction({ status: "idle" }, ocrFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.ocr.success });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function authSession() {
  return {
    sid: "session-123456",
    user: "user@example.com",
    fullName: "کاربر نمونه",
    issuedAt: "2026-06-03T00:00:00.000Z",
  };
}

function ocrFormData(overrides: Partial<Record<"documentName" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("reason", overrides.reason ?? "پردازش متن اسکن");

  return formData;
}
