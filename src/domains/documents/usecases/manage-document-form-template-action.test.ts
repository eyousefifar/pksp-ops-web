import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentFormTemplate } from "@/domains/documents/adapters/frappe/create-document-form-template";
import { retireDocumentFormTemplate } from "@/domains/documents/adapters/frappe/retire-document-form-template";
import { updateDocumentFormTemplate } from "@/domains/documents/adapters/frappe/update-document-form-template";
import { documentsCopy } from "@/domains/documents/copy";
import {
  createDocumentFormTemplateAction,
  retireDocumentFormTemplateAction,
  updateDocumentFormTemplateAction,
} from "@/domains/documents/usecases/manage-document-form-template-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/create-document-form-template", () => ({
  createDocumentFormTemplate: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-document-form-template", () => ({
  updateDocumentFormTemplate: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/retire-document-form-template", () => ({
  retireDocumentFormTemplate: vi.fn(),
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

describe("document form-template management actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects invalid template fields before reading ERPNext config", async () => {
    const result = await createDocumentFormTemplateAction({ status: "idle" }, createFormData({ label: "" }));

    expect(result).toEqual({ status: "error", messageFa: "عنوان قالب فرم الزامی است." });
    expect(createDocumentFormTemplate).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps form-template management disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await createDocumentFormTemplateAction({ status: "idle" }, createFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.formTemplates.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(createDocumentFormTemplate).not.toHaveBeenCalled();
  });

  it("requires an ERPNext session before mutating form templates", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(null);

    const result = await updateDocumentFormTemplateAction({ status: "idle" }, updateFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.formTemplates.loginRequired });
    expect(updateDocumentFormTemplate).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden form-template updates", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(updateDocumentFormTemplate).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentFormTemplateAction({ status: "idle" }, updateFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentFormTemplate).toHaveBeenCalledWith({
      template: expect.objectContaining({
        status: "ok",
        templateId: "purchase-committee-minutes",
        label: "فرم صورتجلسه کمیته خرید",
        templateStatus: "active",
        reason: "اصلاح فیلدهای فرم",
      }),
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list after successful form-template mutations", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const createResult = await createDocumentFormTemplateAction({ status: "idle" }, createFormData());
    const updateResult = await updateDocumentFormTemplateAction({ status: "idle" }, updateFormData());
    const retireResult = await retireDocumentFormTemplateAction({ status: "idle" }, retireFormData());

    expect(createResult).toEqual({ status: "success", messageFa: documentsCopy.formTemplates.createSuccess });
    expect(updateResult).toEqual({ status: "success", messageFa: documentsCopy.formTemplates.updateSuccess });
    expect(retireResult).toEqual({ status: "success", messageFa: documentsCopy.formTemplates.retireSuccess });
    expect(revalidatePath).toHaveBeenCalledTimes(3);
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(createDocumentFormTemplate).toHaveBeenCalledWith({
      template: expect.objectContaining({
        status: "ok",
        label: "فرم صورتجلسه کمیته خرید",
        category: "meeting",
        version: "v1.1",
        templateStatus: "active",
      }),
      sessionId: "session-123456",
    });
    expect(retireDocumentFormTemplate).toHaveBeenCalledWith({
      template: {
        status: "ok",
        templateId: "purchase-committee-minutes",
        reason: "نسخه جدید جایگزین شد",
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

function createFormData(
  overrides: Partial<
    Record<
      | "label"
      | "description"
      | "category"
      | "version"
      | "status"
      | "sectionId"
      | "section"
      | "fieldId"
      | "fieldLabel"
      | "fieldType"
      | "required"
      | "validation"
      | "visibilityRule"
      | "optionsText",
      string
    >
  > = {},
) {
  const formData = new FormData();
  formData.set("label", overrides.label ?? "فرم صورتجلسه کمیته خرید");
  formData.set("description", overrides.description ?? "ثبت مصوبه‌ها");
  formData.set("category", overrides.category ?? "meeting");
  formData.set("version", overrides.version ?? "v1.1");
  formData.set("status", overrides.status ?? "active");
  formData.set("sectionId", overrides.sectionId ?? "approval-items");
  formData.set("section", overrides.section ?? "مصوبه‌ها");
  formData.set("fieldId", overrides.fieldId ?? "approval-summary");
  formData.set("fieldLabel", overrides.fieldLabel ?? "خلاصه مصوبه");
  formData.set("fieldType", overrides.fieldType ?? "textarea");
  formData.set("required", overrides.required ?? "1");
  formData.set("validation", overrides.validation ?? "max:2000");
  formData.set("visibilityRule", overrides.visibilityRule ?? "requires_follow_up = true");
  formData.set("optionsText", overrides.optionsText ?? "");

  return formData;
}

function updateFormData(overrides: Partial<Record<"templateId" | "reason", string>> = {}) {
  const formData = createFormData();
  formData.set("templateId", overrides.templateId ?? "purchase-committee-minutes");
  formData.set("reason", overrides.reason ?? "اصلاح فیلدهای فرم");

  return formData;
}

function retireFormData(overrides: Partial<Record<"templateId" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("templateId", overrides.templateId ?? "purchase-committee-minutes");
  formData.set("reason", overrides.reason ?? "نسخه جدید جایگزین شد");

  return formData;
}
