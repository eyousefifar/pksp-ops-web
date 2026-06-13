import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { restoreDocumentVersion } from "@/domains/documents/adapters/frappe/restore-document-version";
import { documentsCopy } from "@/domains/documents/copy";
import { restoreDocumentVersionAction } from "@/domains/documents/usecases/restore-document-version-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/restore-document-version", () => ({
  restoreDocumentVersion: vi.fn(),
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

describe("restoreDocumentVersionAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects restore requests without a reason before calling ERPNext", async () => {
    const result = await restoreDocumentVersionAction({ status: "idle" }, restoreFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل بازیابی نسخه الزامی است." });
    expect(restoreDocumentVersion).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps restore disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await restoreDocumentVersionAction({ status: "idle" }, restoreFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.versionRestore.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(restoreDocumentVersion).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden restores", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(restoreDocumentVersion).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await restoreDocumentVersionAction({ status: "idle" }, restoreFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(restoreDocumentVersion).toHaveBeenCalledWith({
      versionRestore: {
        status: "ok",
        documentName: "DOC-0008",
        versionId: "DOC-0008-previous",
        versionLabel: null,
        reason: "بازگشت به نسخه پایدار",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates document pages after successful restores", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });

    const result = await restoreDocumentVersionAction({ status: "idle" }, restoreFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.versionRestore.success });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function restoreFormData(overrides: Partial<Record<"documentName" | "versionId" | "versionLabel" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("versionId", overrides.versionId ?? "DOC-0008-previous");
  formData.set("versionLabel", overrides.versionLabel ?? "");
  formData.set("reason", overrides.reason ?? "بازگشت به نسخه پایدار");

  return formData;
}
