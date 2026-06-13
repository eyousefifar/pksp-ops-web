import { beforeEach, describe, expect, it, vi } from "vitest";
import { createOpportunity } from "./create-opportunity";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Opportunity write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "CRM-OPP-2026-00020" } });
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

  it("sends opportunity source through ERPNext utm_source", async () => {
    await createOpportunity({
      opportunity_from: "Lead",
      party_name: "CRM-LEAD-0001",
      status: "Open",
      utm_source: "Website",
    });

    expect(request).toHaveBeenCalledWith("/api/resource/Opportunity", {
      method: "POST",
      body: {
        opportunity_from: "Lead",
        party_name: "CRM-LEAD-0001",
        status: "Open",
        utm_source: "Website",
      },
    });
    expect(request.mock.calls[0]?.[1]?.body).not.toHaveProperty("source");
  });
});
