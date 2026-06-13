import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentFolder } from "@/domains/documents/adapters/frappe/create-document-folder";
import { deleteDocumentFolder } from "@/domains/documents/adapters/frappe/delete-document-folder";
import { renameDocumentFolder } from "@/domains/documents/adapters/frappe/rename-document-folder";
import { documentsCopy } from "@/domains/documents/copy";
import {
  createDocumentFolderAction,
  deleteDocumentFolderAction,
  renameDocumentFolderAction,
} from "@/domains/documents/usecases/manage-document-folder-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/create-document-folder", () => ({
  createDocumentFolder: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/rename-document-folder", () => ({
  renameDocumentFolder: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/delete-document-folder", () => ({
  deleteDocumentFolder: vi.fn(),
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

describe("document folder management actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects invalid folder paths before calling ERPNext", async () => {
    const result = await createDocumentFolderAction({ status: "idle" }, createFormData({ folderPath: "../secret" }));

    expect(result).toEqual({ status: "error", messageFa: "مسیر پوشه معتبر نیست." });
    expect(createDocumentFolder).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps folder management disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await createDocumentFolderAction({ status: "idle" }, createFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.library.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(createDocumentFolder).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden folder renames", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(renameDocumentFolder).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await renameDocumentFolderAction({ status: "idle" }, renameFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(renameDocumentFolder).toHaveBeenCalledWith({
      folder: {
        status: "ok",
        folderPath: "جلسات / خرید",
        newFolderPath: "جلسات / کمیته خرید",
        reason: "اصلاح ساختار کتابخانه",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list after successful folder mutations", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const createResult = await createDocumentFolderAction({ status: "idle" }, createFormData());
    const renameResult = await renameDocumentFolderAction({ status: "idle" }, renameFormData());
    const deleteResult = await deleteDocumentFolderAction({ status: "idle" }, deleteFormData());

    expect(createResult).toEqual({ status: "success", messageFa: documentsCopy.library.createSuccess });
    expect(renameResult).toEqual({ status: "success", messageFa: documentsCopy.library.renameSuccess });
    expect(deleteResult).toEqual({ status: "success", messageFa: documentsCopy.library.deleteSuccess });
    expect(revalidatePath).toHaveBeenCalledTimes(3);
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(deleteDocumentFolder).toHaveBeenCalledWith({
      folder: {
        status: "ok",
        folderPath: "مالی / پرداخت‌ها",
        reason: "پوشه خالی است",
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

function createFormData(overrides: Partial<Record<"folderPath", string>> = {}) {
  const formData = new FormData();
  formData.set("folderPath", overrides.folderPath ?? "پروژه‌ها / مخزن غرب");

  return formData;
}

function renameFormData(overrides: Partial<Record<"folderPath" | "newFolderPath" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("folderPath", overrides.folderPath ?? "جلسات / خرید");
  formData.set("newFolderPath", overrides.newFolderPath ?? "جلسات / کمیته خرید");
  formData.set("reason", overrides.reason ?? "اصلاح ساختار کتابخانه");

  return formData;
}

function deleteFormData(overrides: Partial<Record<"folderPath" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("folderPath", overrides.folderPath ?? "مالی / پرداخت‌ها");
  formData.set("reason", overrides.reason ?? "پوشه خالی است");

  return formData;
}
