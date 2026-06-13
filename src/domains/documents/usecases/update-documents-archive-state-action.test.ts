import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentsArchiveState } from "@/domains/documents/adapters/frappe/update-documents-archive-state";
import { updateDocumentsArchiveStateAction } from "@/domains/documents/usecases/update-documents-archive-state-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-documents-archive-state", () => ({
  updateDocumentsArchiveState: vi.fn(),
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

describe("updateDocumentsArchiveStateAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects bulk archive updates without selected document names before calling ERPNext", async () => {
    const result = await updateDocumentsArchiveStateAction({ status: "idle" }, archiveFormData({ documentNames: "../secret" }));

    expect(result).toEqual({ status: "error", messageFa: "حداقل یک مستند برای بایگانی گروهی انتخاب کنید." });
    expect(updateDocumentsArchiveState).not.toHaveBeenCalled();
  });

  it("rejects bulk archive updates while ERPNext is disabled", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await updateDocumentsArchiveStateAction({ status: "idle" }, archiveFormData());

    expect(result).toEqual({ status: "error", messageFa: "اتصال ERPNext هنوز روی سرور تنظیم نشده است." });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(updateDocumentsArchiveState).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden bulk archive changes", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(updateDocumentsArchiveState).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentsArchiveStateAction({ status: "idle" }, archiveFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentsArchiveState).toHaveBeenCalledWith({
      archiveStateUpdate: {
        status: "ok",
        documentNames: ["DOC-0008", "DOC-0012"],
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه گروهی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list and selected detail pages after a successful bulk archive change", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(updateDocumentsArchiveState).mockResolvedValue(undefined);

    const result = await updateDocumentsArchiveStateAction({ status: "idle" }, archiveFormData());

    expect(result).toEqual({ status: "success", messageFa: "تغییر وضعیت بایگانی گروهی برای ERPNext ارسال شد." });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0012");
  });
});

function archiveFormData(
  overrides: Partial<Record<"documentNames" | "archiveState" | "retentionAt" | "reason", string>> = {},
) {
  const formData = new FormData();
  formData.set("documentNames", overrides.documentNames ?? "DOC-0008,DOC-0012");
  formData.set("archiveState", overrides.archiveState ?? "inactive");
  formData.set("retentionAt", overrides.retentionAt ?? "2031-06-02");
  formData.set("reason", overrides.reason ?? "پایان چرخه گروهی");

  return formData;
}
