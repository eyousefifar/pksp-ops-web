import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { addDocumentComment } from "@/domains/documents/adapters/frappe/add-document-comment";
import { documentsCopy } from "@/domains/documents/copy";
import { addDocumentCommentAction } from "@/domains/documents/usecases/add-document-comment-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/add-document-comment", () => ({
  addDocumentComment: vi.fn(),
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

describe("addDocumentCommentAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects empty comments before calling ERPNext", async () => {
    const result = await addDocumentCommentAction({ status: "idle" }, commentFormData({ body: "" }));

    expect(result).toEqual({ status: "error", messageFa: "متن نظر الزامی است." });
    expect(addDocumentComment).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps comments disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await addDocumentCommentAction({ status: "idle" }, commentFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.comments.erpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(addDocumentComment).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden comments", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(addDocumentComment).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await addDocumentCommentAction({ status: "idle" }, commentFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(addDocumentComment).toHaveBeenCalledWith({
      comment: {
        status: "ok",
        documentName: "DOC-0008",
        body: "لطفا @secretariat بررسی کند.",
        mentions: ["secretariat"],
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates document pages after successful comments", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });

    const result = await addDocumentCommentAction({ status: "idle" }, commentFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.comments.success });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function commentFormData(overrides: Partial<Record<"documentName" | "body", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("body", overrides.body ?? "لطفا @secretariat بررسی کند.");

  return formData;
}
