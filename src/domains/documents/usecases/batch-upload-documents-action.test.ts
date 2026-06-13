import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { batchUploadDocuments } from "@/domains/documents/adapters/frappe/batch-upload-documents";
import { documentsCopy } from "@/domains/documents/copy";
import { batchUploadDocumentsAction } from "@/domains/documents/usecases/batch-upload-documents-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/batch-upload-documents", () => ({
  batchUploadDocuments: vi.fn(),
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

describe("batchUploadDocumentsAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects batch intake without files before calling ERPNext", async () => {
    const result = await batchUploadDocumentsAction({ status: "idle" }, batchUploadFormData({ files: [] }));

    expect(result).toEqual({ status: "error", messageFa: "انتخاب حداقل یک فایل برای ورود گروهی الزامی است." });
    expect(batchUploadDocuments).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps batch intake disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await batchUploadDocumentsAction({ status: "idle" }, batchUploadFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.batchUpload.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(batchUploadDocuments).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden batch intake", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(batchUploadDocuments).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );
    const files = [uploadFile("scan-001.pdf"), uploadFile("scan-002.jpg")];

    const result = await batchUploadDocumentsAction({ status: "idle" }, batchUploadFormData({ files }));

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(batchUploadDocuments).toHaveBeenCalledWith({
      upload: {
        status: "ok",
        titlePrefix: "اسکن کمیته خرید",
        namingMode: "file_name",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["اسکن", "خرید"],
        description: "ورود گروهی اسکن‌ها",
        relatedRecord: "MEET-0004",
        impactNote: null,
        reason: "ثبت اسکن‌های دریافتی",
        files: [
          { fileName: "scan-001.pdf", fileSize: files[0].size, extension: "pdf" },
          { fileName: "scan-002.jpg", fileSize: files[1].size, extension: "jpg" },
        ],
      },
      files,
      sessionId: "session-123456",
    });
  });

  it("returns the ERPNext batch report summary and revalidates the documents list", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue(authSession());
    vi.mocked(batchUploadDocuments).mockResolvedValue({
      batchId: "BATCH-001",
      acceptedCount: 2,
      failedCount: 0,
      reportHref: null,
      items: [
        { fileName: "scan-001.pdf", documentName: "DOC-0100", title: null, status: "accepted", message: null },
        { fileName: "scan-002.jpg", documentName: "DOC-0101", title: null, status: "accepted", message: null },
      ],
    });

    const result = await batchUploadDocumentsAction({ status: "idle" }, batchUploadFormData());

    expect(result).toEqual({
      status: "success",
      messageFa: "ورود گروهی برای ERPNext ارسال شد: ۲ پذیرفته، ۰ ناموفق.",
      result: {
        batchId: "BATCH-001",
        acceptedCount: 2,
        failedCount: 0,
        reportHref: null,
        items: [
          { fileName: "scan-001.pdf", documentName: "DOC-0100", title: null, status: "accepted", message: null },
          { fileName: "scan-002.jpg", documentName: "DOC-0101", title: null, status: "accepted", message: null },
        ],
      },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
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

function batchUploadFormData({
  files = [uploadFile("scan-001.pdf"), uploadFile("scan-002.jpg")],
}: {
  files?: File[];
} = {}) {
  const formData = new FormData();
  formData.set("title", "اسکن کمیته خرید");
  formData.set("category", "meeting");
  formData.set("owner", "دبیرخانه");
  formData.set("department", "واحد اداری");
  formData.set("project", "");
  formData.set("folder", "جلسات / خرید");
  formData.set("classification", "داخلی");
  formData.set("tagsText", "اسکن، خرید");
  formData.set("description", "ورود گروهی اسکن‌ها");
  formData.set("relatedRecord", "MEET-0004");
  formData.set("impactNote", "");
  formData.set("namingMode", "file_name");
  formData.set("reason", "ثبت اسکن‌های دریافتی");

  for (const file of files) {
    formData.append("files", file);
  }

  return formData;
}

function uploadFile(fileName: string) {
  return new File([fileName], fileName, { type: fileName.endsWith(".jpg") ? "image/jpeg" : "application/pdf" });
}
