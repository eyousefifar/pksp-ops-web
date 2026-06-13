import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentCustomView } from "@/domains/documents/adapters/frappe/create-document-custom-view";
import { deleteDocumentCustomView } from "@/domains/documents/adapters/frappe/delete-document-custom-view";
import { updateDocumentCustomView } from "@/domains/documents/adapters/frappe/update-document-custom-view";
import { documentsCopy } from "@/domains/documents/copy";
import {
  createDocumentCustomViewAction,
  deleteDocumentCustomViewAction,
  updateDocumentCustomViewAction,
} from "@/domains/documents/usecases/manage-document-custom-view-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/create-document-custom-view", () => ({
  createDocumentCustomView: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-document-custom-view", () => ({
  updateDocumentCustomView: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/delete-document-custom-view", () => ({
  deleteDocumentCustomView: vi.fn(),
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

describe("document custom view management actions", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects empty saved view state before calling ERPNext", async () => {
    const result = await createDocumentCustomViewAction({ status: "idle" }, createFormData({ tag: "", sortBy: "", sortDir: "" }));

    expect(result).toEqual({ status: "error", messageFa: "برای نمای سفارشی حداقل یک فیلتر یا مرتب‌سازی لازم است." });
    expect(createDocumentCustomView).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps custom view management disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await createDocumentCustomViewAction({ status: "idle" }, createFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.views.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(createDocumentCustomView).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden custom view updates", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(updateDocumentCustomView).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentCustomViewAction({ status: "idle" }, updateFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentCustomView).toHaveBeenCalledWith({
      view: {
        status: "ok",
        viewId: "purchase-review",
        label: "بازبینی خرید",
        description: "مصوبه‌های خرید",
        filters: { tag: "خرید", sortBy: "updatedAt", sortDir: "desc" },
        isShared: true,
        reason: "اصلاح فیلترهای نما",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list after successful custom view mutations", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());

    const createResult = await createDocumentCustomViewAction({ status: "idle" }, createFormData());
    const updateResult = await updateDocumentCustomViewAction({ status: "idle" }, updateFormData());
    const deleteResult = await deleteDocumentCustomViewAction({ status: "idle" }, deleteFormData());

    expect(createResult).toEqual({ status: "success", messageFa: documentsCopy.views.createSuccess });
    expect(updateResult).toEqual({ status: "success", messageFa: documentsCopy.views.updateSuccess });
    expect(deleteResult).toEqual({ status: "success", messageFa: documentsCopy.views.deleteSuccess });
    expect(revalidatePath).toHaveBeenCalledTimes(3);
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(createDocumentCustomView).toHaveBeenCalledWith({
      view: {
        status: "ok",
        label: "بازبینی خرید",
        description: "مصوبه‌های خرید",
        filters: { tag: "خرید", sortBy: "updatedAt", sortDir: "desc" },
        isShared: true,
      },
      sessionId: "session-123456",
    });
    expect(deleteDocumentCustomView).toHaveBeenCalledWith({
      view: {
        status: "ok",
        viewId: "purchase-review",
        reason: "نمای تکراری است",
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

function createFormData(overrides: Partial<Record<"label" | "description" | "isShared" | "tag" | "sortBy" | "sortDir", string>> = {}) {
  const formData = new FormData();
  formData.set("label", overrides.label ?? "بازبینی خرید");
  formData.set("description", overrides.description ?? "مصوبه‌های خرید");
  formData.set("isShared", overrides.isShared ?? "1");
  formData.set("tag", overrides.tag ?? "خرید");
  formData.set("sortBy", overrides.sortBy ?? "updatedAt");
  formData.set("sortDir", overrides.sortDir ?? "desc");

  return formData;
}

function updateFormData(overrides: Partial<Record<"viewId" | "label" | "description" | "isShared" | "tag" | "sortBy" | "sortDir" | "reason", string>> = {}) {
  const formData = createFormData(overrides);
  formData.set("viewId", overrides.viewId ?? "purchase-review");
  formData.set("reason", overrides.reason ?? "اصلاح فیلترهای نما");

  return formData;
}

function deleteFormData(overrides: Partial<Record<"viewId" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("viewId", overrides.viewId ?? "purchase-review");
  formData.set("reason", overrides.reason ?? "نمای تکراری است");

  return formData;
}
