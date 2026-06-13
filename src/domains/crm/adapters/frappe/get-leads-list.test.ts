import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLeadsList } from "./get-leads-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getLeadsList", () => {
  const listDocuments = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-11T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      listDocuments,
    } as unknown as ReturnType<typeof createFrappeClient>);
    listDocuments.mockResolvedValue([]);
  });

  it("filters and reads Lead source through ERPNext utm_source", async () => {
    await getLeadsList({ status: "Open", utmSource: "Website", search: "QA", limit: 20, offset: 40 });

    expect(createFrappeClient).toHaveBeenCalledWith({
      sessionId: "session-123456",
      requireSession: true,
    });
    expect(listDocuments).toHaveBeenCalledWith(
      "Lead",
      expect.objectContaining({
        fields: expect.arrayContaining(["name", "lead_name", "utm_source"]),
        filters: [
          ["status", "=", "Open"],
          ["utm_source", "=", "Website"],
          ["lead_name", "like", "%QA%"],
        ],
        limitStart: 40,
        limitPageLength: 20,
      }),
    );
  });
});
