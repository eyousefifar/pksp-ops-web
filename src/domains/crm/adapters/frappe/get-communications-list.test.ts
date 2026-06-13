import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCommunicationsList } from "./get-communications-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getCommunicationsList", () => {
  const listDocuments = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    listDocuments.mockResolvedValue([]);
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-11T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      listDocuments,
    } as unknown as ReturnType<typeof createFrappeClient>);
  });

  it("requests fields required by the Communication schema", async () => {
    await getCommunicationsList({ referenceDoctype: "Lead", referenceName: "CRM-LEAD-2026-00059" });

    expect(createFrappeClient).toHaveBeenCalledWith({
      sessionId: "session-123456",
      requireSession: true,
    });
    expect(listDocuments).toHaveBeenCalledWith(
      "Communication",
      expect.objectContaining({
        fields: expect.arrayContaining(["name", "creation", "modified", "subject"]),
        filters: [
          ["reference_doctype", "=", "Lead"],
          ["reference_name", "=", "CRM-LEAD-2026-00059"],
        ],
        orderBy: "creation desc",
      }),
    );
  });
});

