import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveDocumentComment } from "@/domains/documents/adapters/frappe/resolve-document-comment";
import { documentsCopy } from "@/domains/documents/copy";
import { resolveDocumentCommentAction } from "@/domains/documents/usecases/resolve-document-comment-action";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig, type FrappeRuntimeConfig } from "@/lib/env/server";
import { FrappeRequestError } from "@/lib/frappe/errors";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/domains/documents/adapters/frappe/resolve-document-comment", () => ({
  resolveDocumentComment: vi.fn(),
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

describe("resolveDocumentCommentAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("rejects missing resolve reasons before calling ERPNext", async () => {
    const result = await resolveDocumentCommentAction({ status: "idle" }, resolveFormData({ reason: "" }));

    expect(result).toEqual({ status: "error", messageFa: "دلیل حل نظر الزامی است." });
    expect(resolveDocumentComment).not.toHaveBeenCalled();
    expect(getFrappeRuntimeConfig).not.toHaveBeenCalled();
  });

  it("keeps comment resolution disabled until ERPNext is configured", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(disabledFrappeConfig);

    const result = await resolveDocumentCommentAction({ status: "idle" }, resolveFormData());

    expect(result).toEqual({ status: "error", messageFa: documentsCopy.comments.resolveErpDisabled });
    expect(readAuthSession).not.toHaveBeenCalled();
    expect(resolveDocumentComment).not.toHaveBeenCalled();
  });

  it("returns Persian-safe ERPNext permission errors for forbidden comment resolution", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });
    vi.mocked(resolveDocumentComment).mockRejectedValue(
      new FrappeRequestError({
        status: 403,
        message: "PermissionError",
        userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
      }),
    );

    const result = await resolveDocumentCommentAction({ status: "idle" }, resolveFormData());

    expect(result).toEqual({ status: "error", messageFa: "شما به این عملیات در ERPNext دسترسی ندارید." });
    expect(resolveDocumentComment).toHaveBeenCalledWith({
      comment: {
        status: "ok",
        documentName: "DOC-0008",
        commentId: "DOC-0008-comment-open",
        reason: "اصلاح شد",
      },
      sessionId: "session-123456",
    });
  });

  it("revalidates document pages after successful comment resolution", async () => {
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue(enabledFrappeConfig);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "user@example.com",
      fullName: "کاربر نمونه",
      issuedAt: "2026-06-03T00:00:00.000Z",
    });

    const result = await resolveDocumentCommentAction({ status: "idle" }, resolveFormData());

    expect(result).toEqual({ status: "success", messageFa: documentsCopy.comments.resolveSuccess });
    expect(revalidatePath).toHaveBeenCalledWith("/documents");
    expect(revalidatePath).toHaveBeenCalledWith("/documents/DOC-0008");
  });
});

function resolveFormData(overrides: Partial<Record<"documentName" | "commentId" | "reason", string>> = {}) {
  const formData = new FormData();
  formData.set("documentName", overrides.documentName ?? "DOC-0008");
  formData.set("commentId", overrides.commentId ?? "DOC-0008-comment-open");
  formData.set("reason", overrides.reason ?? "اصلاح شد");

  return formData;
}
