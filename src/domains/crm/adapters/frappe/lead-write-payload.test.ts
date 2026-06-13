import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLead } from "./create-lead";
import { updateLead } from "./update-lead";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Lead write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "CRM-LEAD-2026-00058" } });
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-11T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      request,
    } as unknown as ReturnType<typeof createFrappeClient>);
  });

  it("sends notes as CRM Note child rows on create and update", async () => {
    await createLead({
      lead_name: "QA Lead",
      status: "Open",
      utm_source: "Website",
      notes: "Create note",
    });
    await updateLead("CRM-LEAD-2026-00058", {
      utm_source: "Website",
      notes: "Update note",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({
      sessionId: "session-123456",
      requireSession: true,
    });
    expect(request.mock.calls.map(([, options]) => options.body)).toEqual([
      {
        lead_name: "QA Lead",
        status: "Open",
        utm_source: "Website",
        notes: [{ note: "Create note" }],
      },
      {
        utm_source: "Website",
        notes: [{ note: "Update note" }],
      },
    ]);
  });
});
