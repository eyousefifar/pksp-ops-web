import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentsTags } from "@/domains/documents/adapters/frappe/update-documents-tags";
import { updateDocumentsTagsAction } from "@/domains/documents/usecases/update-documents-tags-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-documents-tags", () => ({
  updateDocumentsTags: vi.fn(),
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

describe("updateDocumentsTagsAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects bulk tag updates without selected document names before calling ERPNext", async () => {
    const result = await updateDocumentsTagsAction({ status: "idle" }, tagsFormData({ documentNames: "../secret" }));

    expect(result).toEqual({ status: "error", messageFa: "حداقل یک مستند برای تغییر برچسب انتخاب کنید." });
    expect(updateDocumentsTags).not.toHaveBeenCalled();
  });

  it("rejects bulk tag updates while ERPNext is disabled", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await updateDocumentsTagsAction({ status: "idle" }, tagsFormData());

    expect(result).toEqual({ status: "error", messageFa: "اتصال ERPNext هنوز روی سرور تنظیم نشده است." });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(updateDocumentsTags).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden bulk tag changes", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(updateDocumentsTags).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentsTagsAction({ status: "idle" }, tagsFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentsTags).toHaveBeenCalledWith({
      tagsUpdate: {
        status: "ok",
        documentNames: ["DOC-0008", "DOC-0012"],
        mode: "add",
        tags: ["خرید", "مصوبه"],
        reason: "دسته‌بندی گروهی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list and selected detail pages after a successful bulk tag change", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(updateDocumentsTags).mockResolvedValue({
      status: "ok",
      updated: ["DOC-0008", "DOC-0012"],
      mode: "add",
      tags: ["خرید", "مصوبه"],
    });

    const result = await updateDocumentsTagsAction({ status: "idle" }, tagsFormData());

    expect(result).toEqual({ status: "success", messageFa: "تغییر برچسب گروهی برای ERPNext ارسال شد." });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0012");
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

function tagsFormData(overrides: Partial<Record<"documentNames" | "mode" | "tagsText" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentNames", overrides.documentNames ?? "DOC-0008,DOC-0012");
  formData.set("mode", overrides.mode ?? "add");
  formData.set("tagsText", overrides.tagsText ?? "خرید، مصوبه");
  formData.set("reason", overrides.reason ?? "دسته‌بندی گروهی");

  return formData;
}
