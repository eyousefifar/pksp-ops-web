import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMeeting } from "./create-meeting";
import { updateMeeting } from "./update-meeting";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Meeting write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "EV00004" } });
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

  it("passes plain Event payloads and encodes update names", async () => {
    await createMeeting({
      subject: "QA Meeting",
      event_category: "Meeting",
      event_type: "Private",
      starts_on: "2026-06-14 09:00:00",
      status: "Open",
      location: "HQ",
      all_day: false,
    });
    await updateMeeting("EV/00004", { status: "Completed", description: "Done" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(request).toHaveBeenNthCalledWith(1, "/api/resource/Event", {
      method: "POST",
      body: {
        subject: "QA Meeting",
        event_category: "Meeting",
        event_type: "Private",
        starts_on: "2026-06-14 09:00:00",
        status: "Open",
        location: "HQ",
        all_day: false,
      },
    });
    expect(request).toHaveBeenNthCalledWith(2, "/api/resource/Event/EV%2F00004", {
      method: "PUT",
      body: { status: "Completed", description: "Done" },
    });
    expect(request.mock.calls.map(([, options]) => options.body).every((body) => typeof body !== "string")).toBe(
      true,
    );
  });
});
