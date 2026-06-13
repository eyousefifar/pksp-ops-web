import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentMetadata } from "@/domains/documents/adapters/frappe/update-document-metadata";
import { documentsCopy } from "@/domains/documents/copy";
import { updateDocumentMetadataAction } from "@/domains/documents/usecases/update-document-metadata-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/update-document-metadata", () => ({
  updateDocumentMetadata: vi.fn(),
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

describe("updateDocumentMetadataAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects incomplete metadata before calling ERPNext", async () => {
    const result = await updateDocumentMetadataAction({ status: "idle" }, metadataFormData({ title: "" }));

    expect(result).toEqual({ status: "error", messageFa: "عنوان مستند الزامی است." });
    expect(updateDocumentMetadata).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps metadata updates disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await updateDocumentMetadataAction({ status: "idle" }, metadataFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.metadataEdit.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(updateDocumentMetadata).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden metadata updates", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(updateDocumentMetadata).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await updateDocumentMetadataAction({ status: "idle" }, metadataFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(updateDocumentMetadata).toHaveBeenCalledWith({
      metadata: {
        status: "ok",
        documentName: "DOC-0008",
        title: "صورتجلسه کمیته خرید",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["جلسه", "خرید"],
        description: "توضیح مستند",
        relatedRecord: "MEET-0004",
        impactNote: null,
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates the documents list and detail page after a successful metadata update", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(updateDocumentMetadata).mockResolvedValue(undefined);

    const result = await updateDocumentMetadataAction({ status: "idle" }, metadataFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.metadataEdit.success });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function metadataFormData(
  overrides: Partial<
    Record<
      | "documentName"
      | "title"
      | "category"
      | "owner"
      | "department"
      | "project"
      | "folder"
      | "classification"
      | "tagsText"
      | "description"
      | "relatedRecord"
      | "impactNote",
      string
    >
  > = {},
) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("title", overrides.title ?? "صورتجلسه کمیته خرید");
  formData.set("category", overrides.category ?? "meeting");
  formData.set("owner", overrides.owner ?? "دبیرخانه");
  formData.set("department", overrides.department ?? "واحد اداری");
  formData.set("project", overrides.project ?? "");
  formData.set("folder", overrides.folder ?? "جلسات / خرید");
  formData.set("classification", overrides.classification ?? "داخلی");
  formData.set("tagsText", overrides.tagsText ?? "جلسه، خرید");
  formData.set("description", overrides.description ?? "توضیح مستند");
  formData.set("relatedRecord", overrides.relatedRecord ?? "MEET-0004");
  formData.set("impactNote", overrides.impactNote ?? "");

  return formData;
}
