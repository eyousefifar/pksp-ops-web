import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyDocumentDigitalStamp } from "@/domains/documents/adapters/frappe/apply-document-digital-stamp";
import { reverseDocumentDigitalStamp } from "@/domains/documents/adapters/frappe/reverse-document-digital-stamp";
import { documentsCopy } from "@/domains/documents/copy";
import {
  applyDocumentDigitalStampAction,
  reverseDocumentDigitalStampAction,
} from "@/domains/documents/usecases/manage-document-digital-stamp-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/apply-document-digital-stamp", () => ({
  applyDocumentDigitalStamp: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/reverse-document-digital-stamp", () => ({
  reverseDocumentDigitalStamp: vi.fn(),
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

describe("document digital stamp actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects invalid stamp applies before calling ERPNext", async () => {
    const result = await applyDocumentDigitalStampAction({ status: "idle" }, applyFormData({ stampId: "" }));

    expect(result).toEqual({ status: "error", messageFa: "شناسه مهر دیجیتال معتبر نیست." });
    expect(applyDocumentDigitalStamp).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps digital stamp management disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await applyDocumentDigitalStampAction({ status: "idle" }, applyFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.digitalStamp.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(applyDocumentDigitalStamp).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden stamp applies", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(applyDocumentDigitalStamp).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await applyDocumentDigitalStampAction({ status: "idle" }, applyFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(applyDocumentDigitalStamp).toHaveBeenCalledWith({
      stamp: {
        status: "ok",
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        retentionAt: "2031-06-02",
        reason: "آماده انتقال به بایگانی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates list and detail after successful stamp apply and reverse commands", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const applyResult = await applyDocumentDigitalStampAction({ status: "idle" }, applyFormData());
    const reverseResult = await reverseDocumentDigitalStampAction({ status: "idle" }, reverseFormData());

    expect(applyResult).toEqual({ status: "success", messageFa: documentsCopy.digitalStamp.applySuccess });
    expect(reverseResult).toEqual({ status: "success", messageFa: documentsCopy.digitalStamp.reverseSuccess });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
    expect(reverseDocumentDigitalStamp).toHaveBeenCalledWith({
      stamp: {
        status: "ok",
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        reason: "ثبت اشتباه مهر",
      },
      sessionId: "session-123456",
    });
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

function applyFormData(overrides: Partial<Record<"documentName" | "stampId" | "retentionAt" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("stampId", overrides.stampId ?? "archive-inactive");
  formData.set("retentionAt", overrides.retentionAt ?? "2031-06-02");
  formData.set("reason", overrides.reason ?? "آماده انتقال به بایگانی");

  return formData;
}

function reverseFormData(overrides: Partial<Record<"documentName" | "stampId" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("stampId", overrides.stampId ?? "archive-inactive");
  formData.set("reason", overrides.reason ?? "ثبت اشتباه مهر");

  return formData;
}
