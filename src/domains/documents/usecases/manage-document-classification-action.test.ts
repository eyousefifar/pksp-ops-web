import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentClassification } from "@/domains/documents/adapters/frappe/create-document-classification";
import { deleteDocumentClassification } from "@/domains/documents/adapters/frappe/delete-document-classification";
import { updateDocumentClassification } from "@/domains/documents/adapters/frappe/update-document-classification";
import { documentsCopy } from "@/domains/documents/copy";
import {
  createDocumentClassificationAction,
  deleteDocumentClassificationAction,
  updateDocumentClassificationAction,
} from "@/domains/documents/usecases/manage-document-classification-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/create-document-classification", () => ({
  createDocumentClassification: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-document-classification", () => ({
  updateDocumentClassification: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/delete-document-classification", () => ({
  deleteDocumentClassification: vi.fn(),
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

describe("document classification management actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects invalid classification schemes before calling ERPNext", async () => {
    const result = await createDocumentClassificationAction({ status: "idle" }, createFormData({ scheme: "secret" }));

    expect(result).toEqual({ status: "error", messageFa: "طرح طبقه‌بندی معتبر نیست." });
    expect(createDocumentClassification).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps classification management disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await createDocumentClassificationAction({ status: "idle" }, createFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.classifications.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(createDocumentClassification).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden classification updates", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(updateDocumentClassification).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentClassificationAction({ status: "idle" }, updateFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentClassification).toHaveBeenCalledWith({
      classification: {
        status: "ok",
        classificationId: "CLS-001",
        label: "محرمانه داخلی",
        scheme: "composite",
        description: "اسناد محدود داخلی",
        reason: "اصلاح طرح طبقه‌بندی",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list after successful classification mutations", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const createResult = await createDocumentClassificationAction({ status: "idle" }, createFormData());
    const updateResult = await updateDocumentClassificationAction({ status: "idle" }, updateFormData());
    const deleteResult = await deleteDocumentClassificationAction({ status: "idle" }, deleteFormData());

    expect(createResult).toEqual({ status: "success", messageFa: documentsCopy.classifications.createSuccess });
    expect(updateResult).toEqual({ status: "success", messageFa: documentsCopy.classifications.updateSuccess });
    expect(deleteResult).toEqual({ status: "success", messageFa: documentsCopy.classifications.deleteSuccess });
    expect(revalidatePath).toHaveBeenCalledTimes(3);
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(deleteDocumentClassification).toHaveBeenCalledWith({
      classification: {
        status: "ok",
        classificationId: "CLS-001",
        reason: "بدون استفاده",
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

function createFormData(overrides: Partial<Record<"label" | "scheme" | "description", string>> = {}) {
  const formData = new FormData();
  formData.set("label", overrides.label ?? "داخلی");
  formData.set("scheme", overrides.scheme ?? "subject");
  formData.set("description", overrides.description ?? "اسناد داخلی سازمان");

  return formData;
}

function updateFormData(overrides: Partial<Record<"classificationId" | "label" | "scheme" | "description" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("classificationId", overrides.classificationId ?? "CLS-001");
  formData.set("label", overrides.label ?? "محرمانه داخلی");
  formData.set("scheme", overrides.scheme ?? "composite");
  formData.set("description", overrides.description ?? "اسناد محدود داخلی");
  formData.set("reason", overrides.reason ?? "اصلاح طرح طبقه‌بندی");

  return formData;
}

function deleteFormData(overrides: Partial<Record<"classificationId" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("classificationId", overrides.classificationId ?? "CLS-001");
  formData.set("reason", overrides.reason ?? "بدون استفاده");

  return formData;
}
