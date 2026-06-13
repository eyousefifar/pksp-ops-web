import { beforeEach, describe, expect, it, vi } from "vitest";
import { addDocumentComment } from "@/domains/documents/adapters/frappe/add-document-comment";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("addDocumentComment", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validComment = {
    status: "ok" as const,
    documentName: "DOC-001",
    body: "This needs review.",
    mentions: ["user1@example.com", "user2@example.com"],
  };

  it("creates a client with the provided session id and calls the add comment method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await addDocumentComment({ comment: validComment, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.addComment, {
      name: "DOC-001",
      body: "This needs review.",
      mentions: ["user1@example.com", "user2@example.com"],
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await addDocumentComment({ comment: validComment });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
