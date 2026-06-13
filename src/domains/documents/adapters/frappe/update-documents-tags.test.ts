import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentsTags } from "@/domains/documents/adapters/frappe/update-documents-tags";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentsTags", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validTagsUpdate = {
    status: "ok" as const,
    documentNames: ["DOC-001", "DOC-002"],
    mode: "add" as const,
    tags: ["مهم", "فوری"],
    reason: "افزودن برچسب‌های دسته‌بندی",
  };

  const validResponse = {
    status: "ok",
    updated: ["DOC-001", "DOC-002"],
    mode: "add",
    tags: ["مهم", "فوری"],
  };

  it("creates a client with the provided session id, calls the bulk update tags method, and parses the response", async () => {
    const callMethod = vi.fn().mockResolvedValue(validResponse);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await updateDocumentsTags({ tagsUpdate: validTagsUpdate, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.bulkUpdateTags, {
      names: ["DOC-001", "DOC-002"],
      mode: "add",
      tags: ["مهم", "فوری"],
      reason: "افزودن برچسب‌های دسته‌بندی",
    });
    expect(result).toEqual(validResponse);
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(validResponse);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    const result = await updateDocumentsTags({ tagsUpdate: validTagsUpdate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
    expect(result).toEqual(validResponse);
  });

  it("throws when the ERPNext response does not match the expected schema", async () => {
    const callMethod = vi.fn().mockResolvedValue({ status: "ok", updated: ["DOC-001"] });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await expect(updateDocumentsTags({ tagsUpdate: validTagsUpdate })).rejects.toThrow();
  });
});
