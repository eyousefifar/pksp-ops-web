import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { uploadDocumentVersion } from "@/domains/documents/adapters/frappe/upload-document-version";
import { documentsCopy } from "@/domains/documents/copy";
import { uploadDocumentVersionAction } from "@/domains/documents/usecases/upload-document-version-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/upload-document-version", () => ({
  uploadDocumentVersion: vi.fn(),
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

describe("uploadDocumentVersionAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects uploads without a file before calling ERPNext", async () => {
    const result = await uploadDocumentVersionAction({ status: "idle" }, uploadFormData({ file: null }));

    expect(result).toEqual({ status: "error", messageFa: "انتخاب فایل الزامی است." });
    expect(uploadDocumentVersion).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps uploads disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await uploadDocumentVersionAction({ status: "idle" }, uploadFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.upload.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(uploadDocumentVersion).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden uploads", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(uploadDocumentVersion).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const file = uploadFile();
    const result = await uploadDocumentVersionAction({ status: "idle" }, uploadFormData({ file }));

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(uploadDocumentVersion).toHaveBeenCalledWith({
      upload: {
        status: "ok",
        documentName: "DOC-0042",
        fileName: "quality.pdf",
        fileSize: file.size,
        extension: "pdf",
        isFirstVersion: true,
        comment: "نسخه اول",
      },
      file,
      sessionId: "session-123456",
    });
  });

  it("revalidates list and detail after successful first-version uploads", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(uploadDocumentVersion).mockResolvedValue({
      id: "DOC-0042-V1",
      version: "v1.0",
      isCurrent: true,
      fileName: "quality.pdf",
      uploadedAt: "2026-06-03T11:00:00+03:30",
    });

    const result = await uploadDocumentVersionAction({ status: "idle" }, uploadFormData());

    expect(result).toEqual({
      status: "success",
      messageFa: documentsCopy.upload.firstVersionSuccess,
      uploadedVersion: {
        id: "DOC-0042-V1",
        version: "v1.0",
        isCurrent: true,
        fileName: "quality.pdf",
        uploadedAt: "2026-06-03T11:00:00+03:30",
      },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0042");
  });
});

function uploadFormData({
  documentName = "DOC-0042",
  file = uploadFile(),
  isFirstVersion = "1",
  comment = "نسخه اول",
}: {
  documentName?: string;
  file?: File | null;
  isFirstVersion?: string;
  comment?: string;
} = {}) {
  const formData = new FormData();
  formData.set("documentName", documentName);
  formData.set("isFirstVersion", isFirstVersion);
  formData.set("comment", comment);

  if (file) {
    formData.set("file", file);
  }

  return formData;
}

function uploadFile() {
  return new File(["pdf"], "quality.pdf", { type: "application/pdf" });
}
