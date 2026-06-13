import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentMetadata } from "@/domains/documents/adapters/frappe/update-document-metadata";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentMetadata", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validMetadata = {
    status: "ok" as const,
    documentName: "DOC-001",
    title: "عنوان مستند",
    category: "contract" as const,
    owner: "user-001",
    department: "dept-001",
    project: "project-001",
    folder: "/contracts/2026",
    classification: "cls-001",
    tags: ["قرارداد", "۱۴۰۵"],
    description: "توضیحات نمونه",
    relatedRecord: "REC-001",
    impactNote: "یادداشت اهمیت",
  };

  it("creates a client with the provided session id and calls the update metadata method with the correct payload", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentMetadata({ metadata: validMetadata, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.updateMetadata, {
      name: "DOC-001",
      metadata: {
        title: "عنوان مستند",
        category: "contract",
        owner: "user-001",
        department: "dept-001",
        project: "project-001",
        folder: "/contracts/2026",
        classification: "cls-001",
        tags: ["قرارداد", "۱۴۰۵"],
        description: "توضیحات نمونه",
        related_record: "REC-001",
        impact_note: "یادداشت اهمیت",
      },
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentMetadata({ metadata: validMetadata });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
