import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolveDocumentComment } from "@/domains/documents/adapters/frappe/resolve-document-comment";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("resolveDocumentComment", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validComment = {
    status: "ok" as const,
    documentName: "DOC-001",
    commentId: "comment-123",
    reason: "Resolved after review",
  };

  it("creates a client with the provided session id and calls the resolve comment method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await resolveDocumentComment({ comment: validComment, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.resolveComment, {
      name: "DOC-001",
      comment_id: "comment-123",
      reason: "Resolved after review",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await resolveDocumentComment({ comment: validComment });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
