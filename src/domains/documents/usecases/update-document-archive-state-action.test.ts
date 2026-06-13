import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentArchiveState } from "@/domains/documents/adapters/frappe/update-document-archive-state";
import { updateDocumentArchiveStateAction } from "@/domains/documents/usecases/update-document-archive-state-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-document-archive-state", () => ({
  updateDocumentArchiveState: vi.fn(),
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

describe("updateDocumentArchiveStateAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects archive updates without a reason before calling ERPNext", async () => {
    const result = await updateDocumentArchiveStateAction({ status: "idle" }, archiveFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل تغییر وضعیت بایگانی الزامی است." });
    expect(updateDocumentArchiveState).not.toHaveBeenCalled();
  });

  it("rejects archive updates without required retention date before calling ERPNext", async () => {
    const result = await updateDocumentArchiveStateAction({ status: "idle" }, archiveFormData({ retentionAt: "" }));

    expect(result).toEqual({ status: "error", messageFa: "تاریخ نگهداری برای این وضعیت بایگانی الزامی است." });
    expect(updateDocumentArchiveState).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden archive changes", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-02T00:00:00.000Z",
    });
    vi.mocked(updateDocumentArchiveState).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentArchiveStateAction({ status: "idle" }, archiveFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentArchiveState).toHaveBeenCalledWith({
      archiveStateUpdate: {
        status: "ok",
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه فعال",
      },
      sessionId: "session-123456",
    });
  });
});

function archiveFormData(overrides: Partial<Record<"documentName" | "archiveState" | "retentionAt" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("archiveState", overrides.archiveState ?? "inactive");
  formData.set("retentionAt", overrides.retentionAt ?? "2031-06-02");
  formData.set("reason", overrides.reason ?? "پایان چرخه فعال");

  return formData;
}
