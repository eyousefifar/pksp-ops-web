import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocument } from "@/domains/documents/adapters/frappe/create-document";
import { documentsCopy } from "@/domains/documents/copy";
import { createDocumentAction } from "@/domains/documents/usecases/create-document-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/create-document", () => ({
  createDocument: vi.fn(),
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

describe("createDocumentAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects incomplete metadata before calling ERPNext", async () => {
    const result = await createDocumentAction({ status: "idle" }, createFormData({ title: "" }));

    expect(result).toEqual({ status: "error", messageFa: "عنوان مستند الزامی است." });
    expect(createDocument).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps document creation disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await createDocumentAction({ status: "idle" }, createFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.create.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(createDocument).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden creates", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(createDocument).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await createDocumentAction({ status: "idle" }, createFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(createDocument).toHaveBeenCalledWith({
      document: {
        status: "ok",
        title: "سند کنترل کیفیت",
        category: "policy",
        owner: "تضمین کیفیت",
        department: "کیفیت",
        project: null,
        folder: "دستورالعمل‌ها",
        classification: "داخلی",
        tags: ["کیفیت", "سند"],
        description: "ایجاد سند جدید",
        relatedRecord: null,
        impactNote: null,
        initialFinalStatus: "draft",
        initialArchiveState: "active",
      },
      sessionId: "session-123456",
    });
  });

  it("returns the created document link and revalidates document pages", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(createDocument).mockResolvedValue({ name: "DOC-0042" });

    const result = await createDocumentAction({ status: "idle" }, createFormData());

    expect(result).toEqual({
      status: "success",
      messageFa: documentsCopy.create.success,
      documentName: "DOC-0042",
      documentHref: "/documents/DOC-0042",
    });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0042");
  });
});

function createFormData(overrides: Partial<Record<"title" | "category" | "owner" | "department" | "project" | "folder" | "classification" | "tagsText" | "description" | "relatedRecord" | "impactNote", string>> = {}) {
  const formData = new FormData();
  formData.set("title", overrides.title ?? "سند کنترل کیفیت");
  formData.set("category", overrides.category ?? "policy");
  formData.set("owner", overrides.owner ?? "تضمین کیفیت");
  formData.set("department", overrides.department ?? "کیفیت");
  formData.set("project", overrides.project ?? "");
  formData.set("folder", overrides.folder ?? "دستورالعمل‌ها");
  formData.set("classification", overrides.classification ?? "داخلی");
  formData.set("tagsText", overrides.tagsText ?? "کیفیت، سند");
  formData.set("description", overrides.description ?? "ایجاد سند جدید");
  formData.set("relatedRecord", overrides.relatedRecord ?? "");
  formData.set("impactNote", overrides.impactNote ?? "");

  return formData;
}
